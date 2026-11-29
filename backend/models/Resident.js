const mongoose = require("mongoose");

// Te dhenat personale te banorit ruhen VETEM ketu (jo ne blockchain).
// Ne blockchain shkon vetem adresa e portofolit dhe kodi i lagjes.
const residentSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    personalNumber: {
      type: String,
      required: true,
      unique: true,
      match: [/^\d{10}$/, "Numri personal duhet te kete 10 shifra"],
    },
    email: { type: String, required: true, trim: true, lowercase: true },
    neighborhoodCode: { type: Number, required: true },
    walletAddress: { type: String, required: true, unique: true, lowercase: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    verifyTxHash: { type: String }, // transaksioni i verifyResident() ne blockchain
  },
  { timestamps: true }
);

// Versioni publik, pa numrin personal dhe email-in
residentSchema.methods.toPublic = function () {
  return {
    id: this._id,
    firstName: this.firstName,
    lastName: this.lastName,
    neighborhoodCode: this.neighborhoodCode,
    walletAddress: this.walletAddress,
    status: this.status,
    verifyTxHash: this.verifyTxHash,
  };
};

module.exports = mongoose.model("Resident", residentSchema);
