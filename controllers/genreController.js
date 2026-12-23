const db = require("../db/queries");
const CustomNotFoundError = require("../errors/CustomNotFoundError");
const handleInvalidId = require("../utils/handleInvalidId");

async function getAllGenres(req, res) {
  const genres = await db.getAllGenres();
  res.render("./pages/genre", { title: "Genres", genres });
}

async function createGenreGet(req, res) {
  const games = await db.getAllGames();

  res.render("./pages/genreForm", {
    title: "Add Genre",
    action: "/genre/new",
    games,
    referer: req.headers.referer,
  });
}

async function createGenrePost(req, res) {
  const { genreName, games, referer } = req.body;
  await db.addGenre(genreName, games);
  res.redirect(referer);
}

async function updateGenreGet(req, res) {
  const { genreId } = req.params;
  handleInvalidId(genreId, "/update/");
  const genre = await db.getGenre(genreId);
  if (!genre) throw new CustomNotFoundError("Genre Not Found");

  const genreGames = await db.getGenreGames(genreId);
  const games = await db.getAllGames();

  res.render("./pages/genreForm", {
    title: "Update Genre",
    action: `/genre/update/${genreId}`,
    genre,
    genreGames,
    games,
    referer: req.headers.referer,
  });
}

async function updateGenrePost(req, res) {
  const { genreName, games, referer } = req.body;
  await db.addGenre(genreName, games);
  res.redirect(referer);
}

async function deleteGenrePost(req, res) {
  const { genreId } = req.params;

  handleInvalidId(genreId, "/delete");

  await db.deleteGenre(parseInt(genreId));
  res.redirect(req.headers.referer);
}

module.exports = {
  getAllGenres,
  createGenreGet,
  createGenrePost,
  updateGenreGet,
  updateGenrePost,
  deleteGenrePost,
};
