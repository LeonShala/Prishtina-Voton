import { BrowserProvider, Contract, JsonRpcProvider } from "ethers";
import deployment from "../abi/PrishtinaVoton.json";

export const CONTRACT_ADDRESS = deployment.address;
export const CHAIN_ID = deployment.chainId;
export const ABI = deployment.abi;
export const contractReady = Boolean(deployment.address && deployment.abi?.length);

// Te dhenat e rrjeteve qe mbeshtet projekti
export const NETWORKS = {
  31337: {
    name: "Hardhat (lokal)",
    rpc: "http://127.0.0.1:8545",
    explorer: null,
    currency: "ETH",
  },
  80002: {
    name: "Polygon Amoy",
    rpc: "https://rpc-amoy.polygon.technology",
    explorer: "https://amoy.polygonscan.com",
    currency: "POL",
  },
  137: {
    name: "Polygon",
    rpc: "https://polygon-rpc.com",
    explorer: "https://polygonscan.com",
    currency: "POL",
  },
};

export const network = NETWORKS[CHAIN_ID] || NETWORKS[31337];

export function txUrl(hash) {
  return network.explorer ? `${network.explorer}/tx/${hash}` : null;
}

export function addressUrl(address) {
  return network.explorer ? `${network.explorer}/address/${address}` : null;
}

// Leximi pa MetaMask (rezultatet i sheh kushdo)
const readProvider = new JsonRpcProvider(import.meta.env.VITE_RPC_URL || network.rpc, CHAIN_ID);

export function readContract() {
  return new Contract(CONTRACT_ADDRESS, ABI, readProvider);
}

export function getReadProvider() {
  return readProvider;
}

// Shkrimi (votimi, verifikimi) kerkon MetaMask
export async function writeContract() {
  const provider = new BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  return new Contract(CONTRACT_ADDRESS, ABI, signer);
}

// Kalon MetaMask ne rrjetin ku eshte publikuar kontrata
export async function ensureNetwork() {
  const hexId = "0x" + CHAIN_ID.toString(16);
  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: hexId }],
    });
  } catch (err) {
    if (err.code === 4902) {
      await window.ethereum.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId: hexId,
            chainName: network.name,
            rpcUrls: [network.rpc],
            nativeCurrency: { name: network.currency, symbol: network.currency, decimals: 18 },
            blockExplorerUrls: network.explorer ? [network.explorer] : undefined,
          },
        ],
      });
    } else {
      throw err;
    }
  }
}

// Mesazhet e kontrates (pa shkronja speciale) -> tekst i bukur per perdoruesin
const MESSAGES = {
  "Nuk jeni banor i verifikuar": "Nuk jeni banor i verifikuar. Regjistrohuni dhe prisni aprovimin e komunës.",
  "Keni votuar tashme": "Keni votuar tashmë në këtë votim. Çdo banor voton vetëm një herë.",
  "Votimi nuk eshte i hapur": "Ky votim nuk është i hapur për momentin.",
  "Votimi nuk ekziston": "Ky votim nuk ekziston.",
  "Vetem zyrtari i komunes": "Vetëm zyrtari i komunës mund ta bëjë këtë veprim.",
  "Banori eshte verifikuar tashme": "Ky banor është verifikuar tashmë në blockchain.",
  "Zyrtari nuk mund te jete banor": "Zyrtari i komunës nuk mund të verifikohet si banor.",
  "Opsion i pavlefshem": "Një nga përgjigjet është e pavlefshme.",
  "Numri i pergjigjeve nuk perputhet": "Duhet t'u përgjigjeni të gjitha pyetjeve.",
};

export function contractError(err) {
  if (err?.code === "ACTION_REJECTED" || err?.code === 4001) {
    return "Transaksioni u anulua në MetaMask.";
  }
  const reason = err?.reason || err?.revert?.args?.[0] || err?.info?.error?.data?.message;
  if (reason) {
    for (const [key, text] of Object.entries(MESSAGES)) {
      if (reason.includes(key)) return text;
    }
    return reason;
  }
  const raw = err?.shortMessage || err?.message || "Ndodhi një gabim";
  for (const [key, text] of Object.entries(MESSAGES)) {
    if (raw.includes(key)) return text;
  }
  return raw;
}
