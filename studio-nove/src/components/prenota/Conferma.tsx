"use client";

import { useState } from "react";
import { servizio } from "@data/servizi";
import { stylist } from "@data/stylist";
import { ORE_CANCELLAZIONE } from "@data/orari";
import { SALONE } from "@data/salone";
import { oreA, type Prenotazione } from "@/lib/agenda";
import { scaricaIcs } from "@/lib/ics";
import { aggiungiGiorni, dataLunga, hhmm, oraRoma } from "@/lib/tempo";
import { durataTesto, euro, useStato } from "../Stato";
import { Timeline } from "./Timeline";

export function Conferma({ p, onNuova, onChiudi }: { p: Prenotazione; onNuova: () => void; onChiudi: () => void }) {
  const { cancellaPrenotazione } = useStato();
  const [gestisci, setGestisci] = useState(false);
  const [cancellata, setCancellata] = useState(false);
  const totale = p.fasi.reduce((t, f) => t + f.min, 0);
  const ore = oreA(p.data, p.inizio, oraRoma());
  const gratis = ore >= ORE_CANCELLAZIONE;
  const nome = stylist(p.stylist)?.nome.split(" ")[0];

  if (cancellata)
    return (
      <div className="passo conferma">
        <h2 tabIndex={-1} className="passo-titolo">
          Appuntamento cancellato.
        </h2>
        <p className="passo-sotto">L&apos;orario è di nuovo libero per qualcun altro. Nessun costo.</p>
        <button className="bottone bottone--rame" onClick={onNuova}>
          Prenota un altro orario
        </button>
      </div>
    );

  return (
    <div className="passo conferma">
      <h2 tabIndex={-1} className="passo-titolo">
        Ci vediamo {dataLunga(p.data)}.
      </h2>
      <p className="conferma-codice">
        <span className="etichetta">Codice</span>
        <span className="conferma-codice-n">{p.codice}</span>
      </p>
      <p className="riepilogo-cosa">{p.servizi.map((id) => servizio(id).nome).join(" + ")}</p>
      <p className="riepilogo-quando">
        {hhmm(p.inizio)}–{hhmm(p.inizio + totale)} ({durataTesto(totale)}) con {nome} · {p.servizi.some((id) => servizio(id).daPreventivo) ? "da " : ""}
        {euro(p.prezzo)}
      </p>
      <Timeline fasi={p.fasi} inizio={p.inizio} />
      {p.test && (
        <p className="riepilogo-test">
          Test di sensibilità: {dataLunga(p.test.data)} alle {hhmm(p.test.inizio)}, 10 minuti.
        </p>
      )}
      <p className="passo-sotto">
        {SALONE.via}, {SALONE.citta}. Arriva cinque minuti prima.
      </p>
      <div className="conferma-azioni">
        <button className="bottone bottone--rame" onClick={() => scaricaIcs(p)}>
          Aggiungi al calendario (.ics)
        </button>
        <button className="link" aria-expanded={gestisci} onClick={() => setGestisci((g) => !g)}>
          Sposta o cancella
        </button>
      </div>
      {gestisci && (
        <div className="gestisci">
          {gratis ? (
            <>
              <p>
                Mancano più di {ORE_CANCELLAZIONE} ore: puoi spostarlo o cancellarlo gratis fino a {dataLunga(aggiungiGiorni(p.data, -1))} alle {hhmm(p.inizio)}.
              </p>
              <div className="conferma-azioni">
                <button
                  className="bottone bottone--linea"
                  onClick={() => {
                    cancellaPrenotazione(p.codice);
                    onNuova();
                  }}
                >
                  Sposta: scegli un altro orario
                </button>
                <button
                  className="bottone bottone--linea"
                  onClick={() => {
                    cancellaPrenotazione(p.codice);
                    setCancellata(true);
                  }}
                >
                  Cancella l&apos;appuntamento
                </button>
              </div>
            </>
          ) : (
            <p>
              Mancano meno di {ORE_CANCELLAZIONE} ore: online non si può più spostare. Chiamaci al <a href={`tel:${SALONE.telefonoLink}`}>{SALONE.telefono}</a> e troviamo una soluzione.
            </p>
          )}
        </div>
      )}
      <p className="demo-nota">Demo: nessuna prenotazione è stata inviata. L&apos;orario resta occupato solo in questo browser.</p>
      <button className="link" onClick={onChiudi}>
        Torna al sito
      </button>
    </div>
  );
}
