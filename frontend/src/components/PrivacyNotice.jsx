import { useState } from "react";
import { Link } from "react-router-dom";

const KEY = "pv-privacy-ok";

function alreadySeen() {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

// Njoftim i shkurter, shfaqet vetem heren e pare
export default function PrivacyNotice() {
  const [open, setOpen] = useState(() => !alreadySeen());
  if (!open) return null;

  const close = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      /* pa localStorage thjesht mbyllet per kete vizite */
    }
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Si i ruajmë të dhënat"
      className="fixed inset-x-3 bottom-3 z-40 border-2 border-ink bg-paper p-5 shadow-[6px_6px_0_var(--color-ink)] sm:inset-x-auto sm:left-5 sm:max-w-md"
    >
      <p className="display-medium text-lg">Si i ruajmë të dhënat</p>
      <p className="mt-2 text-[15px] text-ink/80">
        Kjo faqe s'përdor cookies për gjurmim. Emri dhe numri yt personal ruhen vetëm te komuna. Në blockchain ruhen
        vetëm adresa e portofolit dhe vota.
      </p>
      <div className="mt-4 flex items-center gap-5">
        <button onClick={close} className="rounded-[3px] bg-brand-700 px-4 py-2 text-[15px] font-bold text-white hover:bg-brand-900">
          E kuptova
        </button>
        <Link to="/privatesia" onClick={close} className="text-[15px] font-bold underline underline-offset-4">
          Më shumë
        </Link>
      </div>
    </div>
  );
}
