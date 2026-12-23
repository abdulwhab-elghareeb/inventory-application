const pool = require("./pool");

async function getAllGames() {
  const { rows } = await pool.query(`
  SELECT
    id,
    game_name,
    TO_CHAR(release_date, 'YYYY/MM/DD') AS release_date,
    image_src
  FROM
    game
  ORDER BY id;
    `);
  return rows;
}

async function getAllGenres() {
  const { rows } = await pool.query(`SELECT * FROM genre`);
  return rows;
}

async function getAllDevelopers() {
  const { rows } = await pool.query(`SELECT developer_name FROM developer`);
  return rows;
}

async function getGenreGames(genreId) {
  const { rows } = await pool.query(
    `
  SELECT DISTINCT
    game.id,
    game_name,
    TO_CHAR(release_date, 'YYYY/MM/DD') AS release_date,
    image_src
  FROM
    genre_games
    JOIN game ON game.id = game_id
    JOIN genre ON genre.id = genre_id
    WHERE genre.id = ($1);
  `,
    [genreId],
  );
  return rows;
}

async function getGame(gameId) {
  const { rows } = await pool.query(
    `
    SELECT
        game_name, 
        TO_CHAR(release_date, 'YYYY/MM/DD') AS release_date,
        ARRAY_AGG(DISTINCT genre_name) AS genres,
        ARRAY_AGG(DISTINCT developer_name) AS developers,
        image_src
    FROM game

    JOIN genre_games gn_g ON game.id = gn_g.game_id
    JOIN developer_games dev_g ON game.id = dev_g.game_id
    JOIN genre ON genre.id = gn_g.genre_id
    JOIN developer ON developer.id = dev_g.developer_id

    WHERE game.id = ($1)
    GROUP BY game_name, release_date;
    `,
    [gameId],
  );

  return rows[0];
}

async function getGenre(genreId) {
  const { rows } = await pool.query(` SELECT * FROM genre WHERE id = ($1) `, [
    genreId,
  ]);

  return rows[0];
}

async function addGame(name, releaseDate, developers, genres, imgPath) {
  // So the function doesn't throw an error in case one of them were not an array
  developers = [].concat(developers);
  genres = [].concat(genres);

  await pool.query(
    `
    INSERT INTO
    game (game_name, release_date, image_src)
    VALUES
    (($1), DATE ($2), ($3));
    `,
    [name, releaseDate, imgPath],
  );

  await addGenresToGame(genres, null, name);
  await addDevelopersToGame(developers, null, name);
}

async function updateGame(id, name, releaseDate, developers, genres) {
  await pool.query(
    `
    UPDATE game 
    SET game_name = ($1),
        release_date = ($2)
    WHERE id = ($3);
`,
    [name, releaseDate, id],
  );

  await addGenresToGame(genres, id);
  await addDevelopersToGame(developers, id);
}

async function addGenresToGame(genres, gameId = null, gameName = null) {
  // So the function doesn't throw an error in case one of them were not an array
  genres = [].concat(genres);

  const SQL = gameId
    ? `
      INSERT INTO 
      genre_games (genre_id, game_id) 
      SELECT 
      id,
      ($2)
      FROM genre WHERE genre_name = ($1);
    `
    : `
      INSERT INTO 
      genre_games (genre_id, game_id) 
      SELECT 
      (SELECT id FROM genre WHERE genre_name = ($1)),
      g.id FROM (SELECT id FROM game WHERE game_name = ($2)) g;
    `;

  genres.forEach(async (genre) => {
    pool.query(SQL, [genre, gameId || gameName]);
  });
}

async function addDevelopersToGame(developers, gameId = null, gameName = null) {
  // So the function doesn't throw an error in case one of them were not an array
  developers = [].concat(developers);

  const SQL = gameId
    ? `
      INSERT INTO 
      developer_games (developer_id, game_id) 
      SELECT 
      id,
      ($2)
      FROM developer WHERE developer_name = ($1);
    `
    : `
      INSERT INTO 
      developer_games (developer_id, game_id) 
      SELECT 
      (SELECT id FROM developer WHERE developer_name = ($1)),
      g.id FROM (SELECT id FROM game WHERE game_name = ($2)) g;
    `;

  developers.forEach(async (developer) => {
    pool.query(SQL, [developer, gameId || gameName]);
  });
}

async function addGenre(name, gameIds) {
  gameIds = [].concat(gameIds);

  await pool.query(`INSERT INTO genre (genre_name) VALUES ($1);`, [name]);
  gameIds.forEach((id) => {
    addGenresToGame(name, id);
  });
}

async function deleteGame(id) {
  const client = await pool.connect();

  // Split them into multiple statements; because parameter values are not carried between each
  await client.query("DELETE FROM developer_games WHERE game_id = ($1)", [id]);
  await client.query("DELETE FROM genre_games WHERE game_id = ($1)", [id]);
  await client.query("DELETE FROM game WHERE id = ($1)", [id]);

  client.release();
}

async function deleteGenre(id) {
  const client = await pool.connect();

  // Split them into multiple statements; because parameter values are not carried between each
  await client.query("DELETE FROM genre_games WHERE genre_id = ($1)", [id]);
  await client.query("DELETE FROM genre WHERE id = ($1)", [id]);

  client.release();
}

module.exports = {
  getAllGames,
  getAllGenres,
  getAllDevelopers,
  getGenreGames,
  getGame,
  getGenre,
  addGame,
  addGenre,
  updateGame,
  deleteGame,
  deleteGenre,
};
