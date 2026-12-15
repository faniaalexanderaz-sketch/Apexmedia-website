import { CHIUSURE_TESTO, COME_ARRIVARE, FAQ, INDIRIZZO, ORARI, CANTINA } from "@data/cantina";
import { MappaStilizzata } from "./MappaStilizzata";

export function Info() {
  return (
    <section id="info" aria-labelledby="info-titolo" className="sezione">
      <div className="contenitore">
        <p className="occhiello text-rosso">Info</p>
        <h2 id="info-titolo" className="titolo t-xl mt-5 max-w-[14ch]">
          Come arrivare <span className="corsivo">a San Lorenzo.</span>
        </h2>

        <div className="mt-14 grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <MappaStilizzata />
            <p className="mt-5 text-[0.9375rem]">{INDIRIZZO}</p>
            <a
              href={`https://www.openstreetmap.org/directions?to=${CANTINA.lat}%2C${CANTINA.lng}`}
              target="_blank"
              rel="noopener"
              className="link mt-1 inline-flex min-h-11 items-center text-[0.9375rem] font-medium"
            >
              Apri le indicazioni stradali
            </a>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <dl className="divide-y divide-[var(--linea)] border-y border-[var(--linea)]">
              {COME_ARRIVARE.map((c) => (
                <div key={c.da} className="grid grid-cols-[7.5rem_1fr] gap-4 py-4">
                  <dt>
                    <span className="block font-medium">{c.da}</span>
                    <span className="num block text-[0.875rem] text-inchiostro-2">
                      {c.km} km · {c.tempo}
                    </span>
                  </dt>
                  <dd className="text-[0.9375rem] text-inchiostro-2">{c.come}</dd>
                </div>
              ))}
            </dl>
            <h3 className="occhiello mt-10 text-inchiostro-2">Orari</h3>
            <dl className="num mt-3 space-y-1 text-[0.9375rem]">
              {ORARI.map((o) => (
                <div key={o.giorni} className="grid grid-cols-[9rem_1fr] gap-4">
                  <dt className="font-medium">{o.giorni}</dt>
                  <dd className="text-inchiostro-2">{o.ore}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-[0.875rem] text-matita">{CHIUSURE_TESTO}</p>
          </div>
        </div>

        <div className="mt-[var(--ritmo)] grid gap-10 lg:grid-cols-12">
          <h3 className="titolo t-l lg:col-span-4">
            Domande <span className="corsivo">frequenti</span>
          </h3>
          <div className="lg:col-span-7 lg:col-start-6">
            {FAQ.map((f) => (
              <details key={f.d} className="faq group border-t border-[var(--linea-forte)] last:border-b">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 text-[1.125rem] font-medium">
                  {f.d}
                  <span aria-hidden className="relative h-4 w-4 flex-none">
                    <span className="absolute top-1/2 left-0 h-px w-4 bg-inchiostro" />
                    <span className="absolute top-0 left-1/2 h-4 w-px bg-inchiostro transition-transform duration-300 group-open:scale-y-0" />
                  </span>
                </summary>
                <p className="max-w-[40rem] pb-6 text-inchiostro-2">{f.r}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
