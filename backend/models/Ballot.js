const mongoose = require("mongoose");

// Teksti i votimit ruhet ketu; numerimi i votave behet ne blockchain.
// `chainId` = ID-ja e votimit ne kontrate (0, 1, 2 ...).
const questionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    type: { type: String, enum: ["yesno", "multiple"], required: true },
    options: {
      type: [String],
      validate: [(v) => v.length >= 2, "Cdo pyetje ka te pakten 2 opsione"],
    },
  },
  { _id: false }
);

const ballotSchema = new mongoose.Schema(
  {
    chainId: { type: Number, required: true, unique: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
    questions: {
      type: [questionSchema],
      validate: [(v) => v.length >= 1, "Duhet te pakten nje pyetje"],
    },
    start: { type: Date, required: true },
    end: { type: Date, required: true },
    createTxHash: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Ballot", ballotSchema);
