// Pas cdo rinisjeje te blockchain-it lokal (npm run node), kontrata e re eshte bosh.
// Ky skript i rikthen ne kontrate banoret e aprovuar dhe votimet nga MongoDB,
// qe asgje te mos fshihet. (Votat e vjetra jane vetem ne blockchain, keshtu qe
// pas nje rinisjeje te blockchain-it lokal ato nuk mund te rikthehen.)
// Perdorimi: npm run sync
require("dotenv").config();
const { JsonRpcProvider, Wallet, Contract } = require("ethers");
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Resident = require("../models/Resident");
const Ballot = require("../models/Ballot");
const deployment = require("../abi/PrishtinaVoton.json");

const RPC_URL = process.env.RPC_URL || "http://127.0.0.1:8545";

(async () => {
  if (!process.env.OFFICIAL_PRIVATE_KEY) {
    throw new Error("OFFICIAL_PRIVATE_KEY mungon ne backend/.env");
  }
  const provider = new JsonRpcProvider(RPC_URL);
  const official = new Wallet(process.env.OFFICIAL_PRIVATE_KEY, provider);
  const contract = new Contract(deployment.address, deployment.abi, official);
  await connectDB();

  // 1. Banoret e aprovuar
  const approved = await Resident.find({ status: "approved" });
  let verified = 0;
  for (const r of approved) {
    const onChain = await contract.residents(r.walletAddress);
    if (onChain.verified) continue;
    const tx = await contract.verifyResident(r.walletAddress, r.neighborhoodCode);
    await tx.wait();
    r.verifyTxHash = tx.hash;
    await r.save();
    verified++;
  }
  console.log(`Banore te rikthyer ne blockchain: ${verified} (gjithsej te aprovuar: ${approved.length})`);

  // 2. Votimet (vetem nese kontrata eshte e re, pa asnje votim)
  const ballots = await Ballot.find().sort({ chainId: 1 });
  const onChainCount = Number(await contract.ballotCount());
  if (onChainCount === 0 && ballots.length > 0) {
    const newIds = [];
    for (const b of ballots) {
      const tx = await contract.createBallot(
        b.questions.map((q) => q.options.length),
        Math.floor(new Date(b.start).getTime() / 1000),
        Math.floor(new Date(b.end).getTime() / 1000)
      );
      const receipt = await tx.wait();
      const event = receipt.logs
        .map((l) => {
          try {
            return contract.interface.parseLog(l);
          } catch {
            return null;
          }
        })
        .find((p) => p?.name === "BallotCreated");
      newIds.push({ ballot: b, chainId: Number(event.args.ballotId), hash: tx.hash });
    }
    // Dy hapa, qe ID-te e reja te mos perplasen me te vjetrat (chainId eshte unik)
    for (let i = 0; i < newIds.length; i++) {
      await Ballot.updateOne({ _id: newIds[i].ballot._id }, { chainId: -(i + 1) });
    }
    for (const n of newIds) {
      await Ballot.updateOne({ _id: n.ballot._id }, { chainId: n.chainId, createTxHash: n.hash });
    }
    console.log(`Votime te rikthyera ne blockchain: ${newIds.length}`);
  } else {
    console.log(`Votimet jane ne rregull (${onChainCount} ne blockchain, ${ballots.length} ne databaze)`);
  }

  await mongoose.disconnect();
})().catch((err) => {
  console.error("Sinkronizimi deshtoi:", err.shortMessage || err.message);
  process.exit(1);
});
