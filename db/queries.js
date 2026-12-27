const pool = require("./pool");

async function getAllGames() {
  const { rows } = await pool.query(`
    SELECT
        game.id,
        game_title, 
        TO_CHAR(release_date, 'YYYY/MM/DD') AS release_date,
        ARRAY_AGG(DISTINCT genre_name) AS genres,
        ARRAY_AGG(DISTINCT developer_name) AS developers,
        cover_url,
         price || '$' as price
    FROM game

    LEFT JOIN genre_games gn_g ON game.id = gn_g.game_id
    LEFT JOIN developer_games dev_g ON game.id = dev_g.game_id
    LEFT JOIN genre ON genre.id = gn_g.genre_id
    LEFT JOIN developer ON developer.id = dev_g.developer_id

    GROUP BY game.id, game_title, release_date, cover_url, price
    ORDER BY game.id;
    `);
  return rows;
}

async function getAllGenres() {
  const { rows } = await pool.query(
    `SELECT genre.id, genre_name, COUNT(game_id) AS game_count, ARRAY_AGG(DISTINCT game_title) AS games FROM genre_games
     RIGHT JOIN genre ON genre_id = genre.id
     LEFT JOIN game ON game_id = game.id
     GROUP BY genre.id, genre_name;
    `,
  );
  return rows;
}

async function getAllDevelopers() {
  const { rows } = await pool.query(
    `SELECT developer.id, developer_name, COUNT(game_id) AS game_count, ARRAY_AGG(DISTINCT game_title) AS games FROM developer_games
      RIGHT JOIN developer ON developer_id = developer.id
      LEFT JOIN game ON game_id = game.id
     GROUP BY developer.id, developer_name;
    `,
  );
  return rows;
}

