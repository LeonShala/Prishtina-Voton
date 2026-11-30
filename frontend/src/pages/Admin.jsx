import { useCallback, useEffect, useState } from "react";
import { useWallet } from "../context/WalletContext";
import { api } from "../lib/api";
import { contractError, txUrl, writeContract } from "../lib/contract";
import { formatDate, shortAddress } from "../lib/format";
import { Alert, Button, Card, Field, PageHeader, Spinner, TxLink, inputClass } from "../components/ui";
import ConnectButton from "../components/ConnectButton";
import useTitle from "../lib/useTitle";

// Vlerat e paracaktuara: 2 pyetje po/jo + 1 me opsione
const toLocalInput = (date) => {
  const d = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 16);
};

const defaultBallot = () => ({
  title: "Konsultimi qytetar për qendrën dhe parqet e Prishtinës",
  description:
    "Komuna e Prishtinës kërkon mendimin e banorëve për tri çështje që prekin jetën e përditshme në qytet.",
  imageUrl: "",
  start: toLocalInput(new Date()),
  end: toLocalInput(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)),
  questions: [
    { text: "A duhet qendra e Prishtinës të bëhet zonë pa makina në fundjavë?", type: "yesno", options: ["Po", "Jo"] },
    { text: "A duhet të zgjatet orari i autobusëve urbanë deri në mesnatë?", type: "yesno", options: ["Po", "Jo"] },
    {
      text: "Ku të ndërtohet parku i ri i qytetit?",
      type: "multiple",
      options: ["Dardani", "Mati 1", "Kodra e Diellit"],
    },
  ],
});

export default function Admin() {
  useTitle("Paneli i Komunës");
  const { account, isOfficial, officialAuth, loginOfficial } = useWallet();
  const [tab, setTab] = useState("residents");
  const [authError, setAuthError] = useState("");

  if (!account) {
    return (
      <Gate>
        <p className="text-ink/70">Lidh portofolin e zyrtarit të komunës.</p>
        <ConnectButton className="mt-4" />
      </Gate>
    );
  }
  if (!isOfficial) {
    return (
      <Gate>
        <Alert type="error">Kjo faqe është vetëm për zyrtarin e komunës. Adresa juaj nuk është adresa e zyrtarit.</Alert>
      </Gate>
    );
  }
  if (!officialAuth) {
    return (
      <Gate>
        <p className="text-ink/70">
          Nënshkruaj një mesazh me MetaMask që serveri ta dijë që je zyrtari. Nënshkrimi është falas dhe vlen 1 orë.
        </p>
        <Button
          className="mt-4"
          onClick={() => loginOfficial().catch((e) => setAuthError(e.code === "ACTION_REJECTED" ? "Nënshkrimi u anulua." : e.message))}
        >
          Hyr si zyrtar
        </Button>
        {authError && (
          <div className="mt-4">
            <Alert type="error">{authError}</Alert>
          </div>
        )}
      </Gate>
    );
  }

  return (
    <>
      <PageHeader title="Paneli i Komunës">
        Aprovo banorët dhe krijo votime të reja. Çdo veprim regjistrohet në blockchain.
      </PageHeader>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <AdminStats auth={officialAuth} refreshKey={tab} />
        <div className="mb-8 flex gap-7">
          {[
            ["residents", "Kërkesat e banorëve"],
            ["ballot", "Krijo votim"],
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`border-b-[3px] px-1 pb-1 text-[15px] font-bold ${tab === key ? "border-accent-400 text-ink" : "border-transparent text-ink/60"}`}
            >
              {label}
            </button>
          ))}
        </div>
        {tab === "residents" ? <Residents auth={officialAuth} /> : <CreateBallot auth={officialAuth} />}
      </div>
    </>
  );
}

