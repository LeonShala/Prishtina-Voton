import { useWallet } from "../context/WalletContext";
import { shortAddress } from "../lib/format";

export default function ConnectButton({ className = "" }) {
  const { account, connect, connecting, hasMetaMask, isOfficial } = useWallet();

  if (!hasMetaMask) {
    return (
      <a
        href="https://metamask.io/download/"
        target="_blank"
        rel="noreferrer"
        className={`inline-flex rounded-[3px] border-2 border-ink px-4 py-2 text-[15px] font-bold text-ink hover:bg-desk ${className}`}
      >
        Instalo MetaMask
      </a>
    );
  }

  if (account) {
    return (
      <span className={`inline-flex items-center gap-2 text-[15px] ${className}`}>
        {isOfficial && <span className="bg-accent-400 px-2 py-0.5 text-sm font-bold text-ink">Zyrtar</span>}
        <span className="font-mono text-sm text-ink/80">{shortAddress(account)}</span>
      </span>
    );
  }

  return (
    <button
      onClick={connect}
      disabled={connecting}
      className={`inline-flex rounded-[3px] bg-brand-700 px-4 py-2 text-[15px] font-bold text-white hover:bg-brand-900 disabled:opacity-60 ${className}`}
    >
      {connecting ? "Duke u lidhur…" : "Lidh portofolin"}
    </button>
  );
}
