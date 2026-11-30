import { Link } from "react-router-dom";

// Kutia e votimit me fletevotimin qe hyn brenda
export default function Logo({ light = false }) {
  const ink = light ? "#ffffff" : "#1a2033";
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="Prishtina Voton, ballina">
      <svg viewBox="0 0 36 36" className="h-9 w-9" aria-hidden="true">
        <rect x="9" y="2" width="18" height="15" fill="#ffffff" stroke={ink} strokeWidth="2.5" />
        <path d="M13 9l3 3 6-6" fill="none" stroke="#1f3f94" strokeWidth="2.5" strokeLinecap="square" />
        <rect x="3" y="15" width="30" height="19" fill="#f5c518" stroke={ink} strokeWidth="2.5" />
        <rect x="8" y="14" width="20" height="3" fill={ink} />
      </svg>
      <span className={`display text-[19px] lowercase ${light ? "text-white" : "text-ink"}`}>prishtina voton</span>
    </Link>
  );
}
