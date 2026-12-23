const { Router } = require("express");
const genreController = require("../controllers/genreController");
const genreRouter = Router();

genreRouter.get("/new", genreController.createGenreGet);
// genreRouter.post("/new", genreController.createGenrePost);
// genreRouter.get("/update/:genreId", genreController.updateGenreGet);
// genreRouter.post("/update/:genreId", genreController.updateGenrePost);
// genreRouter.post("/delete/:genreId", genreController.deleteGenre);
genreRouter.get("/", genreController.getAllGenres);
// genreRouter.get("/:genreId", genreController.getGenre);

module.exports = genreRouter;
