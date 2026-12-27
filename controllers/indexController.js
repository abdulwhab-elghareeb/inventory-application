const db = require("../db/queries");
const devDB = require("../db/queries/Developer");
const genre = require("../db/queries/Genre");
const CustomNotFoundError = require("../errors/CustomNotFoundError");
const handleInvalidId = require("../utils/handleInvalidId");

async function getAllGames(req, res) {
  const games = await db.getAllGames();
  const genres = await genre.getAllGenres();
  const developers = await devDB.getAllDevelopers();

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
  const games = await genre.getGenreGames(genreId);
  if (!games) throw new CustomNotFoundError("Game Not Found");

  const genres = await genre.getAllGenres();
  const genre = await genre.getGenreById(genreId);
  const developers = await devDB.getAllDevelopers();

  res.render("./pages/index", {
    title: `${genre.genre_name} Games`,
    games,
    genres,
    developers,
    activeGenreId: parseInt(genreId),
  });
}

async function getDeveloperGames(req, res) {
  const { developerId } = req.params;
  handleInvalidId(developerId, "/");
  const games = await devDB.getDeveloperGames(developerId);
  if (!games) throw new CustomNotFoundError("Game Not Found");

  const developers = await devDB.getAllDevelopers();
  const developer = await devDB.getDeveloperById(developerId);
  const genres = await genre.getAllGenres();

  res.render("./pages/index", {
    title: `${developer.developer_name} Games`,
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
