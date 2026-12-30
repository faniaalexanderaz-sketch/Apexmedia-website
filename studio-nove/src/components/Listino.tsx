"use client";

import { GRUPPI_LISTINO, LUNGHEZZE, servizio, type Lunghezza } from "@data/servizi";
import { AVVISI } from "@data/salone";
import { componi } from "@/lib/agenda";
import { durataTesto, useStato } from "./Stato";
import { Cifra } from "./Prezzo";

export function SceltaLunghezza({ id = "lunghezza", compatta = false }: { id?: string; compatta?: boolean }) {
  const { lunghezza, setLunghezza } = useStato();
  const indice = LUNGHEZZE.findIndex((l) => l.id === lunghezza);
  const sposta = (d: number) => setLunghezza(LUNGHEZZE[(indice + d + LUNGHEZZE.length) % LUNGHEZZE.length].id);
  return (
    <div className={`lunghezze${compatta ? " lunghezze--compatta" : ""}`}>
      <p className="etichetta" id={`${id}-nome`}>
        I tuoi capelli sono
      </p>
      <div
        className="lunghezze-scelte"
        role="radiogroup"
        aria-labelledby={`${id}-nome`}
        style={{ "--sel": indice } as React.CSSProperties}
        onKeyDown={(e) => {
          const box = e.currentTarget;
          requestAnimationFrame(() => box.querySelector<HTMLElement>('[aria-checked="true"]')?.focus());
          if (e.key === "ArrowRight" || e.key === "ArrowDown") {
            e.preventDefault();
            sposta(1);
          } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
            e.preventDefault();
            sposta(-1);
          }
        }}
      >
        <span className="lunghezze-cursore" aria-hidden="true" />
        {LUNGHEZZE.map((l) => (
          <button
            key={l.id}
            role="radio"
            aria-checked={l.id === lunghezza}
            tabIndex={l.id === lunghezza ? 0 : -1}
            onClick={() => setLunghezza(l.id as Lunghezza)}
          >
            <span className="lunghezze-nome">{l.nome}</span>
            <span className="lunghezze-spiega">{l.spiega}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function Listino() {
  const { lunghezza, apriCassetto } = useStato();
  return (
    <section className="listino" id="listino" aria-labelledby="titolo-listino">
      <div className="listino-testa">
        <h2 id="titolo-listino" className="titolo">
          Il listino
        </h2>
        <SceltaLunghezza />
        <p className="listino-piede">{AVVISI.preventivo} Lavaggio sempre compreso, IVA inclusa.</p>
      </div>
      <div className="listino-corpo">
        {GRUPPI_LISTINO.map((g) => (
          <div className="listino-gruppo" key={g.titolo}>
            <h3>{g.titolo}</h3>
            <ul>
              {g.ids.map((id) => {
                const s = servizio(id);
                const c = componi([id], lunghezza);
                const posa = c.fasi.find((f) => f.tipo === "posa");
                return (
                  <li key={id}>
                    <button className="voce" onClick={() => apriCassetto({ servizi: [id] })} aria-label={`Prenota ${s.nome}`}>
                      <span className="voce-nome">{s.nome}</span>
                      <span className="voce-prezzo">
                        {s.prezzo.corti === 0 ? (
                          "gratis"
                        ) : (
                          <>
                            {s.daPreventivo && <span className="voce-da">da </span>}
                            <Cifra valore={s.prezzo[lunghezza]} />
                          </>
                        )}
                      </span>
                      <span className="voce-nota">{s.nota}</span>
                      <span className="voce-durata">
                        {durataTesto(c.totale)}
                        {posa && `, ${posa.min} di posa`}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
