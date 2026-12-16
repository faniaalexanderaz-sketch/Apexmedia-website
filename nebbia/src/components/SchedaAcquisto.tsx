"use client";
// Scelta del formato e acquisto nella scheda prodotto.
import { useState } from "react";
import { FORMATI, type Formato } from "@data/profumi";
import { euro } from "@/lib/conti";
import { Aggiungi } from "./Aggiungi";

export function SchedaAcquisto({ slug, nome }: { slug: string; nome: string }) {
  const [formato, setFormato] = useState<Formato>("50");
  const f = FORMATI.find((x) => x.id === formato)!;
  return (
    <div>
      <fieldset className="formati">
        <legend>Scegli il formato</legend>
        {FORMATI.map((x) => (
          <label key={x.id} className="formato">
            <input type="radio" name="formato" value={x.id} checked={formato === x.id} onChange={() => setFormato(x.id)} />
            <span>
              {x.nome}
              <small>{x.nota}</small>
            </span>
            <span>{euro(x.prezzo)}</span>
          </label>
        ))}
      </fieldset>
      <p className="nota-demo" style={{ textAlign: "left", marginTop: "0.8rem" }}>
        Spedizione gratuita sopra 80 €. Consegna in 2–4 giorni lavorativi, o ritiro in bottega.
      </p>
      <div className="barra-acquisto">
        <Aggiungi slug={slug} formato={formato} sorgente="flacone-scheda" etichetta={nome}>
          <span>Aggiungi {f.nome}</span>
          <span>{euro(f.prezzo)}</span>
        </Aggiungi>
      </div>
    </div>
  );
}
