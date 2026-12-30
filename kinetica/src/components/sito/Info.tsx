import Link from "next/link";
import { FAQ, STUDIO } from "@/data/catalogo";
import { Icona } from "@/components/ui/Icona";
import { LogoSito } from "./LogoSito";

function Mappa() {
  return (
    <svg viewBox="0 0 560 420" className="h-full w-full" role="img" aria-label={`Mappa stilizzata: Kinetica in ${STUDIO.via}, vicino a piazza Garibaldi e piazza Turati`}>
      <rect width="560" height="420" fill="var(--color-cobalto)" />
      {/* Isolati */}
      <g fill="#fff" fillOpacity="0.16">
        {[
          [20, 20, 130, 90], [170, 20, 150, 90], [340, 20, 200, 60], [340, 100, 90, 50], [450, 100, 90, 50],
          [20, 130, 90, 120], [130, 130, 190, 50], [130, 200, 80, 50], [230, 200, 90, 50], [340, 170, 200, 80],
          [20, 270, 160, 130], [200, 270, 120, 60], [200, 350, 120, 50], [340, 270, 90, 130], [450, 270, 90, 130],
        ].map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} />
        ))}
      </g>
      {/* Piazza Garibaldi */}
      <rect x="130" y="130" width="190" height="50" fill="var(--color-gesso)" />
      <text x="225" y="160" textAnchor="middle" fontSize="21" fontWeight="600" fill="var(--color-grafite)" fontFamily="var(--font-sans)">
        P. Garibaldi
      </text>
      <rect x="340" y="270" width="90" height="60" fill="var(--color-gesso)" />
      <text x="385" y="296" textAnchor="middle" fontSize="18" fontWeight="600" fill="var(--color-grafite)" fontFamily="var(--font-sans)">
        P. Turati
      </text>
      <text x="385" y="314" textAnchor="middle" fontSize="15" fill="var(--color-grafite-2)" fontFamily="var(--font-sans)">
        parcheggio
      </text>
      {/* Via Dante evidenziata */}
      <path d="M330 0 V420" stroke="var(--color-gesso)" strokeWidth="6" />
      <text x="0" y="0" transform="translate(322 395) rotate(-90)" fontSize="19" fontWeight="600" fill="var(--color-gesso)" fontFamily="var(--font-sans)">
        Via Dante
      </text>
      <circle cx="330" cy="215" r="20" fill="var(--color-arancio)" />
      <circle cx="330" cy="215" r="7" fill="var(--color-grafite)" />
      <rect x="356" y="196" width="146" height="42" fill="var(--color-grafite)" />
      <text x="429" y="224" textAnchor="middle" fontSize="21" fontWeight="700" fill="var(--color-gesso)" fontFamily="var(--font-sans)">
        Kinetica, 38
      </text>
    </svg>
  );
}

export function Info() {
  return (
    <>
      <section id="dove" className="dove" aria-labelledby="dove-titolo">
        <div className="dove-testo">
          <h2 id="dove-titolo" className="grido">
            Via Dante 38
          </h2>
          <p>
            Alessandria centro, 10 minuti a piedi dalla stazione. {STUDIO.parcheggio}
          </p>
          <table>
            <caption className="sr-only">Orari di apertura</caption>
            <tbody>
              {STUDIO.orari.map((o) => (
                <tr key={o.giorni}>
                  <th scope="row">{o.giorni}</th>
                  <td>{o.ore}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="dove-contatti">
            {STUDIO.telefono}
            <br />
            {STUDIO.email}
          </p>
        </div>
        <div className="dove-mappa">
          <Mappa />
        </div>
      </section>

      <section className="domande" aria-labelledby="faq-titolo">
        <h2 id="faq-titolo">Domande che ci fanno al telefono</h2>
        <div>
          {FAQ.map((f) => (
            <details key={f.d}>
              <summary>
                {f.d}
                <Icona nome="piu" size={22} />
              </summary>
              <p>{f.r}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="piede">
        <LogoSito />
        <p>
          {STUDIO.nome}, {STUDIO.via}, {STUDIO.cap} {STUDIO.citta}. <Link href="/accesso">Area clienti e gestionale (demo)</Link>
        </p>
        <p>
          <strong>Attività non reale.</strong> Demo realizzata da{" "}
          <a href="https://infoapex.eu" target="_blank" rel="noopener">
            Apex Media
          </a>
          .
        </p>
      </footer>
    </>
  );
}
