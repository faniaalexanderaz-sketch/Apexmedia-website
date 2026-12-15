"use client";

import Image from "next/image";
import { useState } from "react";
import { SERVIZI } from "@data/servizi";
import { PRODOTTI, REGOLE } from "@data/locale";
import { useStato } from "./Stato";

export function Servizi() {
  const { prenota } = useStato();
  const [aperto, setAperto] = useState<string | null>(null);
  const [vista, setVista] = useState(SERVIZI[0].id);
  const attivo = aperto ?? vista;

  return (
    <section id="servizi" className="sezione" aria-labelledby="servizi-titolo">
      <div className="griglia">
        <header className="sezione-testa">
          <p className="meta">01 — Servizi e prezzi</p>
          <h2 id="servizi-titolo" className="titolo-sezione" data-righe>
            <span className="riga">
              <span>Sette servizi.</span>
            </span>
            <span className="riga">
              <span>
                <em>Nessuna sorpresa alla cassa.</em>
              </span>
            </span>
          </h2>
          <p className="sezione-nota">Prezzi finali, durata vera. Tocca un servizio per i dettagli, poi prenotalo.</p>
        </header>

        <ol className="listino" onMouseLeave={() => setVista(aperto ?? SERVIZI[0].id)}>
          {SERVIZI.map((s, i) => {
            const su = aperto === s.id;
            return (
              <li key={s.id} className={su ? "voce voce-aperta" : "voce"} onMouseEnter={() => setVista(s.id)}>
                <button
                  type="button"
                  className="voce-riga"
                  aria-expanded={su}
                  aria-controls={`voce-${s.id}`}
                  onClick={() => setAperto(su ? null : s.id)}
                  onFocus={() => setVista(s.id)}
                >
                  <span className="voce-num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="voce-nome">{s.nome}</span>
                  <span className="voce-durata">{s.durata} min</span>
                  <span className="voce-prezzo">{s.prezzo} €</span>
                  <span className="voce-segno" aria-hidden="true" />
                </button>
                <div id={`voce-${s.id}`} className="voce-pannello" role="region" aria-label={s.nome}>
                  <div className="voce-pannello-dentro">
                    <div className="voce-corpo">
                      <p>{s.testo}</p>
                      <button type="button" className="link-azione" tabIndex={su ? 0 : -1} onClick={() => prenota({ servizio: s.id })}>
                        Prenota {s.nome.toLowerCase()} <span aria-hidden="true">→</span>
                      </button>
                    </div>
                    <div className="voce-foto">
                      <Image src={s.foto} alt={s.alt} fill sizes="(max-width: 899px) 40vw, 1px" quality={60} />
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <aside className="listino-foto" aria-hidden="true">
          {SERVIZI.map((s) => (
            <div key={s.id} className={s.id === attivo ? "listino-foto-strato attivo" : "listino-foto-strato"}>
              <Image src={s.foto} alt="" fill sizes="(min-width: 900px) 30vw, 1px" quality={60} />
            </div>
          ))}
          <p className="meta listino-foto-dida">{SERVIZI.find((s) => s.id === attivo)?.nome}</p>
        </aside>

        <div className="listino-piede">
          <div>
            <h3 className="meta">Regole di bottega</h3>
            <ul className="elenco-righe">
              {REGOLE.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="meta">Cosa usiamo, e vendiamo</h3>
            <dl className="prodotti">
              {PRODOTTI.map((p) => (
                <div key={p.tipo}>
                  <dt>{p.tipo}</dt>
                  <dd>{p.cosa}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
