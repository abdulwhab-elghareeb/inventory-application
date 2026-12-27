const devQueries = require("../db/queries/Developer");
const genreQueries = require("../db/queries/Genre");
const gameQueries = require("../db/queries/Game");
const CustomNotFoundError = require("../errors/CustomNotFoundError");
const handleInvalidId = require("../utils/handleInvalidId");

async function getAllGames(req, res) {
  const games = await gameQueries.getAllGames();
  const genres = await genreQueries.getAllGenres();
  const developers = await devQueries.getAllDevelopers();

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
  const games = await genreQueries.getGenreGames(genreId);
  if (!games) throw new CustomNotFoundError("Game Not Found");

  const genres = await genreQueries.getAllGenres();
  const genre = await genreQueries.getGenreById(genreId);
  const developers = await devQueries.getAllDevelopers();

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
  const games = await devQueries.getDeveloperGames(developerId);
  if (!games) throw new CustomNotFoundError("Game Not Found");

  const developers = await devQueries.getAllDevelopers();
  const developer = await devQueries.getDeveloperById(developerId);
  const genres = await genreQueries.getAllGenres();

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
