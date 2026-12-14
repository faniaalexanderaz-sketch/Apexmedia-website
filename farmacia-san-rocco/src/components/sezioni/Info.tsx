import { ARRIVARE, FARMACIA } from "@/lib/dati";
import { IconaAccesso, IconaBus, IconaParcheggio, IconaPiedi } from "../Icone";
import { Mappa } from "./Mappa";
import { Orari } from "./Orari";

const ICONE = [IconaPiedi, IconaBus, IconaParcheggio, IconaAccesso];

export function Info() {
  return (
    <section id="orari" className="info" aria-labelledby="titolo-info">
      <div className="info-testa">
        <h2 id="titolo-info" className="titolo-sezione" data-righe>
          {`${FARMACIA.via}, all’angolo con Corso Roma.`}
        </h2>
        <p className="info-indirizzo">
          {FARMACIA.cap} · Tel. {FARMACIA.telefono}
        </p>
      </div>
      <div className="info-griglia">
        <Orari />
        <div className="info-mappa">
          <Mappa />
          <ul className="arrivare">
            {ARRIVARE.map((a, i) => {
              const I = ICONE[i];
              return (
                <li key={a.titolo}>
                  <I size={30} />
                  <div>
                    <h3>{a.titolo}</h3>
                    <p>{a.testo}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
