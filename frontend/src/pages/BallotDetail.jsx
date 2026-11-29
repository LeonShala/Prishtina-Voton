import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useWallet } from "../context/WalletContext";
import { api } from "../lib/api";
import { contractError, contractReady, readContract, txUrl, writeContract } from "../lib/contract";
import { ballotStatus, formatDate } from "../lib/format";
import { Alert, Button, Card, Spinner, StatusBadge, TxLink } from "../components/ui";
import ResultBars from "../components/ResultBars";
import TurnoutMap from "../components/TurnoutMap";

const REFRESH_MS = 5000; // rezultatet rifreskohen live

export default function BallotDetail() {
  const { chainId } = useParams();
  const id = Number(chainId);
  const { account, resident, connect } = useWallet();

  const [ballot, setBallot] = useState(null);
  const [neighborhoods, setNeighborhoods] = useState([]);
  const [chain, setChain] = useState(null); // { totalVoters, results: [[..]], turnout: {code: n} }
  const [hasVoted, setHasVoted] = useState(false);
  const [answers, setAnswers] = useState({});
  const [sending, setSending] = useState(false);
  const [tx, setTx] = useState(null);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    api.ballot(id).then(setBallot).catch((e) => setLoadError(e.message));
    api.neighborhoods().then(setNeighborhoods).catch(() => {});
  }, [id]);

  // Leximi i rezultateve nga blockchain-i
  const loadChain = useCallback(async () => {
    if (!ballot || !contractReady) return;
    const contract = readContract();
    const [, , , totalVoters] = await contract.getBallot(id);
    const results = await Promise.all(
      ballot.questions.map((_, q) => contract.results(id, q).then((r) => Array.from(r, Number)))
    );
    const turnoutList = await Promise.all(
      neighborhoods.map((n) => contract.votersByNeighborhood(id, n.code).then((v) => [n.code, Number(v)]))
    );
    setChain({ totalVoters: Number(totalVoters), results, turnout: Object.fromEntries(turnoutList) });
    if (account) setHasVoted(await contract.hasVoted(id, account));
  }, [ballot, neighborhoods, id, account]);

  useEffect(() => {
    loadChain().catch(() => {});
    const timer = setInterval(() => loadChain().catch(() => {}), REFRESH_MS);
    return () => clearInterval(timer);
  }, [loadChain]);

  const submitVote = async () => {
    setError("");
    if (ballot.questions.some((_, q) => answers[q] === undefined)) {
      setError("Ju lutem përgjigjuni të gjitha pyetjeve.");
      return;
    }
    setSending(true);
    try {
      const contract = await writeContract();
      const list = ballot.questions.map((_, q) => answers[q]);
      const sent = await contract.vote(id, list);
      setTx({ hash: sent.hash, confirmed: false });
      await sent.wait();
      setTx({ hash: sent.hash, confirmed: true });
      await loadChain();
    } catch (err) {
      setError(contractError(err));
    } finally {
      setSending(false);
    }
  };

  if (loadError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <Alert type="error">{loadError}</Alert>
      </div>
    );
  }
  if (!ballot) return <div className="mx-auto max-w-6xl px-4 sm:px-6"><Spinner /></div>;

  const status = ballotStatus(ballot.start, ballot.end);

  // Cfare sheh votuesi ne panelin e votimit
  let votePanel;
  if (tx) {
    votePanel = (
      <Alert type={tx.confirmed ? "success" : "info"}>
        {tx.confirmed ? "Vota juaj u regjistrua në blockchain! " : "Vota po konfirmohet në blockchain… "}
        Transaksioni: <TxLink hash={tx.hash} url={txUrl(tx.hash)} />
        <div className="mt-2">
          Ruajeni këtë kod për ta verifikuar më vonë te{" "}
          <Link to={`/verifiko?tx=${tx.hash}`} className="font-semibold underline">
            Verifiko votën
          </Link>
          .
        </div>
      </Alert>
    );
  } else if (status !== "open") {
    votePanel = <Alert type="warning">{status === "closed" ? "Ky votim është mbyllur." : "Ky votim nuk ka filluar ende."}</Alert>;
  } else if (!account) {
    votePanel = (
      <div className="text-center">
        <p className="mb-3 text-sm text-slate-600">Lidh portofolin për të votuar.</p>
        <Button onClick={connect}>Lidh portofolin</Button>
      </div>
    );
  } else if (hasVoted) {
    votePanel = <Alert type="success">Keni votuar tashmë në këtë votim. Faleminderit!</Alert>;
  } else if (!resident || resident.status !== "approved") {
    votePanel = (
      <Alert type="warning">
        Vetëm banorët e verifikuar mund të votojnë.{" "}
        <Link to="/regjistrohu" className="font-semibold underline">
          Regjistrohu këtu
        </Link>
        .
      </Alert>
    );
  }

  return (
    <>
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <Link to="/votimet" className="text-sm font-medium text-brand-700 hover:underline">
            ← Të gjitha votimet
          </Link>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <StatusBadge status={status} />
            <span className="text-sm text-slate-500">
              {formatDate(ballot.start)} – {formatDate(ballot.end)}
            </span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-brand-900 sm:text-4xl">{ballot.title}</h1>
          {ballot.description && <p className="mt-3 max-w-3xl text-slate-600">{ballot.description}</p>}
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2">
        {/* Votimi */}
        <Card>
          <h2 className="text-xl font-bold text-brand-900">Vota juaj</h2>
          <div className="mt-5 space-y-6">
            {ballot.questions.map((q, qi) => (
              <fieldset key={qi} disabled={Boolean(votePanel)}>
                <legend className="font-semibold text-slate-800">
                  {qi + 1}. {q.text}
                </legend>
                <div className={`mt-3 grid gap-2 ${q.type === "yesno" ? "grid-cols-2" : ""}`}>
                  {q.options.map((opt, oi) => (
                    <label
                      key={opt}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm transition ${
                        answers[qi] === oi ? "border-brand-500 bg-brand-50 font-semibold text-brand-900" : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`q${qi}`}
                        className="accent-brand-700"
                        checked={answers[qi] === oi}
                        onChange={() => setAnswers({ ...answers, [qi]: oi })}
                      />
                      {opt}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>

          <div className="mt-6 space-y-3">
            {votePanel || (
              <>
                {error && <Alert type="error">{error}</Alert>}
                <Button onClick={submitVote} disabled={sending} className="w-full">
                  {sending ? "Duke dërguar votën…" : "Voto"}
                </Button>
                <p className="text-center text-xs text-slate-500">MetaMask do t'ju kërkojë ta konfirmoni transaksionin.</p>
              </>
            )}
          </div>
        </Card>

        {/* Rezultatet */}
        <Card>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-brand-900">Rezultatet live</h2>
            <span className="flex items-center gap-2 text-xs text-slate-500">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              nga blockchain-i
            </span>
          </div>
          {!chain ? (
            <Spinner label="Duke lexuar nga blockchain-i…" />
          ) : (
            <div className="mt-5 space-y-7">
              <p className="text-sm text-slate-600">
                <span className="text-2xl font-extrabold text-brand-900">{chain.totalVoters}</span> banorë kanë votuar
              </p>
              {ballot.questions.map((q, qi) => (
                <div key={qi}>
                  <h3 className="mb-3 text-sm font-semibold text-slate-800">
                    {qi + 1}. {q.text}
                  </h3>
                  <ResultBars options={q.options} counts={chain.results[qi] || []} />
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Pjesemarrja sipas lagjeve */}
        {chain && neighborhoods.length > 0 && (
          <Card className="lg:col-span-2">
            <h2 className="text-xl font-bold text-brand-900">Pjesëmarrja sipas lagjeve</h2>
            <p className="mb-5 mt-1 text-sm text-slate-600">Sa banorë nga secila lagje kanë votuar, i lexuar direkt nga kontrata.</p>
            <TurnoutMap neighborhoods={neighborhoods} turnout={chain.turnout} />
          </Card>
        )}
      </div>
    </>
  );
}
