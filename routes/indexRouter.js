const { Router } = require("express");
const indexController = require("../controllers/indexController");
const indexRouter = Router();

indexRouter.get("/", indexController.getAllGames);
indexRouter.get("/new-game", indexController.newGameGet)
indexRouter.post("/new-game", indexController.newGamePost)
indexRouter.get("/:genre", indexController.getGenreGames);

module.exports = indexRouter;
