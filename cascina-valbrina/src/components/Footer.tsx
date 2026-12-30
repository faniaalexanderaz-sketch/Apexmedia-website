import Link from "next/link";
import { CANTINA, CHIUSURE_TESTO, INDIRIZZO, ORARI } from "@data/cantina";
import { InterruttoreMovimento } from "./InterruttoreMovimento";

export function Footer() {
  return (
    <footer className="su-scuro relative bg-inchiostro text-carta">
      <div className="contenitore grid gap-x-10 gap-y-12 pt-16 pb-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="titolo t-l">{CANTINA.nome}</p>
          <p className="mt-3 text-[0.9375rem] text-carta/80">
            {CANTINA.famiglia[0].toUpperCase() + CANTINA.famiglia.slice(1)}, dal <span className="num">{CANTINA.dal}</span>. {CANTINA.ettari} ettari di vigna.
          </p>
          <p className="mt-4 max-w-[34ch] text-[0.9375rem] text-carta/80">{INDIRIZZO}</p>
          <p className="mt-1 text-[0.9375rem]">
            <a className="link inline-flex min-h-11 items-center" href={`mailto:${CANTINA.email}`}>
              {CANTINA.email}
            </a>
          </p>
        </div>

        <div className="md:col-span-4">
          <h2 className="occhiello text-carta/70">Orari della cantina</h2>
          <dl className="mt-4 space-y-3 text-[0.9375rem]">
            {ORARI.map((o) => (
              <div key={o.giorni}>
                <dt className="font-medium">{o.giorni}</dt>
                <dd className="num text-carta/80">{o.ore}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-[0.8125rem] text-carta/70">{CHIUSURE_TESTO}</p>
        </div>

        <nav aria-label="Piè di pagina" className="md:col-span-3">
          <h2 className="occhiello text-carta/70">Il sito</h2>
          <ul className="mt-2 grid text-[0.9375rem]">
            {[
              ["/shop", "Shop e cassa da 6"],
              ["/visita", "Prenota una degustazione"],
              ["/visita#eventi", "Eventi privati e matrimoni"],
              ["/wine-club", "Wine club"],
              ["/#info", "Come arrivare e domande"],
            ].map(([h, n]) => (
              <li key={h}>
                <Link href={h} className="link inline-flex min-h-11 items-center">
                  {n}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="contenitore">
        <div className="filo bg-carta/20" />
        <div className="flex flex-col gap-6 pt-7 pb-10 text-[0.8125rem] text-carta/75 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <p>
              <strong className="font-semibold text-carta">Sito dimostrativo realizzato da Apex Media. Cantina non reale:</strong> vini, persone e luoghi della
              cascina sono inventati, ordini e prenotazioni non partono.
            </p>
            <p>Bevi responsabilmente. La vendita di alcolici è vietata ai minori di 18 anni.</p>
            <p>Bottiglie, grappolo e foglia: immagini generate e ritagliate, con etichette scritte nel sito. Altre foto: Pexels. Mappa disegnata nel codice.</p>
          </div>
          <InterruttoreMovimento />
        </div>
      </div>
    </footer>
  );
}
