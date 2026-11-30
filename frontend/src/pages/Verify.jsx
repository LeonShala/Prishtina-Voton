import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Interface } from "ethers";
import { api } from "../lib/api";
import { ABI, CONTRACT_ADDRESS, getReadProvider, txUrl } from "../lib/contract";
import { formatDate, shortAddress } from "../lib/format";
import { Alert, Button, Card, PageHeader, inputClass } from "../components/ui";
import useTitle from "../lib/useTitle";

const iface = new Interface(ABI);

export default function Verify() {
  useTitle("Verifiko votën");
  const [params] = useSearchParams();
  const [hash, setHash] = useState(params.get("tx") || "");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const verify = async (value = hash) => {
    setError("");
    setResult(null);
    const h = value.trim();
    if (!/^0x[0-9a-fA-F]{64}$/.test(h)) {
      setError("Kodi i transaksionit duhet të fillojë me 0x dhe të ketë 66 karaktere.");
      return;
    }
    setLoading(true);
    try {
      const provider = getReadProvider();
      const receipt = await provider.getTransactionReceipt(h);
      if (!receipt) throw new Error("Ky transaksion nuk u gjet në blockchain.");

      const log = receipt.logs
        .filter((l) => l.address.toLowerCase() === CONTRACT_ADDRESS?.toLowerCase())
        .map((l) => {
          try {
            return iface.parseLog(l);
          } catch {
            return null;
          }
        })
        .find((p) => p?.name === "VoteCast");
      if (!log) throw new Error("Ky transaksion nuk është votë në kontratën e Prishtina Voton.");

      const ballotId = Number(log.args.ballotId);
      const [block, ballot, neighborhoods] = await Promise.all([
        provider.getBlock(receipt.blockNumber),
        api.ballot(ballotId).catch(() => null),
        api.neighborhoods().catch(() => []),
      ]);
      const code = Number(log.args.neighborhood);

      setResult({
        ballotId,
        ballotTitle: ballot?.title,
        voter: log.args.voter,
        neighborhood: neighborhoods.find((n) => n.code === code)?.name || `Kodi ${code}`,
        blockNumber: receipt.blockNumber,
        time: block ? new Date(block.timestamp * 1000) : null,
        hash: h,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (params.get("tx")) verify(params.get("tx"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <PageHeader title="Verifiko votën tënde">
        Fut kodin e transaksionit që more pas votimit. Sistemi e kërkon direkt në blockchain dhe të tregon që vota jote
        është numëruar.
      </PageHeader>

      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Card>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              verify();
            }}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <input
              className={`${inputClass} font-mono`}
              placeholder="0x…"
              value={hash}
              onChange={(e) => setHash(e.target.value)}
            />
            <Button type="submit" disabled={loading} className="shrink-0">
              {loading ? "Duke kërkuar…" : "Verifiko"}
            </Button>
          </form>

          {error && (
            <div className="mt-5">
              <Alert type="error">{error}</Alert>
            </div>
          )}

          {result && (
            <div className="mt-6 border border-emerald-200 bg-emerald-50 p-5">
              <p className="flex items-center gap-2 font-bold text-emerald-800">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="3">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
                Vota është e regjistruar në blockchain
              </p>
              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-emerald-700">Votimi</dt>
                  <dd className="font-medium">
                    <Link to={`/votimet/${result.ballotId}`} className="underline">
                      {result.ballotTitle || `#${result.ballotId}`}
                    </Link>
                  </dd>
                </div>
                <div>
                  <dt className="text-emerald-700">Lagjja</dt>
                  <dd className="font-medium">{result.neighborhood}</dd>
                </div>
                <div>
                  <dt className="text-emerald-700">Votuesi</dt>
                  <dd className="font-mono">{shortAddress(result.voter)}</dd>
                </div>
                <div>
                  <dt className="text-emerald-700">Blloku</dt>
                  <dd className="font-medium">
                    #{result.blockNumber}
                    {result.time && ` · ${formatDate(result.time)}`}
                  </dd>
                </div>
              </dl>
              {txUrl(result.hash) && (
                <a href={txUrl(result.hash)} target="_blank" rel="noreferrer" className="mt-4 inline-block text-sm font-semibold text-emerald-800 underline">
                  Shiko në Polygonscan
                </a>
              )}
              <p className="mt-4 text-xs text-emerald-700">
                Kjo faqe konfirmon që vota u numërua. Shënim: në blockchain publik, përgjigjet e votës mund të lexohen nga të dhënat e transaksionit.
              </p>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
