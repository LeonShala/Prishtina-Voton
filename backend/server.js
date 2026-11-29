require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/neighborhoods", require("./routes/neighborhoods"));
app.use("/api/residents", require("./routes/residents"));
app.use("/api/ballots", require("./routes/ballots"));

// Gabimet e papritura (Express 5 i kap edhe gabimet ne funksionet async)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Gabim ne server" });
});

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Serveri punon ne http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("Lidhja me MongoDB deshtoi:", err.message);
    process.exit(1);
  });
