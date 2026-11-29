// "Harta" e pjesemarrjes: nje pllake per cdo lagje, ngjyra sipas numrit te votuesve
export default function TurnoutMap({ neighborhoods, turnout }) {
  const max = Math.max(...Object.values(turnout), 0);
  const urban = neighborhoods.filter((n) => n.type === "urbane");
  const villages = neighborhoods.filter((n) => n.type === "fshat");

  const shade = (votes) => {
    if (!votes) return "bg-slate-100 text-slate-500";
    const r = votes / max;
    if (r > 0.75) return "bg-brand-700 text-white";
    if (r > 0.5) return "bg-brand-500 text-white";
    if (r > 0.25) return "bg-brand-200 text-brand-900";
    return "bg-brand-100 text-brand-900";
  };

  const Tile = ({ n }) => (
    <div className={`rounded-lg px-2.5 py-2 text-xs transition-colors duration-700 ${shade(turnout[n.code])}`} title={n.name}>
      <div className="truncate font-medium">{n.name}</div>
      <div className="mt-0.5 tabular-nums opacity-80">{turnout[n.code] || 0} votues</div>
    </div>
  );

  const ranking = neighborhoods
    .filter((n) => turnout[n.code])
    .sort((a, b) => turnout[b.code] - turnout[a.code])
    .slice(0, 5);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
      <div>
        <h4 className="mb-2 text-sm font-semibold text-slate-700">Lagjet urbane</h4>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
          {urban.map((n) => (
            <Tile key={n.code} n={n} />
          ))}
        </div>
        <h4 className="mb-2 mt-5 text-sm font-semibold text-slate-700">Fshatrat</h4>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
          {villages.map((n) => (
            <Tile key={n.code} n={n} />
          ))}
        </div>
      </div>
      <div>
        <h4 className="mb-2 text-sm font-semibold text-slate-700">Renditja e pjesëmarrjes</h4>
        {ranking.length === 0 ? (
          <p className="text-sm text-slate-500">Ende s'ka vota.</p>
        ) : (
          <ol className="space-y-2">
            {ranking.map((n, i) => (
              <li key={n.code} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
                <span>
                  <span className="mr-2 font-bold text-brand-700">{i + 1}.</span>
                  {n.name}
                </span>
                <span className="tabular-nums font-semibold">{turnout[n.code]}</span>
              </li>
            ))}
          </ol>
        )}
        <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
          <span>Më pak</span>
          <span className="h-3 w-5 rounded bg-brand-100" />
          <span className="h-3 w-5 rounded bg-brand-200" />
          <span className="h-3 w-5 rounded bg-brand-500" />
          <span className="h-3 w-5 rounded bg-brand-700" />
          <span>Më shumë</span>
        </div>
      </div>
    </div>
  );
}
