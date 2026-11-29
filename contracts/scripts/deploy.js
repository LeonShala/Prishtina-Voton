// Publikon kontraten PrishtinaVoton dhe e eksporton ABI-ne + adresen
// per frontend-in dhe backend-in.
//
// Perdorimi:
//   lokalisht:  npx hardhat run scripts/deploy.js --network localhost
//   Amoy:       npx hardhat run scripts/deploy.js --network amoy
//   mainnet:    npx hardhat run scripts/deploy.js --network polygon

const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log(`Rrjeti:  ${hre.network.name}`);
  console.log(`Zyrtari: ${deployer.address}`);

  const PrishtinaVoton = await hre.ethers.getContractFactory("PrishtinaVoton");
  const contract = await PrishtinaVoton.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  const { chainId } = await hre.ethers.provider.getNetwork();
  console.log(`Kontrata u publikua ne adresen: ${address}`);

  // ABI + adresa ne nje skedar te vetem, qe e lexojne frontend-i dhe backend-i
  const artifact = await hre.artifacts.readArtifact("PrishtinaVoton");
  const output = {
    network: hre.network.name,
    chainId: Number(chainId),
    address,
    abi: artifact.abi,
  };

  const targets = [
    path.join(__dirname, "..", "..", "frontend", "src", "abi"),
    path.join(__dirname, "..", "..", "backend", "abi"),
  ];

  for (const dir of targets) {
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, "PrishtinaVoton.json");
    fs.writeFileSync(file, JSON.stringify(output, null, 2));
    console.log(`ABI u ruajt te: ${file}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
