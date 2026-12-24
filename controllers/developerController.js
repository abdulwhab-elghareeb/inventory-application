const { body, validationResult } = require("express-validator");
const db = require("../db/queries");
const CustomNotFoundError = require("../errors/CustomNotFoundError");
const handleInvalidId = require("../utils/handleInvalidId");

const validateDeveloperFields = [
  body("developerName")
    .trim()
    .notEmpty()
    .withMessage("Developer name can not be empty")
    .isLength({ min: 2, max: 100 })
    .withMessage("Length must be between 2 and 100 characters")
];

async function getAllDevelopers(req, res) {
  const developers = await db.getAllDevelopers();
  res.render("./pages/developer", { title: "Developers", developers });
}

async function createDeveloperGet(req, res) {
  const games = await db.getAllGames();

  res.render("./pages/developerForm", {
    title: "Add Developer",
    action: "/developer/new",
    games,
    referer: req.headers.referer,
  });
}

const createDeveloperPost = [
  validateDeveloperFields,
  async (req, res) => {
    const { developerName, games, referer } = req.body;

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const games = await db.getAllGames();

      return res.status(400).render("./pages/developerForm", {
        title: "Add Developer",
        action: "/developer/new",
        games,
        referer: req.body.referer,
        errors: errors.array(),
      });
    }
    await db.addDeveloper(developerName, games);
    res.redirect(referer);
  },
];

async function updateDeveloperGet(req, res) {
  const { developerId } = req.params;
  console.log(developerId);
  handleInvalidId(developerId, "/update/");
  const developer = await db.getDeveloper(developerId);
  if (!developer) throw new CustomNotFoundError("Developer Not Found");

  const developerGames = await db.getDeveloperGames(developerId);
  const games = await db.getAllGames();

  res.render("./pages/developerForm", {
    title: "Update Developer",
    action: `/developer/update/${developerId}`,
    developer,
    developerGames,
    games,
    referer: req.headers.referer,
  });
}

const updateDeveloperPost = [
  validateDeveloperFields,
  async (req, res) => {
    const { developerId } = req.params;
    const { developerName, games, referer } = req.body;

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const developer = await db.getDeveloper(developerId);
      const developerGames = await db.getDeveloperGames(developerId);
      const games = await db.getAllGames();

      return res.status(400).render("./pages/developerForm", {
        title: "Update Developer",
        action: `/developer/update/${developerId}`,
        developer,
        developerGames,
        games,
        referer: req.body.referer,
        errors: errors.array(),
      });
    }

    await db.updateDeveloper(developerId, developerName, games);
    res.redirect(referer);
  },
];

async function deleteDeveloperPost(req, res) {
  const { developerId } = req.params;

  handleInvalidId(developerId, "/delete");

  await db.deleteDeveloper(parseInt(developerId));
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
