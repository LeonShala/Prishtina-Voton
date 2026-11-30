// Pjesemarrja sipas lagjeve: nje katror per cdo lagje, sa me e erret aq me shume votues
export default function TurnoutMap({ neighborhoods, turnout }) {
  const max = Math.max(...Object.values(turnout), 0);
  const urban = neighborhoods.filter((n) => n.type === "urbane");
  const villages = neighborhoods.filter((n) => n.type === "fshat");

  const shade = (votes) => {
    if (!votes) return "bg-paper text-ink/55 border-rule";
    const r = votes / max;
    if (r > 0.75) return "bg-brand-700 text-white border-brand-700";
    if (r > 0.5) return "bg-brand-500 text-white border-brand-500";
    if (r > 0.25) return "bg-brand-200 text-ink border-brand-200";
    return "bg-brand-100 text-ink border-brand-100";
  };

  const Tile = ({ n }) => (
    <div className={`border px-2.5 py-2 text-sm transition-colors duration-700 ${shade(turnout[n.code])}`} title={n.name}>
      <div className="truncate font-bold">{n.name}</div>
      <div className="tabular-nums opacity-80">{turnout[n.code] || 0}</div>
    </div>
  );

  const ranking = neighborhoods
    .filter((n) => turnout[n.code])
    .sort((a, b) => turnout[b.code] - turnout[a.code])
    .slice(0, 5);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_260px]">
      <div>
        <h3 className="mb-2 font-bold">Lagjet</h3>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-4">
          {urban.map((n) => (
            <Tile key={n.code} n={n} />
          ))}
        </div>
        <h3 className="mb-2 mt-6 font-bold">Fshatrat</h3>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-4">
          {villages.map((n) => (
            <Tile key={n.code} n={n} />
          ))}
        </div>
      </div>
      <div>
        <h3 className="mb-3 font-bold">Kush po voton më shumë</h3>
        {ranking.length === 0 ? (
          <p className="text-ink/60">Ende s'ka votuar askush.</p>
        ) : (
          <ol className="divide-y divide-rule border-y border-rule">
            {ranking.map((n, i) => (
              <li key={n.code} className="flex items-center justify-between py-2">
                <span>
                  <span className="display mr-3 text-brand-700">{i + 1}</span>
                  {n.name}
                </span>
                <span className="font-bold tabular-nums">{turnout[n.code]}</span>
              </li>
            ))}
          </ol>
        )}
        <div className="mt-5 flex items-center gap-1.5 text-sm text-ink/60">
          <span>pak</span>
          <span className="h-3 w-5 bg-brand-100" />
          <span className="h-3 w-5 bg-brand-200" />
          <span className="h-3 w-5 bg-brand-500" />
          <span className="h-3 w-5 bg-brand-700" />
          <span>shumë votues</span>
        </div>
      </div>
    </div>
  );
}
