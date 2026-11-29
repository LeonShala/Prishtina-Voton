const mongoose = require("mongoose");

// Lagjet dhe fshatrat e Komunes se Prishtines.
// `code` eshte i njejti numer qe zyrtari i jep kontrates te verifyResident().
const neighborhoodSchema = new mongoose.Schema(
  {
    code: { type: Number, required: true, unique: true, min: 1, max: 255 },
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ["urbane", "fshat"], required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Neighborhood", neighborhoodSchema);
