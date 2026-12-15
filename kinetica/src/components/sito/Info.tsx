import Link from "next/link";
import { FAQ, STUDIO } from "@/data/catalogo";
import { Icona } from "@/components/ui/Icona";
import { Logo } from "@/components/ui/Logo";
import { Righe } from "./Righe";

function Mappa() {
  return (
    <svg viewBox="0 0 560 420" className="h-full w-full" role="img" aria-label={`Mappa stilizzata: Kinetica in ${STUDIO.via}, vicino a piazza Garibaldi e piazza Turati`}>
      <rect width="560" height="420" fill="var(--color-cobalto-velo)" />
      {/* Isolati */}
      <g fill="var(--color-carta)">
        {[
          [20, 20, 130, 90], [170, 20, 150, 90], [340, 20, 200, 60], [340, 100, 90, 50], [450, 100, 90, 50],
          [20, 130, 90, 120], [130, 130, 190, 50], [130, 200, 80, 50], [230, 200, 90, 50], [340, 170, 200, 80],
          [20, 270, 160, 130], [200, 270, 120, 60], [200, 350, 120, 50], [340, 270, 90, 130], [450, 270, 90, 130],
        ].map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} rx="4" />
        ))}
      </g>
      {/* Piazza Garibaldi */}
      <rect x="130" y="130" width="190" height="50" rx="4" fill="var(--color-cipria)" />
      <text x="225" y="160" textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--color-grafite)" fontFamily="var(--font-sans)">
        P.zza Garibaldi
      </text>
      <rect x="340" y="270" width="90" height="60" rx="4" fill="var(--color-cipria)" />
      <text x="385" y="296" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--color-grafite)" fontFamily="var(--font-sans)">
        P.zza Turati
      </text>
      <text x="385" y="314" textAnchor="middle" fontSize="11" fill="var(--color-grafite-2)" fontFamily="var(--font-sans)">
        parcheggio
      </text>
      {/* Via Dante evidenziata */}
      <path d="M330 0 V420" stroke="var(--color-cobalto)" strokeWidth="6" />
      <text x="0" y="0" transform="translate(322 395) rotate(-90)" fontSize="12" fontWeight="600" fill="var(--color-cobalto)" fontFamily="var(--font-sans)">
        Via Dante
      </text>
      {/* Linee cinetiche come scia del segnaposto */}
      <path d="M262 254 L300 222 M268 266 L306 234" stroke="var(--color-arancio)" strokeWidth="4" strokeLinecap="round" />
      <circle cx="330" cy="215" r="20" fill="var(--color-arancio)" />
      <circle cx="330" cy="215" r="7" fill="var(--color-grafite)" />
      <rect x="356" y="196" width="118" height="38" rx="8" fill="var(--color-grafite)" />
      <text x="415" y="220" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--color-gesso)" fontFamily="var(--font-sans)">
        Kinetica, 38
      </text>
    </svg>
  );
}

export function Info() {
  return (
    <>
      <section id="dove" className="border-t border-linea bg-gesso" aria-labelledby="dove-titolo">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-10 lg:py-28">
          <div className="lg:col-span-6">
            <p className="occhiello text-cobalto">Dove siamo</p>
            <Righe id="dove-titolo" className="titolo mt-4 text-[clamp(2rem,3.9vw,3.9rem)]" righe={["Via Dante 38,", "Alessandria."]} />
            <dl className="mt-10 grid gap-6">
              <div>
                <dt className="occhiello text-grafite-2">Orari</dt>
                <dd className="mt-2 grid gap-1">
                  {STUDIO.orari.map((o) => (
                    <p key={o.giorni} className="flex justify-between gap-6 border-b border-linea pb-1 text-[1.02rem]">
                      <span>{o.giorni}</span>
                      <span className="num font-semibold">{o.ore}</span>
                    </p>
                  ))}
                </dd>
              </div>
              <div>
                <dt className="occhiello text-grafite-2">Contatti</dt>
                <dd className="mt-2 grid gap-1 text-[1.02rem]">
                  <p className="flex items-center gap-2">
                    <Icona nome="telefono" size={18} /> <span className="num">{STUDIO.telefono}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Icona nome="messaggio" size={18} /> {STUDIO.email}
                  </p>
                </dd>
              </div>
              <div>
                <dt className="occhiello text-grafite-2">Come arrivare</dt>
                <dd className="mt-2 text-[1.02rem]">{STUDIO.parcheggio} Dalla stazione sono 10 minuti a piedi.</dd>
              </div>
            </dl>
          </div>
          <div className="aspect-[4/3] overflow-hidden rounded-[var(--radius-l)] lg:col-span-6 lg:self-center">
            <Mappa />
          </div>
        </div>
      </section>

      <section className="bg-gesso" aria-labelledby="faq-titolo">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-4 pb-24 sm:px-6 lg:grid-cols-12 lg:px-10">
          <h2 id="faq-titolo" className="titolo-m text-[clamp(1.9rem,3.4vw,3rem)] lg:col-span-4">
            Domande che ci fanno al telefono
          </h2>
          <div className="lg:col-span-8">
            {FAQ.map((f) => (
              <details key={f.d} className="faq group border-b border-linea-forte">
                <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-4 py-4 text-[1.1rem] font-semibold">
                  {f.d}
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-linea-forte transition-transform group-open:rotate-45">
                    <Icona nome="piu" size={18} />
                  </span>
                </summary>
                <p className="max-w-[46rem] pb-6 text-[1.02rem] text-grafite-2">{f.r}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-grafite text-gesso">
        <div className="mx-auto max-w-[1440px] px-4 pb-24 pt-16 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <Logo tono="chiaro" className="text-[clamp(1.9rem,9vw,9rem)]" />
            <div className="grid gap-2 text-[0.95rem]">
              <Link href="/accesso" className="underline underline-offset-4 hover:text-cipria">
                Area clienti e gestionale (demo)
              </Link>
              <a href="#prova" className="underline underline-offset-4 hover:text-cipria">
                Prenota la prova gratuita
              </a>
            </div>
          </div>
          <div className="mt-12 flex flex-wrap justify-between gap-4 border-t border-gesso/20 pt-6 text-[0.88rem] text-gesso/75">
            <p>
              {STUDIO.nome} {STUDIO.sottotitolo} · {STUDIO.via}, {STUDIO.cap} {STUDIO.citta}
            </p>
            <p className="font-semibold text-gesso">
              Demo realizzata da{" "}
              <a href="https://infoapex.eu" className="underline underline-offset-4 hover:text-cipria" target="_blank" rel="noopener">
                Apex Media
              </a>
              . Attività non reale.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
