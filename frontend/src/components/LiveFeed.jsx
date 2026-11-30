import { useCallback, useEffect, useRef, useState } from "react";
import { contractReady, readContract, txUrl } from "../lib/contract";
import { timeAgo } from "../lib/time";

const REFRESH_MS = 5000;
const SHOW = 8;

// Votat e fundit, lexuar nga event-et VoteCast te kontrates
export default function LiveFeed({ ballotId, neighborhoods }) {
  const [votes, setVotes] = useState(null);
  const [, tick] = useState(0);
  const seen = useRef(new Set());
  const [fresh, setFresh] = useState(new Set());

  const nameOf = (code) => neighborhoods.find((n) => n.code === code)?.name || "një lagje";

  const load = useCallback(async () => {
    if (!contractReady) return;
    const contract = readContract();
    const events = await contract.queryFilter(contract.filters.VoteCast(ballotId), 0, "latest");
    const latest = events.slice(-SHOW).reverse();
    const rows = await Promise.all(
      latest.map(async (ev) => {
        const block = await ev.getBlock();
        return {
          hash: ev.transactionHash,
          neighborhood: Number(ev.args.neighborhood),
          time: new Date(block.timestamp * 1000),
        };
      })
    );

    // Votat qe s'i kemi pare me pare theksohen per pak sekonda
    const isFirstLoad = seen.current.size === 0;
    const newOnes = new Set(rows.filter((r) => !seen.current.has(r.hash)).map((r) => r.hash));
    rows.forEach((r) => seen.current.add(r.hash));
    if (!isFirstLoad && newOnes.size) {
      setFresh(newOnes);
      setTimeout(() => setFresh(new Set()), 3000);
    }
    setVotes({ rows, total: events.length });
  }, [ballotId]);

  useEffect(() => {
    load().catch(() => setVotes({ rows: [], total: 0 }));
    const t = setInterval(() => {
      load().catch(() => {});
      tick((n) => n + 1);
    }, REFRESH_MS);
    return () => clearInterval(t);
  }, [load]);

  return (
    <div>
      <div className="flex items-baseline justify-between border-b-2 border-ink pb-3">
        <h2 className="display-medium text-xl">Votat e fundit</h2>
        <span className="inline-flex items-center gap-2 text-sm text-ink/60">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping bg-emerald-500 opacity-60 motion-reduce:hidden" />
            <span className="relative inline-flex h-2.5 w-2.5 bg-emerald-600" />
          </span>
          drejtpërdrejt nga blockchain-i
        </span>
      </div>

      {!votes ? (
        <p className="py-6 text-ink/60">Duke lexuar…</p>
      ) : votes.rows.length === 0 ? (
        <p className="py-6 text-ink/60">Ende s'ka vota. E para do të shfaqet këtu sapo të konfirmohet.</p>
      ) : (
        <ul className="divide-y divide-rule">
          {votes.rows.map((v) => {
            const url = txUrl(v.hash);
            return (
              <li
                key={v.hash}
                className={`flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3 transition-colors duration-1000 ${
                  fresh.has(v.hash) ? "bg-accent-400/25" : ""
                }`}
              >
                <span>
                  Një banor nga <span className="font-bold">{nameOf(v.neighborhood)}</span> votoi
                </span>
                <span className="flex items-baseline gap-3 text-sm text-ink/60">
                  {timeAgo(v.time)}
                  {url ? (
                    <a href={url} target="_blank" rel="noreferrer" className="font-mono text-brand-700 underline">
                      {v.hash.slice(0, 8)}…
                    </a>
                  ) : (
                    <span className="font-mono">{v.hash.slice(0, 8)}…</span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {votes && votes.total > SHOW && (
        <p className="mt-2 text-sm text-ink/60">Po shfaqen {SHOW} votat e fundit nga {votes.total}.</p>
      )}
    </div>
  );
}
