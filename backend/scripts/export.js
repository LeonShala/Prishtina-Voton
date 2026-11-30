// Eksporton nje kopje te databazes ne backend/data/export/, qe te ngarkohet ne GitHub.
// Perdorimi: npm run export
// Numri personal dhe email-i maskohen pjeserisht, sepse repoja mund te jete publike.
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Resident = require("../models/Resident");
const Ballot = require("../models/Ballot");
const Neighborhood = require("../models/Neighborhood");

const OUT = path.join(__dirname, "..", "data", "export");

const maskNumber = (n = "") => (n.length > 4 ? `${n.slice(0, 2)}${"*".repeat(n.length - 4)}${n.slice(-2)}` : n);
const maskEmail = (e = "") => {
  const [user, domain] = e.split("@");
  return domain ? `${user.slice(0, 2)}***@${domain}` : e;
};

function write(name, docs) {
  fs.writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify(docs, null, 2) + "\n");
  console.log(`${name}: ${docs.length} dokumente`);
}

(async () => {
  await connectDB();
  fs.mkdirSync(OUT, { recursive: true });

  const residents = (await Resident.find().sort({ createdAt: 1 }).lean()).map((r) => ({
    ...r,
    personalNumber: maskNumber(r.personalNumber),
    email: maskEmail(r.email),
  }));
  write("residents", residents);
  write("ballots", await Ballot.find().sort({ chainId: 1 }).lean());
  write("neighborhoods", await Neighborhood.find().sort({ code: 1 }).lean());

  fs.writeFileSync(
    path.join(OUT, "README.md"),
    `# Kopje e databazes\n\nEksportuar me \`npm run export\` me ${new Date().toISOString().slice(0, 10)}.\n` +
      `Numri personal dhe email-i jane maskuar pjeserisht.\n`
  );
  console.log(`Kopja u ruajt te ${OUT}`);
  await mongoose.disconnect();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
