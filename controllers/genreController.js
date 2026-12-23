const db = require("../db/queries");
const CustomNotFoundError = require("../errors/CustomNotFoundError");

async function getAllGenres(req, res) {
  const genres = await db.getAllGenres();
  res.render("./pages/genre", { title: "Genres", genres });
}

async function createGenreGet(req, res) {
  const games = await db.getAllGames();
  const { referer } = req.headers;
  res.render("./pages/genreForm", {
    title: "Add Genre",
    action: "/genre/new",
    games,
    referer,
  });
}

async function createGenrePost(req, res) {
  const { genreName, games, referer } = req.body;
  await db.addGenre(genreName, games);
  res.redirect(referer);
}

module.exports = { getAllGenres, createGenreGet, createGenrePost };
