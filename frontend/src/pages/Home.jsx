import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { contractReady, readContract } from "../lib/contract";
import { ballotStatus } from "../lib/format";
import { BallotSlip, Box } from "../components/Ballot";
import OpenBallot from "../components/OpenBallot";
import UnderTheHood from "../components/UnderTheHood";
import Faq from "../components/Faq";
import useTitle from "../lib/useTitle";
import { useWallet } from "../context/WalletContext";

// Pyetjet e shembullit: 2 po/jo + 1 me opsione
const SAMPLE = {
  title: "Komuna e Prishtinës",
  questions: [
    { text: "Qendra të jetë pa makina në fundjavë?", options: ["Po", "Jo"] },
    { text: "Autobusët urbanë të qarkullojnë deri në mesnatë?", options: ["Po", "Jo"] },
    { text: "Ku të ndërtohet parku i ri?", options: ["Dardani", "Mati 1", "Kodra e Diellit"] },
  ],
};

const steps = [
  {
    title: "Regjistrohu",
    text: "Lidh portofolin dhe plotëso emrin, numrin personal dhe lagjen. Këto ruhen te komuna, jo në blockchain.",
  },
  {
    title: "Komuna të verifikon",
    text: "Zyrtari e shqyrton kërkesën. Pas aprovimit, adresa jote shënohet në kontratë si banor i Prishtinës.",
  },
  {
    title: "Voto",
    text: "Shëno përgjigjet dhe konfirmoje në MetaMask. Vota numërohet nga kontrata dhe s'mund të ndryshohet më.",
  },
];

const rules = [
  ["Një banor, një votë", "Vota e dytë nga e njëjta adresë refuzohet nga vetë kontrata."],
  ["Vetëm banorët e verifikuar", "Pa aprovimin e komunës, kontrata nuk e pranon votën."],
  ["Askush s'i prek rezultatet", "Numërimi bëhet në blockchain. As komuna s'ka si t'i ndryshojë."],
  ["Çdo votë mund të kontrollohet", "Me kodin e transaksionit sheh që vota jote është numëruar."],
];

export default function Home() {
  useTitle(null);
  const { isOfficial } = useWallet();
  const [latest, setLatest] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    (async () => {
      const list = await api.ballots().catch(() => []);
      const open = list.find((b) => ballotStatus(b.start, b.end) === "open");
      setLatest(open || list[0] || null);

      if (!contractReady || list.length === 0) return setStats({ ballots: list.length, votes: 0 });
      try {
        const contract = readContract();
        let votes = 0;
        for (const b of list) {
          const [, , , totalVoters] = await contract.getBallot(b.chainId);
          votes += Number(totalVoters);
        }
        setStats({ ballots: list.length, votes });
      } catch {
        setStats({ ballots: list.length, votes: 0 });
      }
    })();
  }, []);

  const slip = latest
    ? { title: latest.title, number: String(latest.chainId + 1).padStart(2, "0"), questions: latest.questions }
    : { title: SAMPLE.title, number: "01", questions: SAMPLE.questions };

  return (
    <>
      {/* Hapja: titulli dhe fletevotimi */}
      <section className="border-b-2 border-ink bg-paper">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:py-24">
          <div>
            <h1 className="display text-6xl text-ink sm:text-7xl lg:text-[5.5rem]">
              Prishtina
              <br />
              voton.
            </h1>
            <p className="mt-7 max-w-lg text-xl leading-relaxed text-ink/80">
              Komuna pyet, banorët vendosin. Çdo votë numërohet nga një smart contract dhe mbetet ashtu siç u dha.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-6">
              <Link to="/votimet" className="rounded-[3px] bg-brand-700 px-6 py-3 text-[17px] font-bold text-white hover:bg-brand-900">
                Shiko votimet
              </Link>
              <Link
                to={isOfficial ? "/komuna" : "/regjistrohu"}
                className="text-[17px] font-bold text-ink underline decoration-accent-400 decoration-[3px] underline-offset-4 hover:decoration-ink"
              >
                {isOfficial ? "Hap Panelin e Komunës" : "Regjistrohu si banor"}
              </Link>
            </div>
            {stats && (
              <p className="mt-10 text-ink/70">
                Deri tani: {stats.ballots} {stats.ballots === 1 ? "votim" : "votime"} dhe {stats.votes}{" "}
                {stats.votes === 1 ? "votë e numëruar" : "vota të numëruara"} në 62 lagje e fshatra.
              </p>
            )}
          </div>

          <div className="lg:rotate-[1.5deg]">
            <BallotSlip {...slip} marks={[0, 1, 0]} stamped />
            <p className="mt-3 text-center text-sm text-ink/60">
              {latest ? "Votimi më i fundit i komunës" : "Kështu duket një fletëvotim"}
            </p>
          </div>
        </div>
      </section>

      {latest && contractReady && ballotStatus(latest.start, latest.end) === "open" && <OpenBallot ballot={latest} />}

      {/* Si funksionon: tre hapa me radhe */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <h2 className="display-medium text-3xl">Si funksionon</h2>
        <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-0">
          {steps.map((s, i) => (
            <li key={s.title} className="md:border-l-2 md:border-ink md:px-7 md:first:border-l-0 md:first:pl-0">
              <span className="display text-5xl text-brand-700">{i + 1}</span>
              <h3 className="mt-3 text-xl font-bold">{s.title}</h3>
              <p className="mt-2 text-ink/75">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Rregullat qe i zbaton kontrata */}
      <section className="bg-paper py-20">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 className="display-medium text-3xl">Rregullat i zbaton kodi, jo njerëzit</h2>
            <p className="mt-4 text-ink/75">
              Këto katër rregulla janë shkruar në smart contract. Kur dikush provon t'i shkelë, transaksioni refuzohet.
            </p>
          </div>
          <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {rules.map(([title, text]) => (
              <li key={title} className="flex gap-4">
                <Box marked size="h-7 w-7" />
                <div>
                  <h3 className="font-bold">{title}</h3>
                  <p className="mt-1 text-ink/75">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <UnderTheHood />
      <Faq />
    </>
  );
}
