import { FAQ, LOCALE } from "@/data/locale";
import { IcoPiu } from "../Icone";

const ORARI_TESTO = [
  { g: "Lunedì", o: "Chiuso" },
  { g: "Martedì – giovedì", o: "18:30 – 23:00" },
  { g: "Venerdì e sabato", o: "18:30 – 23:30" },
  { g: "Domenica", o: "18:30 – 23:00" },
];

export function Info() {
  return (
    <section id="dove" className="bg-[var(--color-carta)] pt-14 pb-16 md:pt-24 md:pb-24" aria-labelledby="info-titolo">
      <div className="contenitore grid gap-x-20 gap-y-14 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <h2 id="info-titolo" className="titolo titolo-l">
            Orari e indirizzo
          </h2>
          <dl className="mt-7 border-t-[3px] border-[var(--color-nero)]">
            {ORARI_TESTO.map((r) => (
              <div key={r.g} className="flex justify-between gap-4 border-b border-black/15 py-3">
                <dt className="font-bold">{r.g}</dt>
                <dd className="prezzo leading-normal font-bold">{r.o}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-[1.05rem] leading-snug">
            <strong>
              {LOCALE.indirizzo}, {LOCALE.cap} {LOCALE.citta}
            </strong>
            <br />
            Ritiro al banco, parcheggio in piazza Libertà a due minuti.
          </p>
          <p className="mt-2">
            Telefono{" "}
            <a href={LOCALE.telefonoHref} className="link prezzo inline-flex min-h-11 items-center text-[1.15rem]">
              {LOCALE.telefono}
            </a>
          </p>
        </div>
        <div>
          <h3 className="titolo titolo-m">Cinque domande</h3>
          <ul className="mt-6 border-t-[3px] border-[var(--color-nero)]">
            {FAQ.map((f) => (
              <li key={f.d} className="border-b border-black/15">
                <details>
                  <summary className="flex min-h-[56px] items-center justify-between gap-4 py-2 font-bold">
                    {f.d}
                    <span className="faq-piu grid h-8 w-8 flex-none place-items-center" aria-hidden="true">
                      <IcoPiu size={18} />
                    </span>
                  </summary>
                  <p className="max-w-[60ch] pb-4 text-[var(--color-nero-2)]">{f.r}</p>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
