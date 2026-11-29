const mongoose = require("mongoose");

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI mungon ne .env");
  }
  await mongoose.connect(uri);
  console.log("U lidh me MongoDB");
}

module.exports = connectDB;
