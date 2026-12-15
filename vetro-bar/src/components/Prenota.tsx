"use client";

import { APERITIVO, PACCHETTI, PRIVE } from "@data/prenota";
import { FOTO_PRENOTA } from "@data/foto";
import { TESTI } from "@data/testi";
import { D } from "./Doppio";
import { FotoDoppia } from "./Foto";
import { useStato } from "./Stato";

export function Prenota() {
  const { apriTavolo } = useStato();
  const minimo = Math.min(...PACCHETTI.map((p) => p.prezzo));
  return (
    <section className="prenota sezione" id="prenota" aria-labelledby="prenota-titolo">
      <div className="prenota-testa">
        <p className="occhiello"><D v={TESTI.prenota.occhiello} /></p>
        <h2 id="prenota-titolo" className="titolo titolo-sezione" data-righe>
          <D v={TESTI.prenota.titolo} />
        </h2>
      </div>
      <div className="prenota-percorsi">
        <article className="percorso percorso-aperitivo">
          <FotoDoppia foto={FOTO_PRENOTA} sizes="(max-width: 760px) 92vw, 30vw" className="percorso-foto" />
          <div className="percorso-testo">
            <p className="percorso-quando">{APERITIVO.quando} · {APERITIVO.orario}</p>
            <h3 className="titolo percorso-titolo">{APERITIVO.nome}</h3>
            <p>{APERITIVO.testo}</p>
            <p className="percorso-prezzo"><b>0 €</b> per prenotare · da {APERITIVO.persone.min} a {APERITIVO.persone.max} persone</p>
            <button type="button" className="btn btn-primario-g" onClick={() => apriTavolo("aperitivo")}>
              Prenota l&apos;aperitivo
            </button>
          </div>
        </article>
        <svg className="prenota-crepa" viewBox="0 0 60 600" preserveAspectRatio="none" aria-hidden="true">
          <path data-luce pathLength={1} d="M30 0 L18 120 L40 210 L22 330 L44 420 L26 600" />
        </svg>
        <article className="percorso percorso-prive">
          <div className="percorso-testo">
            <p className="percorso-quando">{PRIVE.quando} · {PRIVE.orario}</p>
            <h3 className="titolo percorso-titolo">{PRIVE.nome}</h3>
            <p>{PRIVE.testo}</p>
            <ul className="percorso-pacchetti">
              {PACCHETTI.map((p) => (
                <li key={p.id}>
                  <span>{p.nome}{p.scelto && <em> · il più scelto</em>}</span>
                  <span className="voce-puntini" aria-hidden="true" />
                  <span className="mono">{p.prezzo} €</span>
                </li>
              ))}
            </ul>
            <p className="percorso-prezzo">Da <b>{minimo} €</b> a tavolo, ingresso compreso per tutti</p>
            <button type="button" className="btn btn-primario-n" onClick={() => apriTavolo("serata")}>
              Prenota per la serata
            </button>
          </div>
        </article>
      </div>
    </section>
  );
}
