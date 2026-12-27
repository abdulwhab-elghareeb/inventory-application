const Query = require("./Query");

class Genre {
  async getGenreById(id) {
    const sql = new Query().select(["*"], "genre").where(`id = ($1)`);
    return (await sql.run(id))[0];
  }

  async getAllGenres() {
    const cols = [
      "genre.id",
      "genre_name",
      "COUNT(game_id) AS game_count",
      "ARRAY_AGG(DISTINCT game_title) AS games",
    ];
    const sql = new Query()
      .select(cols, "genre_games")
      .join("genre", "right")
      .join("game", "left")
      .groupBy();

    return await sql.run();
  }

  async getGenreGames(id) {
    const cols = [
      "game.id",
      "game_title",
      "TO_CHAR(release_date, 'YYYY/MM/DD') AS release_date",
      "cover_url",
      "price || '$' as price",
    ];
    const sql = new Query()
      .select(cols, "genre_games")
      .join("game")
      .join("genre")
      .where("genre.id = ($1)");

    return await sql.run(id);
  }

  async addGenre(name, gameIds) {
    const sql = new Query()
      .insert(["genre_name"], ["($1)"], "genre")
      .return("id");
    const id = (await sql.run(name))[0].id;

    await this.#addGamesToGenre(id, gameIds);
  }

  async updateGenre(id, name, gameIds) {
    const updatingSql = new Query()
      .update("genre_name", "($1)", "genre")
      .where("id = ($2)");

    // Reset genre games
    const deletingSql = new Query()
      .delete("genre_games")
      .where("genre_id = ($1)");

    await Promise.all([
      updatingSql.run(name, id),
      deletingSql.run(id),
      this.#addGamesToGenre(id, gameIds),
    ]);
  }

  async #addGamesToGenre(devId, gameIds) {
    // convert ids to array first so function doesn't throw
    gameIds = Query.convertToArray(gameIds);
    const sql = new Query().insert(
      ["genre_id", "game_id"],
      ["($1)", "($2)"],
      "genre_games",
    );

    await Promise.all(
      gameIds.map(async (gameId) => {
        await sql.run(devId, gameId);
      }),
    );
  }

  async deleteGenre(id) {
    const deleteDevGames = new Query()
      .delete("genre_games")
      .where("genre_id = ($1)");
    const deleteDev = new Query().delete("genre").where("id = ($1)");

    await Promise.all([deleteDev.run(id), deleteDevGames.run(id)]);
  }

  async doesGenreExist(name) {
    const sql = new Query().exist("genre_name", "($1)", "genre");
    return (await sql.run(name))[0].exists;
  }
}

module.exports = {
  getAllGenres,
  getGenreById,
  getGenreGames,
  addGenre,
  updateGenre,
  deleteGenre,
  doesGenreExist,
} = new Genre();
