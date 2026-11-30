// Cfare ndodh teknikisht kur banori klikon "Hidhe voten"
const stages = [
  {
    name: "Faqja",
    text: "Merr përgjigjet e tua dhe e përgatit votën.",
  },
  {
    name: "Portofoli",
    text: "Ti e konfirmon votën në MetaMask. Pa konfirmimin tënd, vota s'niset.",
  },
  {
    name: "Smart contract",
    text: "Kontrollon rregullat dhe e regjistron votën. Nëse një rregull s'plotësohet, e refuzon.",
  },
  {
    name: "Rezultatet",
    text: "Vota e re shfaqet menjëherë te rezultatet, për të gjithë.",
  },
];

export default function UnderTheHood() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <h2 className="display-medium text-3xl">Çfarë ndodh kur klikon "Hidhe votën"</h2>
      <p className="mt-3 max-w-2xl text-ink/75">
        Vota kalon nëpër katër hapa. Të dhënat personale mbeten te komuna; në blockchain shkojnë vetëm vota dhe
        adresa e portofolit.
      </p>

      <ol className="mt-10 grid gap-4 md:grid-cols-4 md:gap-0">
        {stages.map((s, i) => (
          <li key={s.name} className="relative flex md:block">
            <div className={`flex-1 border-2 border-ink p-5 ${i === 2 ? "bg-brand-700 text-white" : "bg-paper"}`}>
              <p className="display-medium text-lg">{s.name}</p>
              <p className={`mt-3 text-[15px] ${i === 2 ? "text-white/90" : "text-ink/80"}`}>{s.text}</p>
            </div>
            {i < stages.length - 1 && (
              <svg
                viewBox="0 0 24 24"
                className="absolute -bottom-4 left-1/2 z-10 h-6 w-6 -translate-x-1/2 rotate-90 text-ink md:-right-3 md:bottom-auto md:left-auto md:top-1/2 md:-translate-y-1/2 md:translate-x-0 md:rotate-0"
                aria-hidden="true"
              >
                <path d="M4 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="3" />
              </svg>
            )}
          </li>
        ))}
      </ol>

      <div className="mt-8 grid gap-4 text-[15px] sm:grid-cols-2">
        <p className="border-l-4 border-rule pl-4 text-ink/75">
          <span className="font-bold text-ink">Komuna</span> ruan emrat, numrat personalë dhe tekstin e pyetjeve, por
          s'mund ta ndryshojë asnjë votë.
        </p>
        <p className="border-l-4 border-rule pl-4 text-ink/75">
          <span className="font-bold text-ink">Paneli i komunës</span> aprovon banorët. Edhe aprovimi bëhet me
          transaksion në blockchain, kështu që mbetet i dokumentuar.
        </p>
      </div>
    </section>
  );
}
