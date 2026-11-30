import { useState } from "react";
import { NavLink } from "react-router-dom";
import Logo from "./Logo";
import ConnectButton from "./ConnectButton";
import { useWallet } from "../context/WalletContext";

const linkClass = ({ isActive }) =>
  `border-b-[3px] py-1 text-[15px] font-bold transition-colors ${
    isActive ? "border-accent-400 text-ink" : "border-transparent text-ink/65 hover:text-ink"
  }`;

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { isOfficial, error } = useWallet();

  // Zyrtari menaxhon votimet; qytetari regjistrohet dhe voton
  const links = isOfficial
    ? [
        { to: "/komuna", label: "Paneli i Komunës" },
        { to: "/votimet", label: "Votimet" },
        { to: "/verifiko", label: "Verifiko votën" },
      ]
    : [
        { to: "/votimet", label: "Votimet" },
        { to: "/regjistrohu", label: "Regjistrohu" },
        { to: "/verifiko", label: "Verifiko votën" },
      ];

  return (
    <header className="sticky top-0 z-30 border-b border-rule bg-paper">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:block">
          <ConnectButton />
        </div>

        <button className="p-2 md:hidden" onClick={() => setOpen(!open)} aria-label="Menyja" aria-expanded={open}>
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.5">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <div className="border-t border-rule bg-paper px-4 py-4 md:hidden">
          <nav className="flex flex-col items-start gap-3">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={linkClass} onClick={() => setOpen(false)}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <ConnectButton className="mt-4" />
        </div>
      )}

      {error && <div className="border-t-2 border-red-700 bg-paper px-4 py-2 text-center text-[15px] text-red-800">{error}</div>}
    </header>
  );
}
