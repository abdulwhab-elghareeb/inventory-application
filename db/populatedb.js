const { Client } = require("pg");

const SQL = `
CREATE TABLE IF NOT EXISTS genre (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  genre_name VARCHAR(200)
);

CREATE TABLE IF NOT EXISTS developer (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  developer_name VARCHAR(200)
);

CREATE TABLE IF NOT EXISTS game (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  game_title VARCHAR(100),
  release_date DATE,
  cover_url VARCHAR(300),
  price DECIMAL
);

CREATE TABLE IF NOT EXISTS genre_games (
  game_id INTEGER REFERENCES game (id),
  genre_id INTEGER REFERENCES genre (id)
);

CREATE TABLE IF NOT EXISTS developer_games (
  game_id INTEGER REFERENCES game (id),
  developer_id INTEGER REFERENCES developer (id)
);

INSERT INTO
  genre (genre_name)
VALUES
  ('Adventure'),
  ('Action'),
  ('Shooter'),
  ('Puzzle'),
  ('Indie'),
  ('Arcade');

INSERT INTO
  developer (developer_name)
VALUES
  ('Team Cherry'),
  ('Studio MDHR Entertainment Inc.'),
  ('Kenny Sun and Friends');

INSERT INTO
  game (game_title, release_date, cover_url, price)
VALUES
  ('Cuphead', DATE '2017/9/29', 'https://images.igdb.com/igdb/image/upload/t_cover_big/co65ip.jpg', 7.49),
  ('Hollow Knight: Silksong', DATE '2025/9/4', 'https://images.igdb.com/igdb/image/upload/t_cover_big/coaob9.jpg', 14.99),
  ('BALL x PIT', DATE '2025/10/15', 'https://images.igdb.com/igdb/image/upload/t_cover_big/co9xid.jpg', 13.99);

INSERT INTO
  genre_games (genre_id, game_id)
VALUES
  (6, 1),
  (5, 1),
  (3, 1),
  (1, 2),
  (5, 2),
  (2, 3),
  (3, 3),
  (5, 3),
  (6, 3);

INSERT INTO
  developer_games (developer_id, game_id)
VALUES
  (1, 1),
  (2, 2),
  (3, 3);
`;

async function main() {
  console.log("seeding...");
  const client = new Client({
    connectionString: process.argv.at(-1),
  });
  await client.connect();
  await client.query(SQL);
  await client.end();
  console.log("done");
}

main();
