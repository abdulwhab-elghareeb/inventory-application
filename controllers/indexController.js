const db = require("../db/queries");
const CustomNotFoundError = require("../errors/CustomNotFoundError");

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
  const { genre } = req.params;
  const games = await db.getGenreGames(genre);
  const genres = await db.getAllGenres();
  res.render("./pages/index", {
    title: `${genre} Games`,
    games,
    genres,
  });
}

async function newGameGet(req, res) {
  const genres = await db.getAllGenres();
  const developers = await db.getAllDevelopers();
  res.render("./pages/gameForm", {
    title: "New Game",
    genres,
    developers,
    action: "/new-game",
  });
}

async function newGamePost(req, res) {
  const { gameName, releaseDate, developer, genre } = req.body;
  await db.addGame(gameName, releaseDate, developer, genre);

  res.redirect("/");
}

async function updateGameGet(req, res) {
  const { gameId } = req.params;

  if (!parseInt(gameId)) {
    throw new TypeError("Expected a valid id number after '/update'");
  }

  const game = await db.getGame(parseInt(gameId));
  const genres = await db.getAllGenres();
  const developers = await db.getAllDevelopers();

  if (!game) throw new CustomNotFoundError("Game Not Found");

  res.render("./pages/gameForm", {
    title: "Update Game",
    game,
    genres,
    developers,
    action: `/update-game${gameId}`,
  });
}

async function updateGamePost(req, res) {
  const { gameId } = req.params;
  const { gameName, releaseDate, developer, genre } = req.body;

  await db.updateGame(gameId, gameName, releaseDate, developer, genre);
  
  res.redirect("/");
}

module.exports = {
  getAllGames,
  getGenreGames,
  newGameGet,
  newGamePost,
  updateGameGet,
  updateGamePost,
};
