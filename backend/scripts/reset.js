// Fshin banoret dhe votimet nga MongoDB per nje demo te paster.
// Lagjet mbeten. Perdorimi: npm run reset
// Perdore sa here qe e rindez blockchain-in lokal (npm run node), sepse ai fillon nga zero.
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Resident = require("../models/Resident");
const Ballot = require("../models/Ballot");

(async () => {
  await connectDB();
  const r = await Resident.deleteMany({});
  const b = await Ballot.deleteMany({});
  console.log(`U fshine ${r.deletedCount} banore dhe ${b.deletedCount} votime. Lagjet mbeten.`);
  await mongoose.disconnect();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
