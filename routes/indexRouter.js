const { Router } = require("express");
const indexController = require("../controllers/indexController");
const indexRouter = Router();

indexRouter.get("/", indexController.getAllGames);
indexRouter.get("/new-game", indexController.createGameGet);
indexRouter.post("/new-game", indexController.createGamePost);
indexRouter.get("/update-game:gameId", indexController.updateGameGet);
indexRouter.post("/update-game:gameId", indexController.updateGamePost);
indexRouter.post("/delete-game:gameId", indexController.deleteGamePost);
indexRouter.get("/genre:genreId", indexController.getGenreGames);
indexRouter.get("/developer:developerId", indexController.getDeveloperGames);

module.exports = indexRouter;
