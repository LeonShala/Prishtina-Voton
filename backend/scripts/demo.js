// Mbush projektin me te dhena demo: 10 qytetare te aprovuar, 2 votime dhe 8 vota.
// Perdorimi (me blockchain-in dhe backend-in te ndezur): npm run demo
// Mund te ekzekutohet sa here te duash: ate qe ekziston nuk e krijon dy here.
//
// Qytetaret perdorin llogarite #2-#11 te Hardhat-it. Llogaria #1 (Imported Account 2
// ne MetaMask) mbetet e lire per demon live ne prezantim.
require("dotenv").config();
const { JsonRpcProvider, Wallet, HDNodeWallet, Contract } = require("ethers");
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Resident = require("../models/Resident");
const Ballot = require("../models/Ballot");
const deployment = require("../abi/PrishtinaVoton.json");

const RPC_URL = process.env.RPC_URL || "http://127.0.0.1:8545";
// Fjalet standarde publike nga te cilat Hardhat-i krijon llogarite e testimit
const HARDHAT_PHRASE = "test test test test test test test test test test test junk";
const DAY = 24 * 60 * 60 * 1000;

// Qytetaret fiktive: emri, mbiemri, numri personal, kodi i lagjes (shih data/lagjet.json)
const CITIZENS = [
  ["Arta", "Berisha", "1100000001", 3],   // Dardania
  ["Blerim", "Gashi", "1100000002", 4],   // Ulpiana
  ["Drita", "Hoxha", "1100000003", 1],    // Qendra
  ["Endrit", "Krasniqi", "1100000004", 27], // Arberia 1
  ["Fjolla", "Morina", "1100000005", 16], // Kodra e Diellit
  ["Gentrit", "Shala", "1100000006", 13], // Mati 1 - Jugu
  ["Hana", "Rexhepi", "1100000007", 3],   // Dardania
  ["Ilir", "Bytyqi", "1100000008", 10],   // Hajvalia
  ["Jeta", "Kelmendi", "1100000009", 25], // Kodra e Trimave 1
  ["Kushtrim", "Mustafa", "1100000010", 2], // Pejton - Lakrishte
];

// Pergjigjet e 8 qytetareve te pare per votimin 1 (indeksi i opsionit per secilen pyetje)
const VOTES = [
  [0, 0, 0],
  [0, 1, 1],
  [1, 0, 0],
  [0, 0, 2],
  [0, 1, 2],
  [1, 1, 1],
  [0, 0, 0],
  [0, 0, 1],
];

const BALLOTS = [
  {
    title: "Konsultimi qytetar për qendrën dhe parqet e Prishtinës",
    description: "Komuna e Prishtinës kërkon mendimin e banorëve për tri çështje që prekin jetën e përditshme në qytet.",
    questions: [
      { text: "A duhet qendra e Prishtinës të bëhet zonë pa makina në fundjavë?", type: "yesno", options: ["Po", "Jo"] },
      { text: "A duhet të zgjatet orari i autobusëve urbanë deri në mesnatë?", type: "yesno", options: ["Po", "Jo"] },
      { text: "Ku të ndërtohet parku i ri i qytetit?", type: "multiple", options: ["Dardani", "Mati 1", "Kodra e Diellit"] },
    ],
    start: () => new Date(Date.now() - 60 * 1000),
    end: () => new Date(Date.now() + 7 * DAY),
  },
  {
    title: "Orari i lokaleve në qendër gjatë verës",
    description: "A duhet që lokalet në qendër të punojnë më gjatë gjatë muajve të verës?",
    questions: [
      { text: "A duhet orari i lokaleve në qendër të zgjatet deri në ora 02:00 gjatë verës?", type: "yesno", options: ["Po", "Jo"] },
      { text: "Cilat ditë duhet të vlejë orari i zgjatur?", type: "multiple", options: ["Vetëm fundjavën", "Çdo ditë", "Asnjë ditë"] },
    ],
    start: () => new Date(Date.now() + 2 * DAY),
    end: () => new Date(Date.now() + 9 * DAY),
  },
];

const parseEvent = (contract, receipt, name) =>
  receipt.logs
    .map((l) => {
      try {
        return contract.interface.parseLog(l);
      } catch {
        return null;
      }
    })
    .find((p) => p?.name === name);

(async () => {
  if (!process.env.OFFICIAL_PRIVATE_KEY) throw new Error("OFFICIAL_PRIVATE_KEY mungon ne backend/.env");
  const provider = new JsonRpcProvider(RPC_URL);
  const official = new Wallet(process.env.OFFICIAL_PRIVATE_KEY, provider);
  const contract = new Contract(deployment.address, deployment.abi, official);
  await connectDB();

  // 1. Qytetaret: regjistrimi ne MongoDB dhe verifikimi ne blockchain
  const wallets = [];
  for (let i = 0; i < CITIZENS.length; i++) {
    const [firstName, lastName, personalNumber, neighborhoodCode] = CITIZENS[i];
    const wallet = HDNodeWallet.fromPhrase(HARDHAT_PHRASE, undefined, `m/44'/60'/0'/0/${i + 2}`).connect(provider);
    wallets.push(wallet);

    let resident = await Resident.findOne({ walletAddress: wallet.address.toLowerCase() });
    if (!resident) {
      resident = await Resident.create({
        firstName,
        lastName,
        personalNumber,
        email: `${firstName}.${lastName}@example.com`.toLowerCase(),
        neighborhoodCode,
        walletAddress: wallet.address,
      });
    }
    const onChain = await contract.residents(wallet.address);
    if (!onChain.verified) {
      const tx = await contract.verifyResident(wallet.address, neighborhoodCode);
      await tx.wait();
      resident.verifyTxHash = tx.hash;
    }
    resident.status = "approved";
    await resident.save();
  }
  console.log(`Qytetare te aprovuar: ${CITIZENS.length}`);

  // 2. Votimet: krijohen vetem nese s'ekziston nje me te njejtin titull
  const ballotIds = [];
  for (const b of BALLOTS) {
    let ballot = await Ballot.findOne({ title: b.title });
    if (!ballot) {
      const start = b.start();
      const end = b.end();
      const tx = await contract.createBallot(
        b.questions.map((q) => q.options.length),
        Math.floor(start.getTime() / 1000),
        Math.floor(end.getTime() / 1000)
      );
      const receipt = await tx.wait();
      const chainId = Number(parseEvent(contract, receipt, "BallotCreated").args.ballotId);
      ballot = await Ballot.create({
        chainId,
        title: b.title,
        description: b.description,
        questions: b.questions,
        start,
        end,
        createTxHash: tx.hash,
      });
    }
    ballotIds.push(ballot.chainId);
  }
  console.log(`Votime: ${ballotIds.length}`);

  // 3. Votat ne votimin e pare
  let cast = 0;
  const first = ballotIds[0];
  for (let i = 0; i < VOTES.length; i++) {
    const voter = wallets[i];
    if (await contract.hasVoted(first, voter.address)) continue;
    const tx = await contract.connect(voter).vote(first, VOTES[i]);
    await tx.wait();
    cast++;
  }
  console.log(`Vota te reja: ${cast} (gjithsej ${VOTES.length} qytetare kane votuar ne votimin e pare)`);
  console.log("Gati. Rifresko faqen.");

  await mongoose.disconnect();
})().catch((err) => {
  console.error("Demo deshtoi:", err.shortMessage || err.message);
  process.exit(1);
});
