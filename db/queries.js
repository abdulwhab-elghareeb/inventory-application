const pool = require("./pool");

async function getAllGames() {
  const { rows } = await pool.query(`
  SELECT
    game_name,
    TO_CHAR(release_date, 'YYYY/MM/DD')
  FROM
    game;
    `);
  return rows;
}

async function getAllGenres() {
  const { rows } = await pool.query(`SELECT genre_name FROM genre`);
  return rows;
}

async function getGenreGames(genre) {
  const { rows } = await pool.query(
    `
  SELECT DISTINCT
    game_name
  FROM
    genre_games
    JOIN game ON game.id = game_id
    JOIN genre ON genre.id = genre_id
    WHERE genre_name = ($1);
  `,
    [genre],
  );
  return rows;
}
module.exports = {
  getAllGames,
  getAllGenres,
  getGenreGames,
};
