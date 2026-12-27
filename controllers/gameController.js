const { body, validationResult } = require("express-validator");
const db = require("../db/queries");
const devDB = require("../db/queries/Developer")
const genre = require("../db/queries/Genre")

const CustomNotFoundError = require("../errors/CustomNotFoundError");
const handleInvalidId = require("../utils/handleInvalidId");
const fetchCoverFromIGDB = require("../utils/fetchCoverFromIGDB");

const validateGameFields = [
  body("gameTitle")
    .trim()
    .customSanitizer((value) => value.replace(/\s+/g, " "))
    .notEmpty()
    .withMessage("Game Title can not be empty.")
    .isLength({ min: 2, max: 100 })
    .withMessage("Length must be between 2 and 100 characters.")
    .custom(async (value) => {
      if (await db.doesGameExist(value)) {
        throw new Error("Must be unique");
      }
    })
    .withMessage("Game title must be unique."),
  body("releaseDate")
    .custom((value) => new Date() > new Date(value))
    .withMessage("Must be a valid date."),
];

async function getAllGames(req, res) {
  const games = await db.getAllGames();

  res.render("./pages/game", {
    title: "Games",
    games,
  });
}

async function createGameGet(req, res) {
  const genres = await genre.getAllGenres();
  const developers = await devDB.getAllDevelopers();

  res.render("./pages/gameForm", {
    title: "New Game",
    genres,
    developers,
    action: "/game/new",
  });
}

const createGamePost = [
  validateGameFields,
  async (req, res) => {
    const { gameTitle, releaseDate, developerIds, genreIds, price } = req.body;

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const genres = await genre.getAllGenres();
      const developers = await devDB.getAllDevelopers();

      return res.status(400).render("./pages/gameForm", {
        title: "New Game",
        genres,
        developers,
        action: "/game/new",
        errors: errors.array(),
        form: req.body,
      });
    }

    const cover = await fetchCoverFromIGDB(gameTitle);
    await db.addGame(
      gameTitle,
      releaseDate,
      developerIds,
      genreIds,
      cover,
      price,
    );

    res.redirect("/game");
  },
];

async function updateGameGet(req, res) {
  const { gameId } = req.params;
  handleInvalidId(gameId, "/update");
  const game = await db.getGame(parseInt(gameId));
  if (!game) throw new CustomNotFoundError("Game Not Found");

  const genres = await genre.getAllGenres();
  const developers = await devDB.getAllDevelopers();

  res.render("./pages/gameForm", {
    title: "Update Game",
    game,
    genres,
    developers,
    action: `/game/update/${gameId}`,
  });
}

const updateGamePost = [
  validateGameFields,
  async (req, res) => {
    const { gameId } = req.params;
    const { gameTitle, releaseDate, developerIds, genreIds, price } = req.body;

    const game = await db.getGame(parseInt(gameId));

    const errors = validationResult(req);

    // Ignore unique name error if names are the same
    if (gameTitle.toUpperCase() === game.game_title.toUpperCase()) {
      errors.errors = errors.errors.filter(
        (err) => !err.msg.includes("unique"),
      );
    }

    if (!errors.isEmpty()) {
      const { gameId } = req.params;
      const genres = await genre.getAllGenres();
      const developers = await devDB.getAllDevelopers();

      return res.status(400).render("./pages/gameForm", {
        title: "Update Game",
        game,
        genres,
        developers,
        action: `/game/update/${gameId}`,
        errors: errors.array(),
        form: req.body,
      });
    }

    // Don't fetch a new image if title didn't change
    const cover =
      game.game_title.toUpperCase() === gameTitle.toUpperCase()
        ? game.cover_url
        : await fetchCoverFromIGDB(gameTitle);

    await db.updateGame(
      gameId,
      gameTitle,
      releaseDate,
      developerIds,
      genreIds,
      cover,
      price,
    );

    res.redirect("/game");
  },
];

async function deleteGamePost(req, res) {
  const { gameId } = req.params;
  await db.deleteGame(parseInt(gameId));

  res.redirect(req.headers.referer);
}

module.exports = {
  getAllGames,
  createGameGet,
  createGamePost,
  updateGameGet,
  updateGamePost,
  deleteGamePost,
};
