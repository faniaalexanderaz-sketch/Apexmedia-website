import { CHIUSURE_TESTO, COME_ARRIVARE, FAQ, INDIRIZZO, ORARI, CANTINA } from "@data/cantina";
import { MappaStilizzata } from "./MappaStilizzata";

export function Info() {
  return (
    <section id="info" aria-labelledby="info-titolo" className="sezione bg-carta-2">
      <div className="contenitore">
        <h2 id="info-titolo" className="titolo t-xl">
          Come arrivare
        </h2>

        <div className="mt-10 grid gap-12 lg:grid-cols-12">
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
            <h3 className="titolo t-m mt-10">Orari della cantina</h3>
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

        <h3 className="titolo t-l mt-14 lg:mt-16">Domande frequenti</h3>
        <div className="mt-6 grid items-start border-t border-[var(--linea-forte)] lg:grid-cols-2 lg:gap-x-14 lg:border-t-0">
          {FAQ.map((f) => (
            <details key={f.d} className="faq group border-b border-[var(--linea-forte)] lg:border-t lg:border-b-0">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-3 text-[1.0625rem] font-medium">
                {f.d}
                <span aria-hidden className="relative h-4 w-4 flex-none">
                  <span className="absolute top-1/2 left-0 h-px w-4 bg-inchiostro" />
                  <span className="absolute top-0 left-1/2 h-4 w-px bg-inchiostro transition-transform duration-300 group-open:scale-y-0" />
                </span>
              </summary>
              <p className="max-w-[40rem] pb-5 text-[0.9375rem] text-inchiostro-2">{f.r}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
