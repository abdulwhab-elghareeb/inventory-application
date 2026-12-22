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

async function getAllDevelopers() {
  const { rows } = await pool.query(`SELECT developer_name FROM developer`);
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
async function addGame(name, releaseDate, developers, genres) {
  // So the function doesn't throw an error in case one of them were not an array
  developers = [].concat(developers);
  genres = [].concat(genres);

  await pool.query(
    `
    INSERT INTO
    game (game_name, release_date)
    VALUES
    (($1), DATE ($2));
    `,
    [name, releaseDate],
  );

  genres.forEach(async (genre) => {
    await pool.query(
      `
      INSERT INTO 
      genre_games (genre_id, game_id) 
      SELECT 
      (SELECT id FROM genre WHERE genre_name = ($1)),
      g.id FROM (SELECT id FROM game WHERE game_name = ($2)) g;
      `,
      [genre, name],
    );
  });

  developers.forEach(async (developer) => {
    await pool.query(
      `
      INSERT INTO 
      developer_games (developer_id, game_id) 
      SELECT 
      (SELECT id FROM developer WHERE developer_name = ($1)),
      g.id FROM (SELECT id FROM game WHERE game_name = ($2)) g;
      `,
      [developer, name],
    );
  });
}

module.exports = {
  getAllGames,
  getAllGenres,
  getAllDevelopers,
  getGenreGames,
  addGame,
};
