import { useState } from "react";
import { NavLink } from "react-router-dom";
import Logo from "./Logo";
import ConnectButton from "./ConnectButton";
import { useWallet } from "../context/WalletContext";

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? "bg-brand-50 text-brand-800" : "text-slate-600 hover:text-brand-800"
  }`;

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { isOfficial, error } = useWallet();

  const links = [
    { to: "/", label: "Ballina", end: true },
    { to: "/votimet", label: "Votimet" },
    { to: "/regjistrohu", label: "Regjistrohu" },
    { to: "/verifiko", label: "Verifiko votën" },
    ...(isOfficial ? [{ to: "/komuna", label: "Paneli i Komunës" }] : []),
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:block">
          <ConnectButton />
        </div>

        <button className="rounded-lg p-2 text-slate-600 md:hidden" onClick={() => setOpen(!open)} aria-label="Menyja">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkClass} onClick={() => setOpen(false)}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <ConnectButton className="mt-3 w-full justify-center" />
        </div>
      )}

      {error && <div className="bg-red-50 px-4 py-2 text-center text-sm text-red-700">{error}</div>}
    </header>
  );
}
