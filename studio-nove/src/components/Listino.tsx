"use client";

import { GRUPPI_LISTINO, LUNGHEZZE, servizio, type Lunghezza } from "@data/servizi";
import { AVVISI } from "@data/salone";
import { componi } from "@/lib/agenda";
import { durataTesto, useStato } from "./Stato";
import { Cifra } from "./Prezzo";
import { Folio, Foto, Titolo } from "./Tipo";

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
    <section className="pagina listino" id="servizi" aria-labelledby="titolo-listino">
      <Folio rubrica="Servizi" pagina={4} />
      <div className="listino-griglia">
        <aside className="listino-margine">
          <Titolo id="titolo-listino" className="titolo--xl" parti={["Il ", { em: "listino" }]} />
          <p className="occhiello">Dicci cosa vuoi. Ti diremo cosa ti sta meglio.</p>
          <Foto
            src="/img/attrezzi.webp"
            alt="Mani che tengono spazzola tonda, forbici, pennello e frusta per il colore su fondo bianco"
            w={1400}
            h={935}
            className="listino-foto"
            sizes="(max-width: 760px) 100vw, 30vw"
            didascalia="Pennello, ciotola, frusta: il colore si prepara al momento, per te."
          />
          <ul className="avvisi">
            <li>
              <span className="etichetta">Preventivo</span>
              {AVVISI.preventivo}
            </li>
            <li>
              <span className="etichetta">Test di sensibilità</span>
              {AVVISI.test}
            </li>
          </ul>
        </aside>

        <div className="listino-corpo">
          <div className="listino-barra">
            <SceltaLunghezza />
          </div>
          <div className="listino-intesta" aria-hidden="true">
            <span>Servizio</span>
            <span>Durata</span>
            {LUNGHEZZE.map((l) => (
              <span key={l.id} className={l.id === lunghezza ? "attiva" : ""}>
                {l.nome}
              </span>
            ))}
          </div>
          {GRUPPI_LISTINO.map((g) => (
            <div className="listino-gruppo" key={g.titolo}>
              <h3 className="listino-gruppo-titolo">{g.titolo}</h3>
              <ul>
                {g.ids.map((id) => {
                  const s = servizio(id);
                  const c = componi([id], lunghezza);
                  const posa = c.fasi.find((f) => f.tipo === "posa");
                  const gratis = s.prezzo.corti === 0;
                  return (
                    <li key={id} className="voce">
                      <button className="voce-bottone" onClick={() => apriCassetto({ servizi: [id] })}>
                        <span className="voce-nome">
                          {s.nome}
                          <span className="voce-nota">{s.nota}</span>
                        </span>
                        <span className="voce-durata">
                          <Cifra valore={durataTesto(c.totale)} />
                          {posa && <span className="voce-posa">di cui {posa.min} di posa</span>}
                        </span>
                        {LUNGHEZZE.map((l) => (
                          <span key={l.id} className={`voce-prezzo${l.id === lunghezza ? " attiva" : ""}`}>
                            {gratis ? (
                              "gratis"
                            ) : (
                              <>
                                {s.daPreventivo && <span className="voce-da">da </span>}
                                {l.id === lunghezza ? <Cifra valore={s.prezzo[l.id]} /> : `${s.prezzo[l.id]} €`}
                              </>
                            )}
                          </span>
                        ))}
                        <span className="voce-azione">
                          Prenota <span aria-hidden="true">→</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <p className="listino-piede">
            Prezzi finali, IVA inclusa. Colorazioni senza ammoniaca, decolorante con plex nel mix, tonalizzanti acidi. Lavaggio sempre compreso.
          </p>
        </div>
      </div>
    </section>
  );
}
