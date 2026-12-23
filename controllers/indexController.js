const db = require("../db/queries");
const CustomNotFoundError = require("../errors/CustomNotFoundError");
const handleInvalidId = require("../utils/handleInvalidId");

async function getAllGames(req, res) {
  const games = await db.getAllGames();
  const genres = await db.getAllGenres();

  res.render("./pages/index", {
    title: "Games",
    games,
    genres,
  });
}

async function getGenreGames(req, res) {
  const { genreId } = req.params;
  handleInvalidId(genreId, "/");
  const games = await db.getGenreGames(genreId);

  const genres = await db.getAllGenres();
  const genreName = (await db.getGenre(genreId))?.genre_name;
  if (!genreName) throw new CustomNotFoundError("Genre Not Found");

  res.render("./pages/index", {
    title: `${genreName} Games`,
    games,
    genres,
  });
}

async function createGameGet(req, res) {
  const genres = await db.getAllGenres();
  const developers = await db.getAllDevelopers();

  res.render("./pages/gameForm", {
    title: "New Game",
    genres,
    developers,
    action: "/new-game",
    referer: req.headers.referer,
  });
}

async function createGamePost(req, res) {
  const { gameName, releaseDate, developers, genres, referer } = req.body;
  await db.addGame(gameName, releaseDate, developers, genres, req.file.filename);

  // Sending user back to the page they were previously in
  res.redirect(referer);
}

async function updateGameGet(req, res) {
  const { gameId } = req.params;
  handleInvalidId(gameId, "/update");
  const game = await db.getGame(parseInt(gameId));
  if (!game) throw new CustomNotFoundError("Game Not Found");

  const genres = await db.getAllGenres();
  const developers = await db.getAllDevelopers();

  res.render("./pages/gameForm", {
    title: "Update Game",
    game,
    genres,
    developers,
    action: `/update-game${gameId}`,
    referer: req.headers.referer,
  });
}

async function updateGamePost(req, res) {
  const { gameId } = req.params;
  const { gameName, releaseDate, developer, genre, referer } = req.body;

  await db.updateGame(gameId, gameName, releaseDate, developer, genre);

  // Sending user back to the page they were previously in
  res.redirect(referer);
}

async function deleteGamePost(req, res) {
  const { gameId } = req.params;

  await db.deleteGame(parseInt(gameId));

  res.redirect(req.headers.referer);
}

module.exports = {
  getAllGames,
  getGenreGames,
  createGameGet,
  createGamePost,
  updateGameGet,
  updateGamePost,
  deleteGamePost,
};
