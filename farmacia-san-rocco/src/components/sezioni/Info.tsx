import { ARRIVARE, FARMACIA } from "@/lib/dati";
import { Mappa } from "./Mappa";
import { Orari } from "./Orari";

export function Info() {
  return (
    <section id="orari" className="info" aria-labelledby="titolo-info">
      <div className="dentro">
        <h2 id="titolo-info" className="titolo-sezione">
          Dove siamo
        </h2>
        <p className="info-indirizzo">
          {FARMACIA.via}, all’angolo con Corso Roma · {FARMACIA.cap} · Tel. {FARMACIA.telefono}
        </p>
        <div className="info-griglia">
          <Orari />
          <div className="info-mappa">
            <Mappa />
            <ul className="arrivare">
              {ARRIVARE.map((a) => (
                <li key={a.titolo}>
                  <h3>{a.titolo}</h3>
                  <p>{a.testo}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
