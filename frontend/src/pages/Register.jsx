import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useWallet } from "../context/WalletContext";
import { api } from "../lib/api";
import { txUrl } from "../lib/contract";
import { Alert, Button, Card, Field, PageHeader, TxLink, inputClass } from "../components/ui";
import ConnectButton from "../components/ConnectButton";
import useTitle from "../lib/useTitle";

const STATUS_TEXT = {
  pending: { type: "warning", text: "Kërkesa juaj është në pritje. Zyrtari i komunës do ta shqyrtojë së shpejti." },
  approved: { type: "success", text: "Jeni banor i verifikuar. Mund të votoni në të gjitha votimet aktive." },
  rejected: { type: "error", text: "Kërkesa juaj u refuzua. Kontaktoni komunën për më shumë informacion." },
};

export default function Register() {
  useTitle("Regjistrohu");
  const { account, resident, refreshResident, isOfficial } = useWallet();
  const [neighborhoods, setNeighborhoods] = useState([]);
  const [form, setForm] = useState({ firstName: "", lastName: "", personalNumber: "", email: "", neighborhoodCode: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.neighborhoods().then(setNeighborhoods).catch((e) => setError(e.message));
  }, []);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!/^\d{10}$/.test(form.personalNumber)) {
      setError("Numri personal duhet të ketë 10 shifra.");
      return;
    }
    setLoading(true);
    try {
      await api.register({ ...form, neighborhoodCode: Number(form.neighborhoodCode), walletAddress: account });
      await refreshResident();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const neighborhoodName = (code) => neighborhoods.find((n) => n.code === code)?.name || code;

  return (
    <>
      <PageHeader title="Bëhu banor i verifikuar">
        Regjistrohesh një herë, komuna të verifikon, dhe pastaj voton në çdo votim të qytetit.
      </PageHeader>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_320px]">
        <Card>
          {isOfficial ? (
            <div className="py-6">
              <h2 className="display-medium text-xl">Je i kyçur si zyrtar i komunës</h2>
              <p className="mt-3 text-ink/75">
                Zyrtari aprovon banorët dhe krijon votimet, por nuk regjistrohet si banor. Për të regjistruar një
                qytetar, kalo në MetaMask te llogaria e tij.
              </p>
              <Link to="/komuna" className="mt-5 inline-block font-bold text-brand-700 underline underline-offset-4">
                Hap Panelin e Komunës
              </Link>
            </div>
          ) : !account ? (
            <div className="py-8 text-center">
              <h2 className="display-medium text-xl">Lidh portofolin për të filluar</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-ink/70">
                Adresa e portofolit MetaMask është identiteti yt në blockchain. Me të do të votosh.
              </p>
              <ConnectButton className="mt-5" />
            </div>
          ) : resident ? (
            <div className="space-y-4">
              <h2 className="display-medium text-xl">
                Mirë se erdhe, {resident.firstName} {resident.lastName}
              </h2>
              <Alert type={STATUS_TEXT[resident.status].type}>{STATUS_TEXT[resident.status].text}</Alert>
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-ink/60">Lagjja</dt>
                  <dd className="font-medium">{neighborhoodName(resident.neighborhoodCode)}</dd>
                </div>
                <div>
                  <dt className="text-ink/60">Portofoli</dt>
                  <dd className="break-all font-mono text-xs">{resident.walletAddress}</dd>
                </div>
                {resident.verifyTxHash && (
                  <div className="sm:col-span-2">
                    <dt className="text-ink/60">Verifikimi në blockchain</dt>
                    <dd>
                      <TxLink hash={resident.verifyTxHash} url={txUrl(resident.verifyTxHash)} />
                    </dd>
                  </div>
                )}
              </dl>
              {resident.status === "approved" && (
                <Link to="/votimet" className="inline-block font-bold text-brand-700 underline underline-offset-4">
                  Shko te votimet
                </Link>
              )}
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Emri">
                  <input required className={inputClass} value={form.firstName} onChange={update("firstName")} />
                </Field>
                <Field label="Mbiemri">
                  <input required className={inputClass} value={form.lastName} onChange={update("lastName")} />
                </Field>
              </div>
              <Field label="Numri personal" hint="10 shifra, si në letërnjoftim. Nuk ruhet në blockchain.">
                <input
                  required
                  inputMode="numeric"
                  maxLength={10}
                  className={inputClass}
                  value={form.personalNumber}
                  onChange={update("personalNumber")}
                />
              </Field>
              <Field label="Email">
                <input required type="email" className={inputClass} value={form.email} onChange={update("email")} />
              </Field>
              <Field label="Lagjja ose fshati">
                <select required className={inputClass} value={form.neighborhoodCode} onChange={update("neighborhoodCode")}>
                  <option value="">Zgjidh…</option>
                  <optgroup label="Lagjet urbane">
                    {neighborhoods
                      .filter((n) => n.type === "urbane")
                      .map((n) => (
                        <option key={n.code} value={n.code}>
                          {n.name}
                        </option>
                      ))}
                  </optgroup>
                  <optgroup label="Fshatrat">
                    {neighborhoods
                      .filter((n) => n.type === "fshat")
                      .map((n) => (
                        <option key={n.code} value={n.code}>
                          {n.name}
                        </option>
                      ))}
                  </optgroup>
                </select>
              </Field>
              <Field label="Portofoli">
                <input disabled className={`${inputClass} bg-desk font-mono text-xs`} value={account} />
              </Field>

              {error && <Alert type="error">{error}</Alert>}

              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Duke dërguar…" : "Dërgo kërkesën"}
              </Button>
            </form>
          )}
        </Card>

        <aside className="space-y-4 text-sm">
          <Card>
            <h3 className="font-bold">Ku ruhen të dhënat e mia?</h3>
            <ul className="mt-3 space-y-2 text-ink/70">
              <li>
                <span className="font-semibold text-ink">Në databazën e komunës:</span> emri, numri personal, email-i.
              </li>
              <li>
                <span className="font-semibold text-ink">Në blockchain:</span> vetëm adresa e portofolit dhe kodi i
                lagjes.
              </li>
            </ul>
          </Card>
          <Card>
            <h3 className="font-bold">Pas regjistrimit</h3>
            <p className="mt-2 text-ink/70">
              Zyrtari i komunës e shqyrton kërkesën. Pas aprovimit, adresa jote regjistrohet në kontratë dhe mund të
              votosh.
            </p>
          </Card>
        </aside>
      </div>
    </>
  );
}