// Permbledhja lart ne panel
function AdminStats({ auth, refreshKey }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    Promise.all([api.residents("pending", auth), api.residents("approved", auth), api.ballots()])
      .then(([pending, approved, ballots]) =>
        setStats({ pending: pending.length, approved: approved.length, ballots: ballots.length })
      )
      .catch(() => setStats(null));
  }, [auth, refreshKey]);

  if (!stats) return null;
  const items = [
    [stats.pending, stats.pending === 1 ? "kërkesë në pritje" : "kërkesa në pritje", stats.pending > 0],
    [stats.approved, stats.approved === 1 ? "banor i verifikuar" : "banorë të verifikuar", false],
    [stats.ballots, stats.ballots === 1 ? "votim i krijuar" : "votime të krijuara", false],
  ];
  return (
    <dl className="mb-10 grid border-2 border-ink bg-paper sm:grid-cols-3">
      {items.map(([value, label, highlight]) => (
        <div key={label} className="border-ink p-5 [&:not(:first-child)]:border-t-2 sm:[&:not(:first-child)]:border-l-2 sm:[&:not(:first-child)]:border-t-0">
          <dt className="sr-only">{label}</dt>
          <dd>
            <span className={`display text-4xl ${highlight ? "text-stamp" : "text-brand-700"}`}>{value}</span>
            <span className="ml-3 text-ink/75">{label}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Gate({ children }) {
  return (
    <>
      <PageHeader title="Paneli i Komunës" />
      <div className="mx-auto max-w-xl px-4 py-12 text-center">
        <Card>{children}</Card>
      </div>
    </>
  );
}

function Residents({ auth }) {
  const [status, setStatus] = useState("pending");
  const [list, setList] = useState(null);
  const [neighborhoods, setNeighborhoods] = useState([]);
  const [busy, setBusy] = useState(null);
  const [message, setMessage] = useState(null);

  const load = useCallback(() => {
    setList(null);
    api
      .residents(status, auth)
      .then(setList)
      .catch((e) => setMessage({ type: "error", text: e.message }));
  }, [status, auth]);

  useEffect(load, [load]);
  useEffect(() => {
    api.neighborhoods().then(setNeighborhoods).catch(() => {});
  }, []);

  const nameOf = (code) => neighborhoods.find((n) => n.code === code)?.name || code;

  const approve = async (r) => {
    setBusy(r._id);
    setMessage(null);
    try {
      // 1. Verifikimi ne blockchain
      const contract = await writeContract();
      const tx = await contract.verifyResident(r.walletAddress, r.neighborhoodCode);
      await tx.wait();
      // 2. Ruajtja e statusit ne MongoDB
      await api.updateResident(r._id, { status: "approved", verifyTxHash: tx.hash }, auth);
      setMessage({ type: "success", text: `${r.firstName} ${r.lastName} u verifikua në blockchain.`, hash: tx.hash });
      load();
    } catch (err) {
      setMessage({ type: "error", text: contractError(err) });
    } finally {
      setBusy(null);
    }
  };

  const reject = async (r) => {
    setBusy(r._id);
    try {
      await api.updateResident(r._id, { status: "rejected" }, auth);
      load();
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setBusy(null);
    }
  };

  return (
    <Card>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="display-medium text-xl">Kërkesat e banorëve</h2>
        <select className={`${inputClass} w-auto`} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="pending">Në pritje</option>
          <option value="approved">Të aprovuara</option>
          <option value="rejected">Të refuzuara</option>
        </select>
      </div>

      {message && (
        <div className="mb-4">
          <Alert type={message.type}>
            {message.text} {message.hash && <TxLink hash={message.hash} url={txUrl(message.hash)} />}
          </Alert>
        </div>
      )}

      {!list ? (
        <Spinner />
      ) : list.length === 0 ? (
        <p className="py-8 text-center text-sm text-ink/60">Nuk ka kërkesa në këtë kategori.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-rule text-xs uppercase text-ink/60">
              <tr>
                <th className="py-3 pr-4">Banori</th>
                <th className="py-3 pr-4">Nr. personal</th>
                <th className="py-3 pr-4">Lagjja</th>
                <th className="py-3 pr-4">Portofoli</th>
                <th className="py-3 pr-4">Data</th>
                {status === "pending" && <th className="py-3 text-right">Veprimi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {list.map((r) => (
                <tr key={r._id}>
                  <td className="py-3 pr-4">
                    <div className="font-medium text-ink">
                      {r.firstName} {r.lastName}
                    </div>
                    <div className="text-xs text-ink/60">{r.email}</div>
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs">{r.personalNumber}</td>
                  <td className="py-3 pr-4">{nameOf(r.neighborhoodCode)}</td>
                  <td className="py-3 pr-4 font-mono text-xs">{shortAddress(r.walletAddress)}</td>
                  <td className="py-3 pr-4 text-xs text-ink/60">{formatDate(r.createdAt)}</td>
                  {status === "pending" && (
                    <td className="py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="danger" disabled={busy === r._id} onClick={() => reject(r)}>
                          Refuzo
                        </Button>
                        <Button disabled={busy === r._id} onClick={() => approve(r)}>
                          {busy === r._id ? "Duke verifikuar…" : "Aprovo"}
                        </Button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

function CreateBallot({ auth }) {
  const [form, setForm] = useState(defaultBallot);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const setQuestion = (qi, patch) =>
    setForm({ ...form, questions: form.questions.map((q, i) => (i === qi ? { ...q, ...patch } : q)) });

  const setOption = (qi, oi, value) =>
    setQuestion(qi, { options: form.questions[qi].options.map((o, i) => (i === oi ? value : o)) });

  const addQuestion = () =>
    setForm({ ...form, questions: [...form.questions, { text: "", type: "yesno", options: ["Po", "Jo"] }] });

  const removeQuestion = (qi) => setForm({ ...form, questions: form.questions.filter((_, i) => i !== qi) });

  const submit = async (e) => {
    e.preventDefault();
    setMessage(null);

    const start = new Date(form.start);
    const end = new Date(form.end);
    if (end <= start) {
      setMessage({ type: "error", text: "Data e mbarimit duhet të jetë pas fillimit." });
      return;
    }
    const questions = form.questions.map((q) => ({ ...q, options: q.options.map((o) => o.trim()).filter(Boolean) }));
    if (questions.some((q) => !q.text.trim() || q.options.length < 2)) {
      setMessage({ type: "error", text: "Çdo pyetje duhet të ketë tekst dhe të paktën 2 opsione." });
      return;
    }

    setBusy(true);
    try {
      // 1. Krijimi ne blockchain (vetem struktura: sa opsione ka cdo pyetje dhe afati)
      const contract = await writeContract();
      const tx = await contract.createBallot(
        questions.map((q) => q.options.length),
        Math.floor(start.getTime() / 1000),
        Math.floor(end.getTime() / 1000)
      );
      const receipt = await tx.wait();
      const event = receipt.logs
        .map((l) => {
          try {
            return contract.interface.parseLog(l);
          } catch {
            return null;
          }
        })
        .find((p) => p?.name === "BallotCreated");
      const chainId = Number(event.args.ballotId);

      // 2. Ruajtja e tekstit ne MongoDB
      await api.createBallot(
        {
          chainId,
          title: form.title,
          description: form.description,
          imageUrl: form.imageUrl,
          questions,
          start,
          end,
          createTxHash: tx.hash,
        },
        auth
      );
      setMessage({ type: "success", text: `Votimi #${chainId} u krijua.`, hash: tx.hash, chainId });
      setForm(defaultBallot());
    } catch (err) {
      setMessage({ type: "error", text: contractError(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <h2 className="display-medium text-xl">Krijo votim të ri</h2>
      <p className="mt-1 text-sm text-ink/70">
        Pyetjet janë të parambushura: 2 pyetje po/jo dhe 1 pyetje me disa opsione.
      </p>

      <form onSubmit={submit} className="mt-6 space-y-5">
        <Field label="Titulli">
          <input required className={inputClass} value={form.title} onChange={set("title")} />
        </Field>
        <Field label="Përshkrimi">
          <textarea rows={3} className={inputClass} value={form.description} onChange={set("description")} />
        </Field>
        <Field label="Foto (URL, opsionale)">
          <input className={inputClass} value={form.imageUrl} onChange={set("imageUrl")} placeholder="https://…" />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Fillimi">
            <input required type="datetime-local" className={inputClass} value={form.start} onChange={set("start")} />
          </Field>
          <Field label="Mbarimi">
            <input required type="datetime-local" className={inputClass} value={form.end} onChange={set("end")} />
          </Field>
        </div>

        <div className="space-y-4">
          {form.questions.map((q, qi) => (
            <div key={qi} className="border border-rule bg-desk p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-ink">Pyetja {qi + 1}</span>
                <div className="flex items-center gap-2">
                  <select
                    className="border-2 border-rule bg-paper px-2 py-1 text-sm"
                    value={q.type}
                    onChange={(e) =>
                      setQuestion(qi, {
                        type: e.target.value,
                        options: e.target.value === "yesno" ? ["Po", "Jo"] : ["", "", ""],
                      })
                    }
                  >
                    <option value="yesno">Po / Jo</option>
                    <option value="multiple">Me opsione</option>
                  </select>
                  {form.questions.length > 1 && (
                    <button type="button" onClick={() => removeQuestion(qi)} className="text-xs text-red-600 hover:underline">
                      Hiqe
                    </button>
                  )}
                </div>
              </div>
              <input
                className={`${inputClass} mt-3`}
                placeholder="Teksti i pyetjes"
                value={q.text}
                onChange={(e) => setQuestion(qi, { text: e.target.value })}
              />
              {q.type === "multiple" && (
                <div className="mt-3 space-y-2">
                  {q.options.map((o, oi) => (
                    <input
                      key={oi}
                      className={inputClass}
                      placeholder={`Opsioni ${oi + 1}`}
                      value={o}
                      onChange={(e) => setOption(qi, oi, e.target.value)}
                    />
                  ))}
                  <button
                    type="button"
                    onClick={() => setQuestion(qi, { options: [...q.options, ""] })}
                    className="text-xs font-semibold text-brand-700 hover:underline"
                  >
                    + Shto opsion
                  </button>
                </div>
              )}
            </div>
          ))}
          <button type="button" onClick={addQuestion} className="text-sm font-semibold text-brand-700 hover:underline">
            + Shto pyetje
          </button>
        </div>

        {message && (
          <Alert type={message.type}>
            {message.text} {message.hash && <TxLink hash={message.hash} url={txUrl(message.hash)} />}
          </Alert>
        )}

        <Button type="submit" disabled={busy} className="w-full">
          {busy ? "Duke krijuar në blockchain…" : "Krijo votimin"}
        </Button>
      </form>
    </Card>
  );
}
