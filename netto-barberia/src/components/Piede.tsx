import { LOCALE } from "@data/locale";
import { Logo } from "./Logo";

export function Piede() {
  return (
    <footer className="piede">
      <div className="dentro">
        <Logo />
        <div className="piede-colonne">
          <div>
            <h2>Indirizzo</h2>
            <p>
              {LOCALE.via}
              <br />
              {LOCALE.cap} {LOCALE.citta}
            </p>
          </div>
          <div>
            <h2>Orari</h2>
            <p>
              Mar–ven 9:30–19:30
              <br />
              Sabato 9:00–18:00
            </p>
          </div>
          <div>
            <h2>Telefono</h2>
            <p>
              <a href={`tel:${LOCALE.telefonoLink}`}>{LOCALE.telefono}</a>
            </p>
          </div>
        </div>
        <p className="piede-demo">
          Sito dimostrativo realizzato da <a href={LOCALE.apex}>Apex Media</a>. Attività non reale: nomi, indirizzo, prezzi e orari sono
          inventati. Le immagini degli oggetti sono generate al computer.
        </p>
      </div>
    </footer>
  );
}
