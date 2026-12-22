const db = require("../db/queries");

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
  res.render("./pages/newGame", { title: "New Game", genres, developers });
}

async function newGamePost(req, res) {
  const { gameName, releaseDate, developer, genre } = req.body;
  await db.addGame(gameName, releaseDate, developer, genre);

  res.redirect("/");
}

module.exports = {
  getAllGames,
  getGenreGames,
  newGameGet,
  newGamePost,
};
