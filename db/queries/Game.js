const Query = require("./Query");

class Game {
  #getGameSql() {
    const cols = [
      "game.id",
      "game_title",
      "cover_url",
      "price || '$' AS price",
      "TO_CHAR(release_date, 'YYYY/MM/DD') AS release_date",
      "ARRAY_AGG(DISTINCT genre_name) AS genres",
      "ARRAY_AGG(DISTINCT developer_name) AS developers",
    ];

    const sql = new Query()
      .select(cols, "game")
      .join("genre_games", "left", "game.id = genre_games.game_id")
      .join("developer_games", "left", "game.id = developer_games.game_id")
      .join("genre", "left")
      .join("developer", "left");

    return sql;
  }

  async getGameById(id) {
    const sql = this.#getGameSql()
      .where(`game.id = ($1)`)
      .groupBy(["game.id", "game_title", "cover_url", "price", "release_date"]);

    return (await sql.run(id))[0];
  }

  async getAllGames() {
    const sql = this.#getGameSql()
      .groupBy(["game.id", "game_title", "cover_url", "price", "release_date"])
      .orderBy("game.id");

    return await sql.run();
  }

  async addGame(name, releaseDate, cover, price, developerIds, genreIds) {
    const sql = new Query()
      .insert(
        ["game_title", "release_date", "cover_url", "price"],
        ["($1)", "DATE ($2)", "($3)", "($4)"],
        "game",
      )
      .return("id");
    const id = (await sql.run(name, releaseDate, cover, price))[0].id;

    await Promise.all([
      this.#addToGame(id, "developer", developerIds),
      this.#addToGame(id, "genre", genreIds),
    ]);
  }

  async updateGame(
    id,
    name,
    releaseDate,
    cover,
    price,
    developerIds,
    genreIds,
  ) {
    const updatingSql = new Query()
      .update(
        ["game_title", "release_date", "cover_url", "price"],
        ["($1)", "DATE ($2)", "($3)", "($4)"],
        "game",
      )
      .where("id = ($5)");

    // Reset game developers and genres
    const resetDevelopers = new Query()
      .delete("developer_games")
      .where("game_id = ($1)");
    const resetGenre = new Query()
      .delete("genre_games")
      .where("game_id = ($1)");

    await Promise.all([
      updatingSql.run(name, releaseDate, cover, price, id),
      resetDevelopers.run(id),
      resetGenre.run(id),
      this.#addToGame(id, "developer", developerIds),
      this.#addToGame(id, "genre", genreIds),
    ]);
  }

  async #addToGame(gameId, category, categoryIds) {
    categoryIds = Query.convertToArray(categoryIds);
    const sql = new Query().insert(
      ["game_id", `${category}_id`],
      ["($1)", "($2)"],
      `${category}_games`,
    );

    await Promise.all(
      categoryIds.map(async (categoryId) => {
        await sql.run(gameId, categoryId);
      }),
    );
  }

  async deleteGame(id) {
    const deleteGenreGames = new Query()
      .delete("genre_games")
      .where("game_id = ($1)");
    const deleteDeveloperGames = new Query()
      .delete("developer_games")
      .where("game_id = ($1)");
    const deleteGame = new Query().delete("game").where("id = ($1)");

    await Promise.all([
      deleteGenreGames.run(id),
      deleteDeveloperGames.run(id),
      deleteGame.run(id),
    ]);
  }

  async doesGameExist(name) {
    const sql = new Query().exist("game_title", "($1)", "game");
    return (await sql.run(name))[0].exists;
  }
}

module.exports = new Game();
