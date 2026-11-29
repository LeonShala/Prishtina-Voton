import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { ballotStatus, formatDate } from "../lib/format";
import { Alert, PageHeader, Spinner, StatusBadge } from "../components/ui";

const FILTERS = [
  { key: "all", label: "Të gjitha" },
  { key: "open", label: "Aktive" },
  { key: "upcoming", label: "Së shpejti" },
  { key: "closed", label: "Të mbyllura" },
];

export default function Ballots() {
  const [ballots, setBallots] = useState(null);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");

  useEffect(() => {
    api.ballots().then(setBallots).catch((e) => setError(e.message));
  }, []);

  const list = (ballots || []).filter((b) => filter === "all" || ballotStatus(b.start, b.end) === filter);

  return (
    <>
      <PageHeader eyebrow="Votimet" title="Votimet e Komunës së Prishtinës">
        Votime konsultative për vendimet që prekin qytetin. Çdo votë ruhet në blockchain.
      </PageHeader>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium ${
                filter === f.key ? "bg-brand-700 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {error && <Alert type="error">{error}</Alert>}
        {!ballots && !error && <Spinner />}
        {ballots && list.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-slate-500">
            Nuk ka votime në këtë kategori.
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          {list.map((b) => (
            <Link
              key={b.chainId}
              to={`/votimet/${b.chainId}`}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              {b.imageUrl ? (
                <img src={b.imageUrl} alt="" className="h-44 w-full object-cover" />
              ) : (
                <div className="flex h-44 items-center justify-center bg-gradient-to-br from-brand-700 to-brand-900 text-5xl font-extrabold text-white/20">
                  #{b.chainId}
                </div>
              )}
              <div className="p-6">
                <div className="flex items-center justify-between gap-3">
                  <StatusBadge status={ballotStatus(b.start, b.end)} />
                  <span className="text-xs text-slate-500">{b.questions.length} pyetje</span>
                </div>
                <h3 className="mt-3 text-lg font-bold text-brand-900 group-hover:text-brand-700">{b.title}</h3>
                {b.description && <p className="mt-1 line-clamp-2 text-sm text-slate-600">{b.description}</p>}
                <p className="mt-4 text-xs text-slate-500">
                  {formatDate(b.start)} – {formatDate(b.end)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
