import { PageHeader } from "../components/ui";
import useTitle from "../lib/useTitle";

const rows = [
  ["Emri dhe mbiemri", "Te komuna", "Vetëm zyrtari i komunës"],
  ["Numri personal", "Te komuna", "Vetëm zyrtari i komunës"],
  ["Email-i", "Te komuna", "Vetëm zyrtari i komunës"],
  ["Adresa e portofolit", "Blockchain dhe te komuna", "Kushdo (publike)"],
  ["Kodi i lagjes", "Blockchain dhe te komuna", "Kushdo (publik)"],
  ["Vota", "Blockchain", "Kushdo (publike)"],
];

export default function Privacy() {
  useTitle("Privatësia");
  return (
    <>
      <PageHeader title="Privatësia">
        Çfarë ruhet, ku ruhet dhe kush mund ta shohë. Pa terma të vegjël.
      </PageHeader>

      <div className="mx-auto max-w-4xl space-y-12 px-4 py-12 sm:px-6">
        <section>
          <h2 className="display-medium text-2xl">Çfarë ruhet ku</h2>
          <div className="mt-5 overflow-x-auto border-2 border-ink bg-paper">
            <table className="w-full text-left text-[15px]">
              <thead className="border-b-2 border-ink">
                <tr>
                  <th className="px-4 py-3">E dhëna</th>
                  <th className="px-4 py-3">Ku ruhet</th>
                  <th className="px-4 py-3">Kush e sheh</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {rows.map(([what, where, who]) => (
                  <tr key={what}>
                    <td className="px-4 py-3 font-bold">{what}</td>
                    <td className="px-4 py-3">{where}</td>
                    <td className="px-4 py-3">{who}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="max-w-2xl space-y-4">
          <h2 className="display-medium text-2xl">Çfarë duhet të dish për votën</h2>
          <p>
            Blockchain-i është publik. Kjo do të thotë që kushdo mund të shohë që adresa jote e portofolit ka votuar
            dhe çfarë ka votuar. Adresa nuk e tregon emrin tënd, por komuna e di cilës adresë i përket cili banor.
          </p>
          <p>
            Ky është kompromisi i këtij versioni: vota s'mund të ndryshohet nga askush, por nuk është plotësisht e
            fshehtë. Një version i ardhshëm mund të përdorë teknika kriptografike (zero-knowledge) që e fshehin votën
            dhe prapë lejojnë numërimin e saktë.
          </p>
        </section>

        <section className="max-w-2xl space-y-4">
          <h2 className="display-medium text-2xl">Cookies</h2>
          <p>
            Kjo faqe s'përdor cookies, as për reklama, as për statistika. Shfletuesi ruan vetëm një shënim të vogël që
            e ke parë njoftimin për privatësinë, që të mos të dalë sërish.
          </p>
        </section>
      </div>
    </>
  );
}
