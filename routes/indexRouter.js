const { Router } = require("express");
const indexController = require("../controllers/indexController");
const indexRouter = Router();

indexRouter.get("/", indexController.getAllGames);
indexRouter.get("/genre:genreId", indexController.getGenreGames);
indexRouter.get("/developer:developerId", indexController.getDeveloperGames);

module.exports = indexRouter;
