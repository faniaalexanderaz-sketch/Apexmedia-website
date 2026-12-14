"use client";

import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Segnaposto } from "@/components/ui/Segnaposto";
import { apriChiudi } from "@/components/ui/fisarmonica";
import { Prezzo } from "@/components/ui/Prezzo";
import { fotoEsterna } from "@/components/ui/Foto";
import { linkInformazioni } from "./data";
import type { ProdottoSito } from "./daContenuti";
import "./prodotti.css";

/**
 * Card di un prodotto: foto su bianco, categoria, nome, per chi è, tre punti chiave,
 * scheda tecnica a fisarmonica e pulsante che porta al modulo con il modello già scritto.
 * `bozze` accende il bollino "da confermare" (solo in locale e nelle anteprime).
 */
export type TestiCard = { scheda: string; pulsante: string; suRichiesta: string };

export function ProductCard({
  prodotto: p,
  bozze = false,
  indice = 0,
  entra = false,
  sizes = "(min-width: 1100px) 31vw, (min-width: 700px) 47vw, 100vw",
  livello = 3,
  testi,
}: {
  prodotto: ProdottoSito;
  /** Le scritte della card, scelte dalla titolare */
  testi: TestiCard;
  bozze?: boolean;
  /** Posizione nella griglia: ritarda di poco l'entrata */
  indice?: number;
  entra?: boolean;
  sizes?: string;
  livello?: 2 | 3;
}) {
  const H = livello === 2 ? "h2" : "h3";
  const nome = p.nome || "Modello da definire";
  // "d-Color MF220 · MF280 · MF360": il puntino resta attaccato al modello che lo precede
  const nomeScritto = nome.replaceAll(" · ", "\u00a0· ");
  return (
    <article className={`prodotto ${entra ? "entra" : ""}`} style={{ "--i": indice } as React.CSSProperties}>
      <div className="prodotto-foto">
        {bozze && p.daVerificare && <span className="prodotto-bollino">Da confermare</span>}
        <Image src={p.foto} alt={p.segnaposto ? "" : p.alt} fill sizes={sizes} unoptimized={fotoEsterna(p.foto)} />
      </div>

      <p className="prodotto-categoria">{p.etichetta}</p>
      <H className="prodotto-nome">{nomeScritto}</H>

      {p.segnaposto ? (
        <p className="prodotto-per-chi">
          <Segnaposto>{p.segnaposto}</Segnaposto>
        </p>
      ) : (
        <>
          <p className="prodotto-per-chi">{p.perChi}</p>
          <div className="prodotto-dati">
            {p.puntiChiave.length > 0 && (
              <ul className="prodotto-punti">
                {p.puntiChiave.slice(0, 3).map((punto) => (
                  <li key={punto}>{punto}</li>
                ))}
              </ul>
            )}
            {p.prezzoSito && <Prezzo p={p.prezzoSito} className="prodotto-prezzo" suRichiesta={testi.suRichiesta} />}
          </div>

          <div className="prodotto-riga-scheda">
            {p.schedaTecnica.length > 0 && (
              <details className="prodotto-scheda">
                <summary onClick={(e) => apriChiudi(e, ".prodotto-scheda-corpo")}>
                  {testi.scheda}
                  <span className="segno" aria-hidden="true" />
                </summary>
                <div className="prodotto-scheda-corpo">
                  <ul>
                    {p.schedaTecnica.map((riga) => (
                      <li key={riga}>{riga}</li>
                    ))}
                  </ul>
                </div>
              </details>
            )}
          </div>

          <div className="prodotto-azione">
            <Button href={linkInformazioni(p)} variante="secondary" piena freccia aria-label={`Chiedi informazioni su ${p.nome}`}>
              {testi.pulsante}
            </Button>
          </div>
        </>
      )}
    </article>
  );
}
