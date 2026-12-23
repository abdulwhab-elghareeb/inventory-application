const multer = require("multer");
const path = require("node:path")
const upload = multer({ dest: "./public/data/uploads"});
const { Router } = require("express");
const indexController = require("../controllers/indexController");
const indexRouter = Router();

indexRouter.get("/", indexController.getAllGames);
indexRouter.get("/new-game", indexController.createGameGet);
indexRouter.post(
  "/new-game",
  upload.single("gameImage"),
  indexController.createGamePost,
);
indexRouter.get("/update-game:gameId", indexController.updateGameGet);
indexRouter.post("/update-game:gameId", indexController.updateGamePost);
indexRouter.post("/delete-game:gameId", indexController.deleteGamePost);
indexRouter.get("/:genreId", indexController.getGenreGames);

module.exports = indexRouter;
