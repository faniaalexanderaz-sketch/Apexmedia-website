import { SCUOLE, SALA } from "@data/sala";
import Foto from "../Foto";

export default function Scuole() {
  return (
    <div className="rullo-dentro scuole">
      <div className="scuole-foto" data-entra>
        <Foto nome="pubblico" alt="Spettatori di spalle durante una proiezione, nel buio della sala" sizes="(max-width: 760px) 100vw, 50vw" fuoco="50% 70%" />
      </div>
      <div className="scuole-testo">
        <p className="etichetta" data-entra>
          Matinée per le scuole · {SCUOLE.quando}
        </p>
        <h2 className="titolo-l" data-entra>
          Il primo film
          <br />
          visto al buio
        </h2>
        <p className="testo" data-entra>
          Per molti ragazzi è la prima volta in una sala vera: centottanta posti, il telefono spento, nessuno che mette in pausa. Noi spegniamo le luci piano, il resto lo fa il film.
        </p>
        <ul className="punti" data-entra>
          {SCUOLE.punti.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <p className="piccolo" data-entra>
          Per prenotare una classe scrivi a <a href={`mailto:${SALA.email}?subject=Matin%C3%A9e%20scuole`}>{SALA.email}</a> con scuola, età e numero di studenti.
        </p>
      </div>
    </div>
  );
}
