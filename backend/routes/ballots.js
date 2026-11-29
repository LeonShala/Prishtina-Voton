const express = require("express");
const Ballot = require("../models/Ballot");
const { requireOfficial } = require("../middleware/requireOfficial");

const router = express.Router();

// GET /api/ballots - lista e votimeve (me te rejat ne fillim)
router.get("/", async (req, res) => {
  const list = await Ballot.find().sort({ start: -1 });
  res.json(list);
});

// GET /api/ballots/:chainId - nje votim sipas ID-se ne blockchain
router.get("/:chainId", async (req, res) => {
  const ballot = await Ballot.findOne({ chainId: Number(req.params.chainId) });
  if (!ballot) return res.status(404).json({ error: "Votimi nuk u gjet" });
  res.json(ballot);
});

// POST /api/ballots - zyrtari ruan tekstin e votimit, pasi e ka krijuar ne kontrate
router.post("/", requireOfficial, async (req, res) => {
  try {
    const ballot = await Ballot.create(req.body);
    res.status(201).json(ballot);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: "Ky votim eshte ruajtur tashme" });
    }
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
