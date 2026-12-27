const path = require("node:path");
const express = require("express");
const indexRouter = require("./routes/indexRouter");
const genreRouter = require("./routes/genreRouter");
const developerRouter = require("./routes/developerRouter");
const gameRouter = require("./routes/gameRouter")
const CustomNotFoundError = require("./errors/CustomNotFoundError");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.set("view engine", "ejs");

app.use("/game", gameRouter)
app.use("/genre", genreRouter);
app.use("/developer", developerRouter);
app.use("/", indexRouter);

app.get("/{*splat}", (req, res) => {
  throw new CustomNotFoundError("This Route Doesn't exist");
});

console.log(process.env.DATABASE_URL)

app.use((err, req, res, next) => {
  console.error(err);
  res
    .status(err.statusCode || 500)
    .render("./pages/error", { title: err.name, errorMessage: err.message });
});

app.listen(PORT, (err) => {
  if (err) throw err;
  console.log(`Server is listening on port ${PORT}`);
});
