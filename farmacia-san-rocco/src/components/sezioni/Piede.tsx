import Link from "next/link";
import { FARMACIA, SERVIZI } from "@/lib/dati";
import { CATEGORIE, euro, SPEDIZIONE } from "@/lib/negozio";
import { Croce } from "../Croce";
import { BottonePrenota } from "../prenota/BottonePrenota";

export function Piede() {
  return (
    <footer className="piede">
      <div className="dentro">
      <div className="piede-cta">
        <p className="piede-titolo">Negozio online, ritiro in 2 ore</p>
        <Link href="/negozio" className="btn btn-limone">
          Vai al negozio
        </Link>
      </div>
      <div className="piede-griglia">
        <div>
          <Croce size={40} />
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
          <h2 className="piede-h">Negozio</h2>
          <ul>
            <li>
              <Link href="/negozio?cat=offerte">Offerte della settimana</Link>
            </li>
            {CATEGORIE.map((c) => (
              <li key={c.id}>
                <Link href={`/negozio?cat=${c.id}`}>{c.nome}</Link>
              </li>
            ))}
          </ul>
          <p className="piede-spedizione">
            Spedizione {euro(SPEDIZIONE.costo)}, gratis da {euro(SPEDIZIONE.gratisDa)}. Resi entro 14 giorni.
          </p>
        </div>
        <div>
          <h2 className="piede-h">Servizi in farmacia</h2>
          <ul>
            {SERVIZI.map((s) => (
              <li key={s.id}>
                <BottonePrenota servizio={s.id} className="piede-servizio">
                  {s.nome} · {s.prezzoTesto}
                </BottonePrenota>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="piede-legale">
        <p>
          Dott. Carlo Bovone, direttore responsabile. I servizi non sostituiscono la visita del medico: in caso di
          sintomi acuti chiama il 112.
        </p>
        <p className="demo">
          Sito dimostrativo realizzato da{" "}
          <a href="https://infoapex.eu" rel="noopener">
            Apex Media
          </a>
          . Attività non reale: nomi, indirizzo, numeri e persone sono inventati. Le foto di confezioni ed erbe sono
          dimostrative, generate per questo sito.
        </p>
      </div>
      </div>
    </footer>
  );
}
