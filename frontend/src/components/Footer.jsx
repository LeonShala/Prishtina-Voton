import Logo from "./Logo";
import { CONTRACT_ADDRESS, addressUrl, network } from "../lib/contract";
import { shortAddress } from "../lib/format";

export default function Footer() {
  const url = CONTRACT_ADDRESS ? addressUrl(CONTRACT_ADDRESS) : null;

  return (
    <footer className="mt-20 bg-brand-900 text-brand-100">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <Logo light />
          <p className="mt-3 text-sm text-brand-200">
            Votim konsultativ komunal në blockchain për banorët e Prishtinës.
          </p>
        </div>
        <div className="text-sm">
          <h4 className="font-semibold text-white">Kontrata</h4>
          <p className="mt-2 text-brand-200">Rrjeti: {network.name}</p>
          <p className="text-brand-200">
            Adresa:{" "}
            {CONTRACT_ADDRESS ? (
              url ? (
                <a href={url} target="_blank" rel="noreferrer" className="font-mono text-accent-400 hover:underline">
                  {shortAddress(CONTRACT_ADDRESS)}
                </a>
              ) : (
                <span className="font-mono">{shortAddress(CONTRACT_ADDRESS)}</span>
              )
            ) : (
              "e papublikuar"
            )}
          </p>
        </div>
        <div className="text-sm text-brand-200">
          <h4 className="font-semibold text-white">Teknologjitë</h4>
          <p className="mt-2">Solidity · Polygon · React · Tailwind · Node.js · MongoDB · ethers.js</p>
          <p className="mt-4 text-xs text-brand-300">Projekt studentor · Universiteti i Prishtinës · {new Date().getFullYear()}</p>
        </div>
      </div>
    </footer>
  );
}
