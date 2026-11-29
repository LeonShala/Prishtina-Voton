require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

const { AMOY_RPC_URL, POLYGON_RPC_URL, PRIVATE_KEY } = process.env;

// Rrjetet publike shtohen vetem kur ke vendosur celesat ne .env
const networks = {};

if (AMOY_RPC_URL && PRIVATE_KEY) {
  networks.amoy = {
    url: AMOY_RPC_URL,
    accounts: [PRIVATE_KEY],
    chainId: 80002, // Polygon Amoy testnet
  };
}

if (POLYGON_RPC_URL && PRIVATE_KEY) {
  networks.polygon = {
    url: POLYGON_RPC_URL,
    accounts: [PRIVATE_KEY],
    chainId: 137, // Polygon mainnet
  };
}

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.28",
  networks,
};
