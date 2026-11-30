import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { readContract } from "../lib/contract";
import Countdown from "./Countdown";
import ResultBars from "./ResultBars";

// Ballina: votimi qe eshte i hapur tani, me rezultatet e para
export default function OpenBallot({ ballot }) {
  const [chain, setChain] = useState(null);

  useEffect(() => {
    const load = async () => {
      const contract = readContract();
      const [, , , total] = await contract.getBallot(ballot.chainId);
      const results = await Promise.all(
        ballot.questions.map((_, q) => contract.results(ballot.chainId, q).then((r) => Array.from(r, Number)))
      );
      setChain({ total: Number(total), results });
    };
    load().catch(() => {});
    const t = setInterval(() => load().catch(() => {}), 5000);
    return () => clearInterval(t);
  }, [ballot]);

  return (
    <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
      <div className="grid gap-10 border-2 border-ink bg-paper p-6 sm:p-10 lg:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col">
          <p className="inline-flex items-center gap-2 font-bold text-emerald-800">
            <span className="h-2.5 w-2.5 bg-emerald-600" />
            Votim i hapur tani
          </p>
          <h2 className="display mt-3 text-3xl sm:text-4xl">{ballot.title}</h2>
          {ballot.description && <p className="mt-3 text-ink/75">{ballot.description}</p>}
          <div className="mt-6">
            <Countdown start={ballot.start} end={ballot.end} />
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-5 lg:mt-auto lg:pt-8">
            <Link
              to={`/votimet/${ballot.chainId}`}
              className="rounded-[3px] bg-brand-700 px-6 py-3 text-[17px] font-bold text-white hover:bg-brand-900"
            >
              Voto tani
            </Link>
            {chain && (
              <span className="text-ink/70">
                <span className="display text-2xl text-brand-700">{chain.total}</span>{" "}
                {chain.total === 1 ? "banor ka votuar" : "banorë kanë votuar"}
              </span>
            )}
          </div>
        </div>

        <div className="space-y-6 lg:border-l-2 lg:border-ink lg:pl-10">
          <p className="font-bold">Rezultatet deri tani</p>
          {ballot.questions.map((q, qi) => (
            <div key={qi}>
              <p className="mb-2 text-[15px] text-ink/80">
                {qi + 1}. {q.text}
              </p>
              <ResultBars options={q.options} counts={chain?.results[qi] || []} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
