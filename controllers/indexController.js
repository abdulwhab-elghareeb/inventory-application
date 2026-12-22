const db = require("../db/queries");

async function getAllGames(req, res) {
  const rows = await db.getAllGames();
  res.render("./pages/index", { title: "Games", games: rows });
}


module.exports = {
  getAllGames
}