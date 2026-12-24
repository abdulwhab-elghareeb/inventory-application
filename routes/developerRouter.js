const { Router } = require("express");
const developerController = require("../controllers/developerController");
const developerRouter = Router();

developerRouter.get("/new", developerController.createDeveloperGet);
developerRouter.post("/new", developerController.createDeveloperPost);
developerRouter.get("/update/:developerId", developerController.updateDeveloperGet);
developerRouter.post("/update/:developerId", developerController.updateDeveloperPost);
developerRouter.post("/delete/:developerId", developerController.deleteDeveloperPost);
developerRouter.get("/", developerController.getAllDevelopers);

module.exports = developerRouter;
