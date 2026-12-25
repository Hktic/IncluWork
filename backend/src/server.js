const express = require("express");
const routes = require("./routes");
const { requestLogger, errorHandler } = require("./middleware");

const app = express();
const PORT = 3001;

app.use(express.json());
app.use(requestLogger);
app.use("/api", routes);
app.use("/api", require("./avatar"));

app.use((req, res) => {
  res.status(404).json({ error: "Not Found" });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});