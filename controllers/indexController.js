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

module.exports = {
  getAllGames,
  getGenreGames,
};
