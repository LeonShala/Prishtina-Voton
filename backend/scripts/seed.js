// Mbush koleksionin e lagjeve nga data/lagjet.json
// Perdorimi: npm run seed
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Neighborhood = require("../models/Neighborhood");
const lagjet = require("../data/lagjet.json");

(async () => {
  await connectDB();
  for (const l of lagjet) {
    await Neighborhood.updateOne({ code: l.code }, l, { upsert: true });
  }
  console.log(`U ruajten ${lagjet.length} lagje dhe fshatra`);
  await mongoose.disconnect();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
