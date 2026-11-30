import { percent } from "../lib/format";

// Rezultatet e nje pyetjeje: shirita te drejte, fituesi me blu
export default function ResultBars({ options, counts }) {
  const total = counts.reduce((a, b) => a + b, 0);
  const max = Math.max(...counts, 0);

  return (
    <div className="space-y-3">
      {options.map((option, i) => {
        const count = counts[i] || 0;
        const p = percent(count, total);
        const leading = total > 0 && count === max;
        return (
          <div key={option}>
            <div className="mb-1 flex justify-between gap-4 text-[15px]">
              <span className={leading ? "font-bold" : ""}>{option}</span>
              <span className="tabular-nums text-ink/70">
                {p}% <span className="text-ink/50">({count})</span>
              </span>
            </div>
            <div className="h-4 bg-desk">
              <div className={`h-full transition-[width] duration-700 ${leading ? "bg-brand-700" : "bg-brand-200"}`} style={{ width: `${p}%` }} />
            </div>
          </div>
        );
      })}
      <p className="text-sm text-ink/60">{total} {total === 1 ? "votë" : "vota"} gjithsej</p>
    </div>
  );
}
