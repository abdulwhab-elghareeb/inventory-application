const { body, validationResult } = require("express-validator");
const gameQueries = require("../db/queries/Game");
const genreQueries = require("../db/queries/Genre");
const CustomNotFoundError = require("../errors/CustomNotFoundError");
const handleInvalidId = require("../utils/handleInvalidId");

const validateGenreFields = [
  body("genreName")
    .trim()
    .customSanitizer((value) => value.replace(/\s+/g, " "))
    .notEmpty()
    .withMessage("Genre name can not be empty.")
    .isLength({ min: 2, max: 100 })
    .withMessage("Length must be between 2 and 100 characters.")
    .custom(async (value) => {
      if (await genreQueries.doesGenreExist(value)) {
        throw new Error("Must be unique");
      }
    })
    .withMessage("Genre name must be unique."),
];

async function getAllGenres(req, res) {
  const genres = await genreQueries.getAllGenres();
  res.render("./pages/genre", { title: "Genres", genres });
}

async function createGenreGet(req, res) {
  const games = await gameQueries.getAllGames();

  res.render("./pages/genreForm", {
    title: "Add Genre",
    action: "/genre/new",
    games,
  });
}

const createGenrePost = [
  validateGenreFields,
  async (req, res) => {
    const { genreName, gameIds } = req.body;

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const games = await gameQueries.getAllGames();

      return res.status(400).render("./pages/genreForm", {
        title: "Add Genre",
        action: "/genre/new",
        games,
        errors: errors.array(),
        form: req.body,
      });
    }
    await genreQueries.addGenre(genreName, gameIds);
    res.redirect("/genre");
  },
];

async function updateGenreGet(req, res) {
  const { genreId } = req.params;
  handleInvalidId(genreId, "/update/");
  const genre = await genreQueries.getGenreById(genreId);
  if (!genre) throw new CustomNotFoundError("Genre Not Found");

  const genreGames = await genreQueries.getGenreGames(genreId);
  const games = await gameQueries.getAllGames();

  res.render("./pages/genreForm", {
    title: "Update Genre",
    action: `/genre/update/${genreId}`,
    genre,
    genreGames,
    games,
  });
}

const updateGenrePost = [
  validateGenreFields,
  async (req, res) => {
    const { genreId } = req.params;
    const { genreName, gameIds } = req.body;
    const genre = await genreQueries.getGenreById(genreId);

    const errors = validationResult(req);

    // Ignore unique name error if names are the same
    if (genreName.toUpperCase() === genre.genre_name.toUpperCase()) {
      errors.errors = errors.errors.filter(
        (err) => !err.msg.includes("unique"),
      );
    }

    if (!errors.isEmpty()) {
      const genreGames = await genreQueries.getGenreGames(genreId);
      const games = await gameQueries.getAllGames();

      return res.status(400).render("./pages/genreForm", {
        title: "Update Genre",
        action: `/genre/update/${genreId}`,
        genre,
        genreGames,
        games,
        errors: errors.array(),
        form: req.body,
      });
    }

    await genreQueries.updateGenre(genreId, genreName, gameIds);
    res.redirect("/genre");
  },
];

async function deleteGenrePost(req, res) {
  const { genreId } = req.params;

  handleInvalidId(genreId, "/delete");

  await genreQueries.deleteGenre(parseInt(genreId));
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
