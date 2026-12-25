const db = require("../db/queries");
const CustomNotFoundError = require("../errors/CustomNotFoundError");
const handleInvalidId = require("../utils/handleInvalidId");

async function getAllGames(req, res) {
  const games = await db.getAllGames();
  const genres = await db.getAllGenres();
  const developers = await db.getAllDevelopers();

  res.render("./pages/index", {
    title: "Games",
    games,
    genres,
    developers,
  });
}

async function getGenreGames(req, res) {
  const { genreId } = req.params;
  handleInvalidId(genreId, "/");
  const games = await db.getGenreGames(genreId);
  if (!games) throw new CustomNotFoundError("Game Not Found");

  const genres = await db.getAllGenres();
  const genreName = (await db.getGenre(genreId)).genre_name;
  const developers = await db.getAllDevelopers();

  res.render("./pages/index", {
    title: `${genreName} Games`,
    games,
    genres,
    developers,
    activeGenreId: parseInt(genreId),
  });
}

async function getDeveloperGames(req, res) {
  const { developerId } = req.params;
  handleInvalidId(developerId, "/");
  const games = await db.getDeveloperGames(developerId);
  if (!games) throw new CustomNotFoundError("Game Not Found");

  const developers = await db.getAllDevelopers();
  const developerName = (await db.getDeveloper(developerId)).developer_name;
  const genres = await db.getAllGenres();

  res.render("./pages/index", {
    title: `${developerName} Games`,
    games,
    developers,
    genres,
    activeDeveloperId: parseInt(developerId),
  });
}

module.exports = {
  getAllGames,
  getGenreGames,
  getDeveloperGames,
};
