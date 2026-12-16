import Link from "next/link";
import { AVVOCATI } from "@data/avvocati";
import { Foto } from "./Foto";
import { Freccia } from "./Freccia";

export function Avvocati() {
  return (
    <ul className="avvocati">
      {AVVOCATI.map((a) => (
        <li className="avvocato" key={a.id}>
          <Foto nome={a.foto} alt={a.alt} sizes="(max-width: 699px) 38vw, (max-width: 1099px) 46vw, 20vw" />
          <div>
            <h3 className="avvocato__nome">
              <span className="sc">Avv.</span> {a.nome}
            </h3>
            <p className="avvocato__materie">{a.materie}</p>
          </div>
          <p className="avvocato__bio">{a.bio}</p>
          <dl className="avvocato__dati">
            <dt>Ordine di Alessandria</dt>
            <dd>
              dal <span className="num">{a.iscrizione}</span> · {a.ruolo}
            </dd>
            <dt>Riceve</dt>
            <dd>{a.ricevimento}</dd>
            {a.lingue && (
              <>
                <dt>Lingue</dt>
                <dd>{a.lingue.replace("Riceve anche in ", "anche ")}</dd>
              </>
            )}
          </dl>
          <Link className="azione" href={`/prima-consulenza?avvocato=${a.id}`} style={{ marginTop: 8 }}>
            Prenota con {a.genere === "f" ? "lei" : "lui"} <Freccia />
          </Link>
        </li>
      ))}
    </ul>
  );
}
