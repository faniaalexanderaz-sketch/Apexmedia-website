import { PALAZZO } from "@data/palazzo";

/** Piede delle pagine interne: indirizzo, contatti, disclaimer e targhetta della demo. */
export function Congedo() {
  return (
    <footer className="congedo pagina-piede">
      <p>
        {PALAZZO.nome} · {PALAZZO.indirizzo}, {PALAZZO.cap} {PALAZZO.citta} · Ricevimento {PALAZZO.ricevimento} ·{" "}
        <a className="link" href={PALAZZO.telefonoLink}>
          {PALAZZO.telefono}
        </a>
      </p>
      <p>
        <strong>Demo realizzata da Apex Media. Attività non reale:</strong> nessuna camera si prenota davvero.{" "}
        <a className="link" href="https://infoapex.eu" target="_blank" rel="noopener">
          Demo · Apex Media
        </a>
      </p>
    </footer>
  );
}
