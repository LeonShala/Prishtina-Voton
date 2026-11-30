import { useEffect, useState } from "react";
import { splitDuration } from "../lib/time";
import { formatDate } from "../lib/format";

// Numerimi mbrapsht deri ne mbylljen (ose hapjen) e votimit
export default function Countdown({ start, end }) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const s = new Date(start).getTime();
  const e = new Date(end).getTime();

  if (now > e) {
    return <p className="text-[15px] text-ink/70">Votimi u mbyll më {formatDate(end)}.</p>;
  }

  const upcoming = now < s;
  const { days, hours, minutes, seconds } = splitDuration((upcoming ? s : e) - now);
  const parts = [
    [days, "ditë"],
    [hours, "orë"],
    [minutes, "min"],
    [seconds, "sek"],
  ];

  return (
    <div>
      <p className="text-[15px] font-bold">{upcoming ? "Hapet pas" : "Mbyllet pas"}</p>
      <div className="mt-2 flex gap-2" aria-live="off">
        {parts.map(([v, label]) => (
          <div key={label} className="min-w-16 border-2 border-ink bg-paper px-2 py-1.5 text-center">
            <div className="display text-2xl tabular-nums">{String(v).padStart(2, "0")}</div>
            <div className="text-xs text-ink/60">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
