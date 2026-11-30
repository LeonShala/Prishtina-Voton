// Elementet e fletevotimit: kutia katrore, X e vizatuar me dore, vula "VOTUAR"

export function HandX({ className = "" }) {
  return (
    <svg viewBox="0 0 32 32" className={`draw-x ${className}`} fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" aria-hidden="true">
      <path d="M6 7c5 5 12 12 20 19" />
      <path d="M26 6c-6 6-13 13-20 20" />
    </svg>
  );
}

export function Box({ marked, size = "h-8 w-8" }) {
  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center border-2 border-ink bg-paper ${size}`}>
      {marked && <HandX className="absolute -inset-1.5 h-[calc(100%+12px)] w-[calc(100%+12px)] text-brand-700" />}
    </span>
  );
}

export function Stamp({ label = "VOTUAR", sub = "Komuna e Prishtinës", className = "" }) {
  return (
    <div
      className={`stamp-in pointer-events-none inline-flex -rotate-[14deg] flex-col items-center border-[3px] border-stamp px-4 py-1.5 text-stamp opacity-90 ${className}`}
      style={{ borderRadius: "6px 9px 5px 8px" }}
      aria-hidden="true"
    >
      <span className="display text-2xl tracking-wide">{label}</span>
      <span className="text-[11px] font-bold">{sub}</span>
    </div>
  );
}

// Fletevotim i vogel per ballinen: tregon si duket votimi
export function BallotSlip({ title, number, questions, marks = [], stamped = false }) {
  return (
    <div className={`perforated relative bg-paper pl-9 pr-7 pt-7 ${stamped ? "pb-24" : "pb-7"} shadow-[0_1px_0_var(--color-rule),0_18px_40px_-24px_rgba(18,38,90,.45)]`}>
      <div className="flex items-baseline justify-between gap-4 border-b-2 border-ink pb-3">
        <div>
          <p className="display-medium text-lg text-ink">Fletëvotim konsultativ</p>
          <p className="text-sm text-ink/70">{title}</p>
        </div>
        <span className="display text-3xl text-brand-700">{number}</span>
      </div>

      <ol className="mt-5 space-y-5">
        {questions.map((q, qi) => (
          <li key={qi}>
            <p className="font-bold leading-snug">
              {qi + 1}. {q.text}
            </p>
            <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
              {q.options.map((o, oi) => (
                <span key={o} className="inline-flex items-center gap-2.5 text-[15px]">
                  <Box marked={marks[qi] === oi} size="h-6 w-6" />
                  {o}
                </span>
              ))}
            </div>
          </li>
        ))}
      </ol>

      {stamped && <Stamp className="absolute bottom-6 right-8" />}
    </div>
  );
}
