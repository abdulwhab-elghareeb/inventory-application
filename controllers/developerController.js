const { body, validationResult } = require("express-validator");
const gameQueries = require("../db/queries/Game");
const devQueries = require("../db/queries/Developer");
const CustomNotFoundError = require("../errors/CustomNotFoundError");
const handleInvalidId = require("../utils/handleInvalidId");

const validateDeveloperFields = [
  body("developerName")
    .trim()
    .customSanitizer((value) => value.replace(/\s+/g, " "))
    .notEmpty()
    .withMessage("Developer name can not be empty.")
    .isLength({ min: 2, max: 100 })
    .withMessage("Length must be between 2 and 100 characters.")
    .custom(async (value) => {
      if (await devQueries.doesDeveloperExist(value)) {
        throw new Error("Must be unique");
      }
    })
    .withMessage("Developer name must be unique."),
];

async function getAllDevelopers(req, res) {
  const developers = await devQueries.getAllDevelopers();
  res.render("./pages/developer", { title: "Developers", developers });
}

async function createDeveloperGet(req, res) {
  const developers = await devQueries.getAllDevelopers();
  const games = await gameQueries.getAllGames();

  res.render("./pages/developerForm", {
    title: "Add Developer",
    action: "/developer/new",
    developers,
    games,
  });
}

const createDeveloperPost = [
  validateDeveloperFields,
  async (req, res) => {
    let { developerName, gameIds } = req.body;
    gameIds = [].concat(gameIds);

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const developers = await devQueries.getAllDevelopers();
      const games = await gameQueries.getAllGames();

      return res.status(400).render("./pages/developerForm", {
        title: "Add Developer",
        action: "/developer/new",
        developers,
        games,
        errors: errors.array(),
        form: req.body,
      });
    }
    await devQueries.addDeveloper(developerName, gameIds);
    res.redirect("/developer");
  },
];

async function updateDeveloperGet(req, res) {
  const { developerId } = req.params;
  handleInvalidId(developerId, "/update/");
  const developer = await devQueries.getDeveloperById(developerId);
  if (!developer) throw new CustomNotFoundError("Developer Not Found");

  const developerGames = await devQueries.getDeveloperGames(developerId);
  const developers = await devQueries.getAllDevelopers();
  const games = await gameQueries.getAllGames();

  res.render("./pages/developerForm", {
    title: "Update Developer",
    action: `/developer/update/${developerId}`,
    developer,
    developerGames,
    developers,
    games,
  });
}

const updateDeveloperPost = [
  validateDeveloperFields,
  async (req, res) => {
    const { developerId } = req.params;
    const { developerName, gameIds } = req.body;
    const developer = await devQueries.getDeveloperById(developerId);

    const errors = validationResult(req);
    // Ignore unique name error if names are the same
    if (
      developerName.toUpperCase() === developer.developer_name.toUpperCase()
    ) {
      errors.errors = errors.errors.filter(
        (err) => !err.msg.includes("unique"),
      );
    }

    if (!errors.isEmpty()) {
      const developerGames = await devQueries.getDeveloperGames(developerId);
      const developers = await devQueries.getAllDevelopers();
      const games = await gameQueries.getAllGames();

      return res.status(400).render("./pages/developerForm", {
        title: "Update Developer",
        action: `/developer/update/${developerId}`,
        developer,
        developerGames,
        developers,
        games,
        errors: errors.array(),
        form: req.body,
      });
    }

    await devQueries.updateDeveloper(developerId, developerName, gameIds);
    res.redirect("/developer");
  },
];

async function deleteDeveloperPost(req, res) {
  const { developerId } = req.params;

  handleInvalidId(developerId, "/delete");

  await devQueries.deleteDeveloper(parseInt(developerId));
  res.redirect(req.headers.referer);
}

module.exports = {
  getAllDevelopers,
  createDeveloperGet,
  createDeveloperPost,
  updateDeveloperGet,
  updateDeveloperPost,
  deleteDeveloperPost,
};
