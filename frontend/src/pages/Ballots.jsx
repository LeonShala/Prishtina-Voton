import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { contractReady, readContract } from "../lib/contract";
import { shortRemaining } from "../lib/time";
import { ballotStatus, formatDate } from "../lib/format";
import { Alert, PageHeader, Spinner, StatusBadge } from "../components/ui";
import useTitle from "../lib/useTitle";

const FILTERS = [
  { key: "all", label: "Të gjitha" },
  { key: "open", label: "Të hapura" },
  { key: "upcoming", label: "Së shpejti" },
  { key: "closed", label: "Të mbyllura" },
];

export default function Ballots() {
  useTitle("Votimet");
  const [ballots, setBallots] = useState(null);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");

  const [voters, setVoters] = useState({});

  useEffect(() => {
    api
      .ballots()
      .then(async (list) => {
        setBallots(list);
        if (!contractReady) return;
        const contract = readContract();
        const entries = await Promise.all(
          list.map((b) =>
            contract
              .getBallot(b.chainId)
              .then((r) => [b.chainId, Number(r[3])])
              .catch(() => [b.chainId, null])
          )
        );
        setVoters(Object.fromEntries(entries));
      })
      .catch((e) => setError(e.message));
  }, []);

  const timing = (b) => {
    const status = ballotStatus(b.start, b.end);
    if (status === "open") return `mbyllet pas ${shortRemaining(b.end)}`;
    if (status === "upcoming") return `hapet më ${formatDate(b.start)}`;
    return `u mbyll më ${formatDate(b.end)}`;
  };

  const list = (ballots || []).filter((b) => filter === "all" || ballotStatus(b.start, b.end) === filter);

  return (
    <>
      <PageHeader title="Votimet e komunës">
        Pyetjet që Komuna e Prishtinës ua ka shtruar banorëve. Hape një votim për të votuar ose për të parë rezultatet.
      </PageHeader>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-8 flex flex-wrap gap-6" role="tablist">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              role="tab"
              aria-selected={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={`border-b-[3px] pb-1 text-[15px] font-bold ${
                filter === f.key ? "border-accent-400 text-ink" : "border-transparent text-ink/60 hover:text-ink"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {error && <Alert type="error">{error}</Alert>}
        {!ballots && !error && <Spinner />}
        {ballots && list.length === 0 && (
          <p className="border-2 border-dashed border-rule bg-paper p-10 text-center text-ink/70">
            {ballots.length === 0
              ? "Komuna s'ka hapur ende asnjë votim. Kur të hapet i pari, do ta gjesh këtu."
              : "S'ka votime në këtë kategori."}
          </p>
        )}

        {list.length > 0 && (
        <ul className="divide-y-2 divide-ink border-y-2 border-ink bg-paper">
          {list.map((b) => (
            <li key={b.chainId}>
              <Link to={`/votimet/${b.chainId}`} className="group grid gap-4 p-6 hover:bg-desk sm:grid-cols-[5rem_1fr_auto] sm:items-center">
                <span className="display text-4xl text-brand-700">{String(b.chainId + 1).padStart(2, "0")}</span>
                <div>
                  <h2 className="text-xl font-bold group-hover:underline">{b.title}</h2>
                  <p className="mt-1 text-[15px] text-ink/65">
                    {b.questions.length} pyetje, {timing(b)}
                    {voters[b.chainId] != null && (
                      <>
                        , <span className="font-bold text-ink">{voters[b.chainId]}</span>{" "}
                        votues
                      </>
                    )}
                  </p>
                </div>
                <StatusBadge status={ballotStatus(b.start, b.end)} />
              </Link>
            </li>
          ))}
        </ul>
        )}
      </div>
    </>
  );
}
