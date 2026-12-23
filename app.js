const path = require("node:path");
const express = require("express");
const indexRouter = require("./routes/indexRouter");
const genreRouter = require("./routes/genreRouter");
const CustomNotFoundError = require("./errors/CustomNotFoundError");
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.set("view engine", "ejs");

app.use("/genre", genreRouter);
app.use("/", indexRouter);

// Serving images
app.get("/public/data/uploads/:fileName", (req, res) => {
  const { fileName } = req.params;
  res.sendFile(path.join(__dirname, `/public/data/uploads/${fileName}`));
});

app.listen(PORT, (err) => {
  if (err) throw err;
  console.log(`Server is listening on port ${PORT}`);
});
