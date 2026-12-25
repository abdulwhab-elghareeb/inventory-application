async function fetchCoverFromIGDB(name) {
  const tokens = await fetch(
    `https://id.twitch.tv/oauth2/token?client_id=${process.env.CLIENT_ID}&client_secret=${process.env.CLIENT_SECRET}&grant_type=client_credentials`,
    { method: "POST" },
  );

  const { access_token, token_type } = await tokens.json();

  let game = await fetch("https://api.igdb.com/v4/games", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Client-ID": process.env.CLIENT_ID,
      Authorization: `${token_type} ${access_token}`,
    },
    body: `fields cover.image_id; search "${name}"; limit 1; `,
  });
  game = await game.json();
  if (!game[0]?.cover?.image_id) return null;

  return `https://images.igdb.com/igdb/image/upload/t_cover_big/${game[0].cover.image_id}.jpg`;
}

module.exports = fetchCoverFromIGDB;