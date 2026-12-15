import { FAQ, LOCALE } from "@/data/locale";
import { IcoPiu, IcoTelefono } from "../Icone";

const ORARI_TESTO = [
  { g: "Lunedì", o: "Chiuso, il forno si riposa" },
  { g: "Martedì – giovedì", o: "18:30 – 23:00" },
  { g: "Venerdì e sabato", o: "18:30 – 23:30" },
  { g: "Domenica", o: "18:30 – 23:00" },
];

export function Info() {
  return (
    <section data-tinta="crema" id="info" className="sezione smerlo bg-[var(--color-crema)]" style={{ ["--smerlo" as string]: "var(--color-crema)" }} aria-labelledby="info-titolo">
      <div className="contenitore grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
        <div>
          <p className="occhiello">Info</p>
          <h2 id="info-titolo" className="titolo titolo-l mt-2">
            Orari, indirizzo, telefono.
          </h2>
          <dl className="mt-8 divide-y-2 divide-dashed divide-black/15 border-y-2 border-[var(--color-nero)]">
            {ORARI_TESTO.map((r) => (
              <div key={r.g} className="flex justify-between gap-4 py-3">
                <dt className="font-semibold">{r.g}</dt>
                <dd className="text-right">{r.o}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-[1.05rem]">
            <strong>
              {LOCALE.indirizzo}, {LOCALE.cap} {LOCALE.citta}
            </strong>
            <br />
            Ritiro al banco, parcheggio in piazza Libertà a due minuti.
          </p>
          <a href={LOCALE.telefonoHref} className="btn btn-crema mt-5">
            <IcoTelefono size={20} /> {LOCALE.telefono}
          </a>
        </div>
        <div>
          <h3 className="titolo titolo-m">Domande vere</h3>
          <ul className="mt-6 space-y-3">
            {FAQ.map((f) => (
              <li key={f.d}>
                <details className="group rounded-[22px] bg-white ring-2 ring-[var(--color-nero)]">
                  <summary className="flex min-h-[60px] items-center justify-between gap-4 rounded-[22px] px-5 py-3 font-semibold">
                    {f.d}
                    <span className="faq-piu grid h-9 w-9 flex-none place-items-center rounded-full bg-[var(--color-pesca)]" aria-hidden="true">
                      <IcoPiu size={18} />
                    </span>
                  </summary>
                  <p className="px-5 pb-5 text-[var(--color-nero-2)]">{f.r}</p>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
