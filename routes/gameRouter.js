const { Router } = require("express");
const gameController = require("../controllers/gameController");
const gameRouter = Router();

gameRouter.get("/new", gameController.createGameGet);
gameRouter.post("/new", gameController.createGamePost);
gameRouter.get("/update/:gameId", gameController.updateGameGet);
gameRouter.post("/update/:gameId", gameController.updateGamePost);
gameRouter.post("/delete/:gameId", gameController.deleteGamePost);
gameRouter.get("/", gameController.getAllGames);

module.exports = gameRouter;
