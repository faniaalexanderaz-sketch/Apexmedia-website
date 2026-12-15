import { LOCALE } from "@data/locale";
import { Logo } from "./Logo";

export function Piede() {
  return (
    <footer className="piede">
      <div className="griglia piede-griglia">
        <div className="piede-col">
          <p className="meta">Indirizzo</p>
          <p>
            {LOCALE.via}
            <br />
            {LOCALE.cap} {LOCALE.citta}
          </p>
        </div>
        <div className="piede-col">
          <p className="meta">Orari</p>
          <p>
            Mar–ven 9:30–19:30
            <br />
            Sab 9–18 · dom e lun chiuso
          </p>
        </div>
        <div className="piede-col">
          <p className="meta">Contatti</p>
          <p>
            <a href={`tel:${LOCALE.telefonoLink}`}>{LOCALE.telefono}</a>
            <br />
            <a href="#prenota">Prenota online</a>
          </p>
        </div>
        <p className="piede-demo">
          Sito dimostrativo realizzato da <a href={LOCALE.apex}>Apex Media</a>. Attività non reale: nomi, indirizzo, prezzi e orari sono
          inventati. Foto: Unsplash.
        </p>
      </div>
      <div className="piede-marchio" aria-hidden="true">
        <Logo grande />
      </div>
    </footer>
  );
}
