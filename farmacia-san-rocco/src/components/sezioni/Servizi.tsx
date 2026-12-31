import { SERVIZI } from "@/lib/dati";
import { BottonePrenota } from "../prenota/BottonePrenota";

/** Il listino dei servizi: righe con il prezzo scritto, ognuna si prenota. */
export function Servizi() {
  return (
    <section id="servizi" className="servizi" aria-labelledby="titolo-servizi">
      <div className="dentro">
        <div className="servizi-testa">
          <h2 id="titolo-servizi" className="titolo-sezione">
            Servizi in farmacia
          </h2>
          <p className="sotto-sezione">
            Sei servizi con il prezzo scritto. Prenoti l’orario qui e paghi al banco.
          </p>
        </div>

        <ol className="listino">
          {SERVIZI.map((s) => (
            <li key={s.id} className="voce">
              <h3>{s.nome}</h3>
              <div className="voce-testo">
                <p>{s.breve}</p>
                <p className="voce-dettaglio">{s.dettaglio}</p>
              </div>
              <p className="voce-meta">
                {s.durata} minuti{s.nota ? ` · ${s.nota}` : ""}
              </p>
              <p className="voce-prezzo">
                <span className="sr-only">Prezzo: </span>
                {s.prezzoTesto}
              </p>
              <BottonePrenota servizio={s.id} className="btn btn-scuro voce-btn" etichetta={`Prenota: ${s.nome}`}>
                Prenota
              </BottonePrenota>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
