const express = require("express");
const { isAddress } = require("ethers");
const Resident = require("../models/Resident");
const Neighborhood = require("../models/Neighborhood");
const { requireOfficial } = require("../middleware/requireOfficial");

const router = express.Router();

// POST /api/residents - banori dergon kerkesen per regjistrim
router.post("/", async (req, res) => {
  const { firstName, lastName, personalNumber, email, neighborhoodCode, walletAddress } = req.body;

  if (!isAddress(walletAddress || "")) {
    return res.status(400).json({ error: "Adresa e portofolit eshte e pavlefshme" });
  }
  if (walletAddress.toLowerCase() === (process.env.OFFICIAL_ADDRESS || "").toLowerCase()) {
    return res.status(400).json({ error: "Zyrtari i komunës nuk mund të regjistrohet si banor" });
  }
  const neighborhood = await Neighborhood.findOne({ code: Number(neighborhoodCode) });
  if (!neighborhood) {
    return res.status(400).json({ error: "Lagjja nuk ekziston" });
  }

  try {
    const resident = await Resident.create({
      firstName,
      lastName,
      personalNumber,
      email,
      neighborhoodCode: neighborhood.code,
      walletAddress,
    });
    res.status(201).json(resident.toPublic());
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: "Ky numer personal ose kjo adrese eshte regjistruar tashme" });
    }
    res.status(400).json({ error: err.message });
  }
});

// GET /api/residents/wallet/:address - faqja e njeh banorin nga adresa e MetaMask
router.get("/wallet/:address", async (req, res) => {
  const resident = await Resident.findOne({ walletAddress: req.params.address.toLowerCase() });
  if (!resident) return res.status(404).json({ error: "Nuk jeni te regjistruar" });
  res.json(resident.toPublic());
});

// GET /api/residents?status=pending - zyrtari sheh kerkesat
router.get("/", requireOfficial, async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  const list = await Resident.find(filter).sort({ createdAt: -1 });
  res.json(list);
});

// PATCH /api/residents/:id - zyrtari aprovon (pasi e verifikon ne kontrate) ose refuzon
router.patch("/:id", requireOfficial, async (req, res) => {
  const { status, verifyTxHash } = req.body;
  if (!["approved", "rejected"].includes(status)) {
    return res.status(400).json({ error: "Statusi duhet te jete approved ose rejected" });
  }
  if (status === "approved" && !verifyTxHash) {
    return res.status(400).json({ error: "Mungon transaksioni i verifikimit ne blockchain" });
  }

  const resident = await Resident.findByIdAndUpdate(
    req.params.id,
    { status, verifyTxHash },
    { new: true }
  );
  if (!resident) return res.status(404).json({ error: "Banori nuk u gjet" });
  res.json(resident);
});

module.exports = router;
