const path = require("node:path");
const express = require("express");
const indexRouter = require("./routes/indexRouter");
const genreRouter = require("./routes/genreRouter");
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.set("view engine", "ejs");

app.use("/genre", genreRouter);
app.use("/", indexRouter);

app.listen(PORT, (err) => {
  if (err) throw err;
  console.log(`Server is listening on port ${PORT}`);
});
