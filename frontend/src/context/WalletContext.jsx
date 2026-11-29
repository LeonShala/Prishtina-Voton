import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { BrowserProvider } from "ethers";
import { api, officialMessage } from "../lib/api";
import { contractReady, ensureNetwork, readContract } from "../lib/contract";

const WalletContext = createContext(null);

export function WalletProvider({ children }) {
  const [account, setAccount] = useState(null);
  const [official, setOfficial] = useState(null);
  const [resident, setResident] = useState(null);
  const [officialAuth, setOfficialAuth] = useState(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState("");

  const hasMetaMask = typeof window !== "undefined" && Boolean(window.ethereum);

  // Adresa e zyrtarit lexohet nga kontrata
  useEffect(() => {
    if (!contractReady) return;
    readContract()
      .official()
      .then((addr) => setOfficial(addr.toLowerCase()))
      .catch(() => setOfficial(null));
  }, []);

  const refreshResident = useCallback(async (address) => {
    if (!address) return setResident(null);
    try {
      setResident(await api.residentByWallet(address));
    } catch {
      setResident(null);
    }
  }, []);

  const connect = useCallback(async () => {
    setError("");
    if (!hasMetaMask) {
      setError("Instaloni MetaMask për të vazhduar.");
      return;
    }
    setConnecting(true);
    try {
      await ensureNetwork();
      const provider = new BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      setAccount(accounts[0].toLowerCase());
    } catch (err) {
      setError(err?.code === 4001 ? "Lidhja u anulua në MetaMask." : err.message);
    } finally {
      setConnecting(false);
    }
  }, [hasMetaMask]);

  // Rilidhja automatike nese perdoruesi e ka lidhur me pare
  useEffect(() => {
    if (!hasMetaMask) return;
    window.ethereum
      .request({ method: "eth_accounts" })
      .then((accounts) => accounts[0] && setAccount(accounts[0].toLowerCase()))
      .catch(() => {});

    const onAccounts = (accounts) => {
      setAccount(accounts[0] ? accounts[0].toLowerCase() : null);
      setOfficialAuth(null);
    };
    const onChain = () => window.location.reload();
    window.ethereum.on?.("accountsChanged", onAccounts);
    window.ethereum.on?.("chainChanged", onChain);
    return () => {
      window.ethereum.removeListener?.("accountsChanged", onAccounts);
      window.ethereum.removeListener?.("chainChanged", onChain);
    };
  }, [hasMetaMask]);

  useEffect(() => {
    refreshResident(account);
  }, [account, refreshResident]);

  // Zyrtari nenshkruan nje mesazh qe backend-i ta njohe (vlen 1 ore)
  const loginOfficial = useCallback(async () => {
    const provider = new BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const timestamp = Date.now();
    const signature = await signer.signMessage(officialMessage(timestamp));
    const auth = { signature, timestamp };
    setOfficialAuth(auth);
    return auth;
  }, []);

  const value = {
    account,
    connect,
    connecting,
    error,
    hasMetaMask,
    isOfficial: Boolean(account && official && account === official),
    resident,
    refreshResident: () => refreshResident(account),
    officialAuth,
    loginOfficial,
  };

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  return useContext(WalletContext);
}
