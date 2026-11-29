const { verifyMessage } = require("ethers");

// Rrutat e zyrtarit mbrohen me nenshkrim nga MetaMask:
// frontend-i nenshkruan mesazhin me nje kohe (timestamp) dhe e dergon ne headers.
// Backend-i kontrollon qe nenshkrimi vjen nga adresa e zyrtarit dhe nuk ka skaduar.
const MAX_AGE_MS = 60 * 60 * 1000; // 1 ore

function officialMessage(timestamp) {
  return `Prishtina Voton - hyrja e zyrtarit\n${timestamp}`;
}

function requireOfficial(req, res, next) {
  const signature = req.header("x-signature");
  const timestamp = Number(req.header("x-timestamp"));
  const official = (process.env.OFFICIAL_ADDRESS || "").toLowerCase();

  if (!signature || !timestamp) {
    return res.status(401).json({ error: "Mungon nenshkrimi i zyrtarit" });
  }
  if (Math.abs(Date.now() - timestamp) > MAX_AGE_MS) {
    return res.status(401).json({ error: "Nenshkrimi ka skaduar, hyni perseri" });
  }

  try {
    const signer = verifyMessage(officialMessage(timestamp), signature).toLowerCase();
    if (signer !== official) {
      return res.status(403).json({ error: "Vetem zyrtari i komunes" });
    }
    next();
  } catch {
    return res.status(401).json({ error: "Nenshkrim i pavlefshem" });
  }
}

module.exports = { requireOfficial, officialMessage };
