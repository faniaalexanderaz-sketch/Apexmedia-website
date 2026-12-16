import Link from "next/link";
import { STUDIO } from "@data/studio";

/** Il colophon: come in fondo a un libro, chi siamo, dove, quando. Più il disclaimer della demo. */
export function Colophon() {
  return (
    <footer className="colophon pagina griglia">
      <p className="colophon__marchio">
        Studio Legale
        <br />
        Ferraris &amp; Bianchi
      </p>
      <div className="colophon__blocco">
        <h2>Sede</h2>
        <p>
          {STUDIO.via}
          <br />
          {STUDIO.cap} {STUDIO.citta}
          <br />
          Secondo piano, ascensore
        </p>
      </div>
      <div className="colophon__blocco">
        <h2>Orari</h2>
        <p>
          Lun – ven
          <br />
          <span className="num">9:00 – 13:00</span>
          <br />
          <span className="num">14:30 – 18:30</span>
        </p>
      </div>
      <div className="colophon__blocco">
        <h2>Pagine</h2>
        <ul>
          <li>
            <Link href="/prima-consulenza">Prima consulenza</Link>
          </li>
          <li>
            <Link href="/quanto-costa">Quanto costa</Link>
          </li>
          <li>
            <Link href="/informativa">Informativa privacy</Link>
          </li>
        </ul>
      </div>
      <p className="colophon__disclaimer">
        <span>Demo realizzata da Apex Media. Studio non reale. I contenuti non costituiscono consulenza legale.</span>
        <span>Demo: nessun dato inviato.</span>
      </p>
    </footer>
  );
}
