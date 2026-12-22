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

module.exports = {
  getAllGames,
};
