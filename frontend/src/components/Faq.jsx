const items = [
  [
    "Pse më duhet MetaMask?",
    "MetaMask është portofoli që e nënshkruan votën tënde. Adresa e tij është identiteti yt në blockchain, prandaj askush tjetër s'mund të votojë në emrin tënd.",
  ],
  [
    "Çfarë ndodh nëse provoj të votoj dy herë?",
    "Kontrata e mban mend çdo adresë që ka votuar. Vota e dytë refuzohet para se të regjistrohet, dhe faqja të tregon arsyen.",
  ],
  [
    "A mund t'i ndryshojë komuna rezultatet?",
    "Jo. Votat numërohen në smart contract, dhe kontrata s'ka asnjë funksion që i ndryshon apo i fshin ato. Edhe zyrtari mund vetëm të aprovojë banorë dhe të krijojë votime.",
  ],
  [
    "A është vota ime e fshehtë?",
    "Jo plotësisht. Blockchain-i është publik, kështu që dihet çfarë ka votuar secila adresë. Adresa s'e tregon emrin tënd, por komuna e di cilës adresë i përket cili banor. Detajet janë te faqja Privatësia.",
  ],
  [
    "Pse duhet të më aprovojë komuna?",
    "Që të votojnë vetëm banorët e Prishtinës, një herë secili. Zyrtari kontrollon të dhënat dhe vetëm pastaj e shënon adresën tënde në kontratë.",
  ],
  [
    "A kushton diçka votimi?",
    "Jo. Votimi është falas për banorët.",
  ],
];

export default function Faq() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-4 pt-20 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.8fr]">
        <h2 className="display-medium text-3xl">Pyetje që na bëhen shpesh</h2>
        <div className="border-t-2 border-ink">
          {items.map(([q, a]) => (
            <details key={q} className="group border-b border-rule">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-bold [&::-webkit-details-marker]:hidden">
                {q}
                <span className="display text-2xl text-brand-700 transition-transform group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="max-w-2xl pb-6 text-ink/80">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