async function getGenreGames(genreId) {
  const { rows } = await pool.query(
    `
  SELECT DISTINCT
    game.id,
    game_title,
    TO_CHAR(release_date, 'YYYY/MM/DD') AS release_date,
    cover_url,
     price || '$' as price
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

async function getDeveloperGames(developerId) {
  const { rows } = await pool.query(
    `
  SELECT DISTINCT
    game.id,
    game_title,
    TO_CHAR(release_date, 'YYYY/MM/DD') AS release_date,
    cover_url,
     price || '$' as price
  FROM
    developer_games
    JOIN game ON game.id = game_id
    JOIN developer ON developer.id = developer_id
    WHERE developer.id = ($1);
  `,
    [developerId],
  );
  return rows;
}

async function getGame(gameId) {
  const { rows } = await pool.query(
    `
    SELECT
        game_title, 
        TO_CHAR(release_date, 'YYYY/MM/DD') AS release_date,
        ARRAY_AGG(DISTINCT genre_name) AS genres,
        ARRAY_AGG(DISTINCT developer_name) AS developers,
        cover_url,
         price || '$' as price
    FROM game

    LEFT JOIN genre_games gn_g ON game.id = gn_g.game_id
    LEFT JOIN developer_games dev_g ON game.id = dev_g.game_id
    LEFT JOIN genre ON genre.id = gn_g.genre_id
    LEFT JOIN developer ON developer.id = dev_g.developer_id

    WHERE game.id = ($1)
    GROUP BY game_title, release_date, cover_url, price;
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

async function getDeveloper(developerId) {
  const { rows } = await pool.query(
    ` SELECT * FROM developer WHERE id = ($1) `,
    [developerId],
  );

  return rows[0];
}

async function addGame(name, releaseDate, developers, genres, cover, price) {
  // So the function doesn't throw an error in case it was not an array
  developers = [].concat(developers);
  genres = [].concat(genres);

  await pool.query(
    `
    INSERT INTO
    game (game_title, release_date, cover_url, price)
    VALUES
    (($1), DATE ($2), ($3), ($4));
    `,
    [name, releaseDate, cover, price],
  );

  await addGenresToGame(genres, null, name);
  await addDevelopersToGame(developers, null, name);
}

async function addGenresToGame(genreIds, gameId = null, gameTitle = null) {
  // So the function doesn't throw an error in case it was not an array
  genreIds = [].concat(genreIds);

  const SQL = gameId
    ? `
      INSERT INTO 
      genre_games (genre_id, game_id) 
      SELECT 
      id,
      ($2)
      FROM genre WHERE genre.id = ($1);
    `
    : `
    INSERT INTO 
      genre_games (genre_id, game_id) 
      SELECT 
      (SELECT id FROM genre WHERE genre.id = ($1)),
      g.id FROM (SELECT id FROM game WHERE game_title = ($2)) g;
    `;

  await Promise.all(
    genreIds.map(async (genreId) => {
      await pool.query(SQL, [genreId, gameId || gameTitle]);
    }),
  );
}

async function addDevelopersToGame(
  developerIds,
  gameId = null,
  gameTitle = null,
) {
  // So the function doesn't throw an error in case it was not an array
  developerIds = [].concat(developerIds);

  const SQL = gameId
    ? `
      INSERT INTO 
      developer_games (developer_id, game_id) 
      SELECT 
      id,
      ($2)
      FROM developer WHERE developer.id = ($1);
    `
    : `
    INSERT INTO 
      developer_games (developer_id, game_id) 
      SELECT 
      (SELECT id FROM developer WHERE developer.id = ($1)),
      g.id FROM (SELECT id FROM game WHERE game_title = ($2)) g;
    `;

  await Promise.all(
    developerIds.map(async (developerId) => {
      await pool.query(SQL, [developerId, gameId || gameTitle]);
    }),
  );
}

async function addGenre(name, gameIds) {
  gameIds = [].concat(gameIds);

  const { rows } = await pool.query(
    `INSERT INTO genre (genre_name) VALUES ($1) RETURNING id;`,
    [name],
  );

  await Promise.all(
    gameIds.map(async (gameId) => {
      await addGenresToGame(rows[0].id, gameId);
    }),
  );
}

async function addDeveloper(name, gameIds) {
  gameIds = [].concat(gameIds);

  const { rows } = await pool.query(
    `INSERT INTO developer (developer_name) VALUES ($1) RETURNING id;`,
    [name],
  );

  await Promise.all(
    gameIds.map(async (gameId) => {
      await addDevelopersToGame(rows[0].id, gameId);
    }),
  );
}

async function updateGame(
  id,
  name,
  releaseDate,
  developers,
  genres,
  cover,
  price,
) {
  await pool.query(
    `
    UPDATE game 
    SET game_title = ($1),
        release_date = ($2),
        cover_url = ($4),
        price = ($5)
    WHERE id = ($3);
`,
    [name, releaseDate, id, cover, price],
  );

  // Reset game genres and developers
  await pool.query("DELETE FROM genre_games WHERE game_id = ($1)", [id]);
  await pool.query("DELETE FROM developer_games WHERE game_id = ($1)", [id]);

  await addGenresToGame(genres, id);
  await addDevelopersToGame(developers, id);
}

async function updateGenre(id, name, gameIds) {
  gameIds = [].concat(gameIds);

  await pool.query("UPDATE genre SET genre_name = ($1) WHERE id = ($2)", [
    name,
    id,
  ]);

  // Reset genre games
  await pool.query("DELETE FROM genre_games WHERE genre_id = ($1)", [id]);

  await Promise.all(
    gameIds.map(async (gameId) => {
      await addGenresToGame(id, gameId);
    }),
  );
}

async function updateDeveloper(id, name, gameIds) {
  gameIds = [].concat(gameIds);

  await pool.query(
    "UPDATE developer SET developer_name = ($1) WHERE id = ($2)",
    [name, id],
  );

  // Reset developer games
  await pool.query("DELETE FROM developer_games WHERE developer_id = ($1)", [
    id,
  ]);

  await Promise.all(
    gameIds.map(async (gameId) => {
      await addDevelopersToGame(id, gameId);
    }),
  );
}

async function deleteGame(id) {
  // Split them into multiple statements; because parameter values are not carried between each
  await pool.query("DELETE FROM developer_games WHERE game_id = ($1)", [id]);
  await pool.query("DELETE FROM genre_games WHERE game_id = ($1)", [id]);
  await pool.query("DELETE FROM game WHERE id = ($1)", [id]);
}

async function deleteGenre(id) {
  // Split them into multiple statements; because parameter values are not carried between each
  await pool.query("DELETE FROM genre_games WHERE genre_id = ($1)", [id]);
  await pool.query("DELETE FROM genre WHERE id = ($1)", [id]);
}

async function deleteDeveloper(id) {
  // Split them into multiple statements; because parameter values are not carried between each
  await pool.query("DELETE FROM developer_games WHERE developer_id = ($1)", [
    id,
  ]);
  await pool.query("DELETE FROM developer WHERE id = ($1)", [id]);
}

async function doesGameExist(gameName) {
  const { rows } = await pool.query(
    `SELECT EXISTS(SELECT 1 FROM game WHERE UPPER(game_title) LIKE UPPER(($1)));`,
    [gameName],
  );

  return rows[0].exists;
}

async function doesGenreExist(genreName) {
  const { rows } = await pool.query(
    `SELECT EXISTS(SELECT 1 FROM genre WHERE UPPER(genre_name) LIKE UPPER(($1)));`,
    [genreName],
  );

  return rows[0].exists;
}

async function doesDeveloperExist(developerName) {
  const { rows } = await pool.query(
    `SELECT EXISTS(SELECT 1 FROM developer WHERE UPPER(developer_name) LIKE UPPER(($1)));`,
    [developerName],
  );

  return rows[0].exists;
}

module.exports = {
  getAllGames,
  getAllGenres,
  getAllDevelopers,
  getGenreGames,
  getDeveloperGames,
  getGame,
  getGenre,
  getDeveloper,
  addGame,
  addGenre,
  addDeveloper,
  updateGame,
  updateGenre,
  updateDeveloper,
  deleteGame,
  deleteGenre,
  deleteDeveloper,
  doesGameExist,
  doesGenreExist,
  doesDeveloperExist,
};
