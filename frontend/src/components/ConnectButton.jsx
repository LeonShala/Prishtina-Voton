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
        className={`rounded-lg border border-brand-200 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50 ${className}`}
      >
        Instalo MetaMask
      </a>
    );
  }

  if (account) {
    return (
      <span className={`inline-flex items-center gap-2 rounded-lg bg-brand-50 px-3 py-2 text-sm font-medium text-brand-800 ${className}`}>
        <span className="h-2 w-2 rounded-full bg-emerald-500" />
        {shortAddress(account)}
        {isOfficial && <span className="rounded bg-accent-400 px-1.5 py-0.5 text-xs font-bold text-brand-900">Zyrtar</span>}
      </span>
    );
  }

  return (
    <button
      onClick={connect}
      disabled={connecting}
      className={`rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-800 disabled:opacity-60 ${className}`}
    >
      {connecting ? "Duke u lidhur…" : "Lidh portofolin"}
    </button>
  );
}
