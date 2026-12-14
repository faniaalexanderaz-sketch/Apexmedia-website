import { FARMACIA, SERVIZI } from "@/lib/dati";
import { Croce } from "../Croce";
import { BottonePrenota } from "../prenota/BottonePrenota";

export function Piede() {
  return (
    <footer className="piede">
      <div className="piede-cta">
        <p className="piede-titolo">
          Ti aspettiamo in <em>Via San Rocco 18.</em>
        </p>
        <BottonePrenota className="btn btn-corallo">Prenota un servizio</BottonePrenota>
      </div>
      <div className="piede-griglia">
        <div>
          <Croce size={34} colori={["#F4D58D", "#F4D58D", "#E8735A", "#F4D58D", "#F4D58D"]} />
          <p className="piede-nome">{FARMACIA.nome}</p>
          <p>
            {FARMACIA.via}
            <br />
            {FARMACIA.cap}
          </p>
        </div>
        <div>
          <h2 className="piede-h">Contatti</h2>
          <p>
            Tel. {FARMACIA.telefono}
            <br />
            {FARMACIA.email}
          </p>
          <p>Ricetta elettronica: porta NRE e tessera sanitaria, anche dal telefono.</p>
        </div>
        <div>
          <h2 className="piede-h">Orari</h2>
          <p>
            Lun – ven 8:30 – 12:30, 15:00 – 19:30
            <br />
            Sabato 8:30 – 12:30, 15:30 – 19:00
            <br />
            Domenica chiuso, tranne i turni
          </p>
        </div>
        <div>
          <h2 className="piede-h">Servizi</h2>
          <ul>
            {SERVIZI.map((s) => (
              <li key={s.id}>
                {s.nome} · {s.prezzoTesto}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="piede-legale">
        <p>
          Dott. Piero Ferraris, direttore responsabile. I servizi non sostituiscono la visita del medico: in caso di
          sintomi acuti chiama il 112.
        </p>
        <p className="demo">
          Sito dimostrativo realizzato da{" "}
          <a href="https://infoapex.eu" rel="noopener">
            Apex Media
          </a>
          . Attività non reale: nomi, indirizzo, numeri e persone sono inventati, le foto vengono da Unsplash.
        </p>
      </div>
    </footer>
  );
}
