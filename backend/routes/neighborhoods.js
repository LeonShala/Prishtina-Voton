const express = require("express");
const Neighborhood = require("../models/Neighborhood");

const router = express.Router();

// GET /api/neighborhoods - lista e lagjeve dhe fshatrave
router.get("/", async (req, res) => {
  const list = await Neighborhood.find().sort({ code: 1 });
  res.json(list);
});

module.exports = router;
