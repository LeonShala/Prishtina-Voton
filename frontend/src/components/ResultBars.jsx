import { percent } from "../lib/format";

// Shiritat e rezultateve per nje pyetje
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
            <div className="mb-1 flex justify-between text-sm">
              <span className={leading ? "font-semibold text-brand-900" : "text-slate-700"}>{option}</span>
              <span className="tabular-nums text-slate-500">
                {count} vota · {p}%
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-700 ${leading ? "bg-brand-600" : "bg-brand-200"}`}
                style={{ width: `${p}%` }}
              />
            </div>
          </div>
        );
      })}
      <p className="text-xs text-slate-500">Gjithsej {total} vota</p>
    </div>
  );
}
