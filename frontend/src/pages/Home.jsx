import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { contractReady, network, readContract } from "../lib/contract";
import { ballotStatus } from "../lib/format";

const steps = [
  {
    n: "1",
    title: "Regjistrohu",
    text: "Lidh portofolin MetaMask dhe plotëso të dhënat. Ato ruhen në databazën e komunës, jo në blockchain.",
  },
  {
    n: "2",
    title: "Komuna të verifikon",
    text: "Zyrtari e aprovon kërkesën dhe adresa jote regjistrohet në blockchain si banor i Prishtinës.",
  },
  {
    n: "3",
    title: "Voto dhe verifiko",
    text: "Voto për çështjet e qytetit. Vota ruhet në Polygon: askush s'mund ta ndryshojë apo fshijë.",
  },
];

const guarantees = [
  { title: "Një banor, një votë", text: "Kontrata e refuzon automatikisht votën e dytë nga e njëjta adresë." },
  { title: "Vetëm banorët e verifikuar", text: "Pa aprovimin e komunës, kontrata nuk e pranon votën." },
  { title: "Rezultate të pandryshueshme", text: "Numërimi bëhet në blockchain. As komuna s'mund t'i ndryshojë." },
  { title: "Transparencë e plotë", text: "Çdo votë ka një transaksion publik që mund ta verifikojë kushdo." },
];

export default function Home() {
  const [stats, setStats] = useState({ ballots: 0, open: 0, votes: 0 });

  useEffect(() => {
    if (!contractReady) return;
    (async () => {
      try {
        const contract = readContract();
        const list = await api.ballots().catch(() => []);
        let votes = 0;
        for (const b of list) {
          const [, , , totalVoters] = await contract.getBallot(b.chainId);
          votes += Number(totalVoters);
        }
        setStats({
          ballots: list.length,
          open: list.filter((b) => ballotStatus(b.start, b.end) === "open").length,
          votes,
        });
      } catch {
        /* statistikat jane opsionale */
      }
    })();
  }, []);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-brand-900 text-white">
        <div className="absolute inset-0 opacity-20 [background:radial-gradient(circle_at_20%_20%,#3b6ef5_0,transparent_40%),radial-gradient(circle_at_80%_60%,#f59e0b_0,transparent_35%)]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:py-28">
          <div>
            <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-accent-400">
              VOTIM KOMUNAL NË BLOCKCHAIN
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Zëri yt për Prishtinën, <span className="text-accent-400">i ruajtur përgjithmonë.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-brand-100">
              Banorët e verifikuar votojnë për vendimet e komunës. Votat numërohen nga një smart contract në rrjetin{" "}
              {network.name}, dhe askush s'mund t'i manipulojë.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/votimet" className="rounded-lg bg-accent-400 px-5 py-3 font-semibold text-brand-900 hover:bg-accent-500">
                Shiko votimet
              </Link>
              <Link to="/regjistrohu" className="rounded-lg border border-white/30 px-5 py-3 font-semibold text-white hover:bg-white/10">
                Regjistrohu si banor
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "Votime", value: stats.ballots },
              { label: "Aktive tani", value: stats.open },
              { label: "Vota gjithsej", value: stats.votes },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border border-white/10 bg-white/5 p-5 text-center backdrop-blur">
                <div className="text-3xl font-extrabold tabular-nums text-white">{s.value}</div>
                <div className="mt-1 text-xs text-brand-200">{s.label}</div>
              </div>
            ))}
            <div className="col-span-3 rounded-2xl border border-white/10 bg-white/5 p-5 text-sm text-brand-100">
              <span className="font-semibold text-white">62 lagje dhe fshatra</span> të Komunës së Prishtinës, nga Qendra
              dhe Dardania deri te Hajvalia dhe Mramori.
            </div>
          </div>
        </div>
      </section>

      {/* Si funksionon */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <h2 className="text-center text-3xl font-extrabold tracking-tight text-brand-900">Si funksionon</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">Tre hapa, nga regjistrimi deri te vota e verifikuar.</p>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-700 font-bold text-white">{s.n}</span>
              <h3 className="mt-4 text-lg font-bold text-brand-900">{s.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Garancite */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-3xl font-extrabold tracking-tight text-brand-900">Çfarë garanton blockchain-i</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {guarantees.map((g) => (
              <div key={g.title} className="border-l-4 border-accent-400 pl-4">
                <h3 className="font-bold text-brand-900">{g.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{g.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

    </>
  );
}
