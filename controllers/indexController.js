const { body, validationResult } = require("express-validator");
const db = require("../db/queries");
const CustomNotFoundError = require("../errors/CustomNotFoundError");
const handleInvalidId = require("../utils/handleInvalidId");
const fetchCoverFromIGDB = require("../utils/fetchCoverFromIGDB");

const validateGameFields = [
  body("gameTitle")
    .trim()
    .notEmpty()
    .withMessage("Game Title can not be empty")
    .isLength({ min: 2, max: 100 })
    .withMessage("Length must be between 2 and 100 characters"),
  body("releaseDate")
    .custom((value) => new Date() > new Date(value))
    .withMessage("Must be a valid date"),
];

async function getAllGames(req, res) {
  const games = await db.getAllGames();
  const genres = await db.getAllGenres();
  const developers = await db.getAllDevelopers()

  res.render("./pages/index", {
    title: "Games",
    games,
    genres,
    developers
  });
}

async function getGenreGames(req, res) {
  const { genreId } = req.params;
  handleInvalidId(genreId, "/");
  const games = await db.getGenreGames(genreId);
  if (!games) throw new CustomNotFoundError("Game Not Found");

  const genres = await db.getAllGenres();
  const genreName = (await db.getGenre(genreId)).genre_name;
  const developers = await db.getAllDevelopers();

  res.render("./pages/index", {
    title: `${genreName} Games`,
    games,
    genres,
    developers
  });
}

async function getDeveloperGames(req, res) {
  const { developerId } = req.params;
  handleInvalidId(developerId, "/");
  const games = await db.getDeveloperGames(developerId);
  if (!games) throw new CustomNotFoundError("Game Not Found");

  const developers = await db.getAllDevelopers();
  const developerName = (await db.getDeveloper(developerId)).developer_name;
  const genres = await db.getAllGenres();

  res.render("./pages/index", {
    title: `${developerName} Games`,
    games,
    developers,
    genres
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

const createGamePost = [
  validateGameFields,
  async (req, res) => {
    const { gameTitle, releaseDate, developers, genreIds, referer } = req.body;

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const genres = await db.getAllGenres();
      const developers = await db.getAllDevelopers();

      return res.status(400).render("./pages/gameForm", {
        title: "New Game",
        genres,
        developers,
        action: "/new-game",
        referer: req.body.referer,
        errors: errors.array(),
      });
    }

    const cover = await fetchCoverFromIGDB(gameTitle);
    await db.addGame(gameTitle, releaseDate, developers, genreIds, cover);

    // Sending user back to the page they were previously in
    res.redirect(referer);
  },
];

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

const updateGamePost = [
  validateGameFields,
  async (req, res) => {
    const { gameId } = req.params;
    const { gameTitle, releaseDate, developers, genreIds, referer } = req.body;
    const game = await db.getGame(parseInt(gameId));

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const { gameId } = req.params;
      const genres = await db.getAllGenres();
      const developers = await db.getAllDevelopers();

      return res.status(400).render("./pages/gameForm", {
        title: "Update Game",
        game,
        genres,
        developers,
        action: `/update-game${gameId}`,
        referer: req.body.referer,
        errors: errors.array(),
      });
    }

    // Don't fetch a new image if title didn't change
    const cover =
      game.game_title === gameTitle
        ? game.cover_url
        : await fetchCoverFromIGDB(gameTitle);

    await db.updateGame(
      gameId,
      gameTitle,
      releaseDate,
      developers,
      genreIds,
      cover,
    );

    // Sending user back to the page they were previously in
    res.redirect(referer);
  },
];

async function deleteGamePost(req, res) {
  const { gameId } = req.params;

  await db.deleteGame(parseInt(gameId));

  res.redirect(req.headers.referer);
}

module.exports = {
  getAllGames,
  getGenreGames,
  getDeveloperGames,
  createGameGet,
  createGamePost,
  updateGameGet,
  updateGamePost,
  deleteGamePost,
};
