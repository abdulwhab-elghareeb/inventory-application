const Query = require("./Query");

class Developer extends Database {
  table = "developer";

  async getDeveloperById(id) {
    const sql = new Query().select(["*"], "developer").where(`id = ($1)`);
    return (await sql.run(id))[0];
  }

  async getAllDevelopers() {
    const cols = [
      "developer.id",
      "developer_name",
      "COUNT(game_id) AS game_count",
      "ARRAY_AGG(DISTINCT game_title) AS games",
    ];
    const sql = new Query()
      .select(cols, "developer_games")
      .join("developer", "right")
      .join("game", "left")
      .groupBy();

    return await sql.run();
  }

  async getDeveloperGames(id) {
    const cols = [
      "game.id",
      "game_title",
      "TO_CHAR(release_date, 'YYYY/MM/DD') AS release_date",
      "cover_url",
      "price || '$' as price",
    ];
    const sql = new Query()
      .select(cols, "developer_games")
      .join("game")
      .join("developer")
      .where("developer.id = ($1)");

    return await sql.run(id);
  }

  async addDeveloper(name, gameIds) {
    const sql = new Query()
      .insert(["developer_name"], ["($1)"], "developer")
      .return("id");
    const id = (await sql.run(name))[0].id;

    await this.#addGamesToDeveloper(id, gameIds);
  }

  async updateDeveloper(id, name, gameIds) {
    const updatingSql = new Query()
      .update("developer_name", "($1)", "developer")
      .where("id = ($2)");

    // Reset developer games
    const deletingSql = new Query()
      .delete("developer_games")
      .where("developer_id = ($1)");

    await Promise.all([
      updatingSql.run(name, id),
      deletingSql.run(id),
      this.#addGamesToDeveloper(id, gameIds),
    ]);
  }

  async #addGamesToDeveloper(devId, gameIds) {
    // convert ids to array first so function doesn't throw
    gameIds = Query.convertToArray(gameIds);
    const sql = new Query().insert(
      ["developer_id", "game_id"],
      ["($1)", "($2)"],
      "developer_games",
    );

    await Promise.all(
      gameIds.map(async (gameId) => {
        await sql.run(devId, gameId);
      }),
    );
  }

  async deleteDeveloper(id) {
    const deleteDevGames = new Query()
      .delete("developer_games")
      .where("developer_id = ($1)");
    const deleteDev = new Query().delete("developer").where("id = ($1)");

    await Promise.all([deleteDev.run(id), deleteDevGames.run(id)]);
  }

  async doesDeveloperExist(name) {
    const sql = new Query().exist("developer_name", "($1)", "developer");
    return (await sql.run(name))[0].exists;
  }
}

module.exports = {
  getAllDevelopers,
  getDeveloperById,
  getDeveloperGames,
  addDeveloper,
  updateDeveloper,
  deleteDeveloper,
  doesDeveloperExist,
} = new Developer();
