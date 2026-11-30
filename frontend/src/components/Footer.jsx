import { Link } from "react-router-dom";
import Logo from "./Logo";
import { CONTRACT_ADDRESS, addressUrl } from "../lib/contract";
import { shortAddress } from "../lib/format";

export default function Footer() {
  const url = CONTRACT_ADDRESS ? addressUrl(CONTRACT_ADDRESS) : null;

  return (
    <footer className="mt-24 bg-brand-900 text-white/80">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 text-[15px] sm:px-6 md:grid-cols-[2fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-sm">Votim konsultativ për banorët e Komunës së Prishtinës.</p>
        </div>
        <div>
          <p className="font-bold text-white">Kontrata</p>
          <p className="mt-2">
            Adresa:{" "}
            {CONTRACT_ADDRESS ? (
              url ? (
                <a href={url} target="_blank" rel="noreferrer" className="font-mono text-sm text-accent-400 underline">
                  {shortAddress(CONTRACT_ADDRESS)}
                </a>
              ) : (
                <span className="font-mono text-sm">{shortAddress(CONTRACT_ADDRESS)}</span>
              )
            ) : (
              "e papublikuar"
            )}
          </p>
        </div>
      </div>
      <div className="border-t border-white/15">
        <p className="mx-auto max-w-6xl px-4 py-5 text-center text-sm text-white/60 sm:px-6">
          © {new Date().getFullYear()} Prishtina Voton. Të gjitha të drejtat e rezervuara.{" "}
          <Link to="/privatesia" className="underline underline-offset-4 hover:text-white">
            Privatësia
          </Link>
        </p>
      </div>
    </footer>
  );
}
