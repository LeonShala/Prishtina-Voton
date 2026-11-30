import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useWallet } from "../context/WalletContext";
import { api } from "../lib/api";
import { contractError, contractReady, readContract, txUrl, writeContract } from "../lib/contract";
import { ballotStatus, formatDate } from "../lib/format";
import { Alert, Button, Spinner, StatusBadge, TxLink } from "../components/ui";
import ResultBars from "../components/ResultBars";
import { Box, Stamp } from "../components/Ballot";
import TurnoutMap from "../components/TurnoutMap";
import Countdown from "../components/Countdown";
import LiveFeed from "../components/LiveFeed";
import useTitle from "../lib/useTitle";

const REFRESH_MS = 5000; // rezultatet rifreskohen live

export default function BallotDetail() {
  const { chainId } = useParams();
  const id = Number(chainId);
  const { account, resident, connect, isOfficial } = useWallet();

  const [ballot, setBallot] = useState(null);
  const [neighborhoods, setNeighborhoods] = useState([]);
  const [chain, setChain] = useState(null); // { totalVoters, results: [[..]], turnout: {code: n} }
  const [hasVoted, setHasVoted] = useState(false);
  const [answers, setAnswers] = useState({});
  const [sending, setSending] = useState(false);
  const [tx, setTx] = useState(null);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  useTitle(ballot?.title);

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
        {tx.confirmed ? "Vota jote u numërua në blockchain. " : "Vota po konfirmohet në blockchain… "}
        Kodi i transaksionit: <TxLink hash={tx.hash} url={txUrl(tx.hash)} />
        <div className="mt-2">
          Ruaje këtë kod. Me të mund ta{" "}
          <Link to={`/verifiko?tx=${tx.hash}`} className="font-bold underline">
            verifikosh votën
          </Link>{" "}
          kurdo.
        </div>
      </Alert>
    );
  } else if (status !== "open") {
    votePanel = <Alert type="warning">{status === "closed" ? "Ky votim është mbyllur." : "Ky votim s'ka filluar ende."}</Alert>;
  } else if (!account) {
    votePanel = (
      <div className="flex flex-wrap items-center gap-4">
        <Button onClick={connect}>Lidh portofolin</Button>
        <span className="text-ink/70">për të votuar</span>
      </div>
    );
  } else if (isOfficial) {
    votePanel = (
      <Alert type="info">
        Je i kyçur si zyrtar. Zyrtari i menaxhon votimet, por s'voton. Për të votuar, kalo te llogaria e një banori.
      </Alert>
    );
  } else if (hasVoted) {
    votePanel = <Alert type="success">Ke votuar tashmë në këtë votim.</Alert>;
  } else if (!resident || resident.status !== "approved") {
    votePanel = (
      <Alert type="warning">
        Votojnë vetëm banorët e verifikuar.{" "}
        <Link to="/regjistrohu" className="font-bold underline">
          Regjistrohu këtu
        </Link>
        .
      </Alert>
    );
  }

  const done = Boolean(tx?.confirmed) || hasVoted;

  return (
    <>
      <div className="border-b-2 border-ink bg-paper">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6">
          <Link to="/votimet" className="text-[15px] font-bold text-brand-700 underline underline-offset-4">
            Kthehu te votimet
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="display text-2xl text-brand-700">{String(id + 1).padStart(2, "0")}</span>
            <StatusBadge status={status} />
            <span className="text-[15px] text-ink/65">
              {formatDate(ballot.start)} deri më {formatDate(ballot.end)}
            </span>
          </div>
          <div className="mt-3 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <h1 className="display max-w-4xl text-4xl sm:text-5xl">{ballot.title}</h1>
              {ballot.description && <p className="mt-4 max-w-2xl text-lg text-ink/75">{ballot.description}</p>}
            </div>
            <Countdown start={ballot.start} end={ballot.end} />
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2">
        {/* Fletevotimi */}
        <section className="perforated relative self-start bg-paper py-8 pl-10 pr-8 shadow-[0_1px_0_var(--color-rule),0_18px_40px_-24px_rgba(18,38,90,.45)]">
          <h2 className="display-medium border-b-2 border-ink pb-3 text-xl">Fletëvotimi yt</h2>
          <div className="mt-6 space-y-7">
            {ballot.questions.map((q, qi) => (
              <fieldset key={qi} disabled={Boolean(votePanel)}>
                <legend className="text-lg font-bold leading-snug">
                  {qi + 1}. {q.text}
                </legend>
                <div className="mt-3 flex flex-wrap gap-x-7 gap-y-3">
                  {q.options.map((opt, oi) => (
                    <label key={opt} className="inline-flex cursor-pointer items-center gap-3 text-[17px] has-[:disabled]:cursor-default">
                      <input
                        type="radio"
                        name={`q${qi}`}
                        className="peer sr-only"
                        checked={answers[qi] === oi}
                        onChange={() => setAnswers({ ...answers, [qi]: oi })}
                      />
                      <span className="peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-400">
                        <Box marked={answers[qi] === oi} />
                      </span>
                      {opt}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>

          <div className="mt-8 space-y-3 border-t border-rule pt-6">
            {votePanel || (
              <>
                {error && <Alert type="error">{error}</Alert>}
                <Button onClick={submitVote} disabled={sending} className="w-full py-3 text-[17px]">
                  {sending ? "Duke e dërguar votën…" : "Hidhe votën"}
                </Button>
                <p className="text-center text-sm text-ink/60">MetaMask do të të kërkojë ta konfirmosh.</p>
              </>
            )}
          </div>

          {done && <Stamp className="absolute bottom-28 right-8" />}
        </section>

        {/* Rezultatet */}
        <section>
          <div className="flex items-baseline justify-between border-b-2 border-ink pb-3">
            <h2 className="display-medium text-xl">Rezultatet</h2>
            <span className="text-sm text-ink/60">rifreskohen çdo 5 sekonda</span>
          </div>
          {!chain ? (
            <Spinner label="Duke lexuar nga blockchain-i…" />
          ) : (
            <div className="mt-6 space-y-8">
              <p className="text-lg">
                <span className="display text-4xl text-brand-700">{chain.totalVoters}</span>{" "}
                {chain.totalVoters === 1 ? "banor ka votuar" : "banorë kanë votuar"}
              </p>
              {ballot.questions.map((q, qi) => (
                <div key={qi}>
                  <h3 className="mb-3 font-bold">
                    {qi + 1}. {q.text}
                  </h3>
                  <ResultBars options={q.options} counts={chain.results[qi] || []} />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Votat e fundit, live */}
        <section className="lg:col-span-2">
          <LiveFeed ballotId={id} neighborhoods={neighborhoods} />
        </section>

        {/* Pjesemarrja sipas lagjeve */}
        {chain && neighborhoods.length > 0 && (
          <section className="border-t-2 border-ink pt-8 lg:col-span-2">
            <h2 className="display-medium text-xl">Pjesëmarrja lagje për lagje</h2>
            <p className="mb-6 mt-2 text-ink/70">Sa banorë nga secila lagje kanë votuar, lexuar direkt nga kontrata.</p>
            <TurnoutMap neighborhoods={neighborhoods} turnout={chain.turnout} />
          </section>
        )}
      </div>
    </>
  );
}
