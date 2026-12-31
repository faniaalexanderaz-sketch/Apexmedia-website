"use client";
import { useState } from "react";
import { chiedi, type ErroreApi } from "@/lib/client";
import { euro, giornoLungo } from "@/lib/tempo";
import { useDemo } from "./Contesto";
import { euroDaTesto, testoDaEuro } from "./Pezzi";

export type Giorno = { giorno: string; aperto: boolean; dati: { sala: number; asporto: number; consegne: number } | null };
const CAMPI = [["sala", "Sala"], ["asporto", "Asporto"], ["consegne", "Consegne"]] as const;

/** Si apre sotto la riga del giorno; al posto della riga quando è un incasso già scritto da correggere */
export function ModuloIncasso({ g, locale, fine }: { g: Giorno; locale: string; fine: () => void }) {
  const { avvisa, tocca } = useDemo();
  const [v, setV] = useState({ sala: g.dati ? testoDaEuro(g.dati.sala) : "", asporto: g.dati ? testoDaEuro(g.dati.asporto) : "", consegne: g.dati ? testoDaEuro(g.dati.consegne) : "" });
  const [errore, setErrore] = useState("");
  const [fa, setFa] = useState(false);
  const cent = CAMPI.map(([k]) => euroDaTesto(v[k]));
  const tot = cent.reduce<number>((a, b) => a + (b ?? 0), 0);
  const salva = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cent.some((x) => x === null)) return setErrore("Scrivi solo importi, per esempio 1.250,50.");
    if (!tot) return setErrore("Scrivi almeno un importo.");
    setFa(true);
    try {
      await chiedi(`/api/incassi?locale=${locale}`, { metodo: "POST", corpo: { giorno: g.giorno, sala: cent[0], asporto: cent[1], consegne: cent[2] } });
      avvisa(`Incasso di ${giornoLungo(g.giorno)} salvato`);
      tocca();
      fine();
    } catch (x) {
      setErrore((x as ErroreApi).message);
      setFa(false);
    }
  };
  return (
    <form className="modulo-incasso" onSubmit={salva} noValidate>
      <p className="modulo-titolo">{g.dati ? "Correggi l'incasso di" : "Incasso di"} {giornoLungo(g.giorno)}</p>
      {CAMPI.map(([k, nome], i) => (
        <label key={k} className="campo"><span>{nome}</span>
          <span className="con-euro"><input inputMode="decimal" autoFocus={i === 0} value={v[k]} placeholder="0" onChange={(e) => { setV({ ...v, [k]: e.target.value }); setErrore(""); }} aria-invalid={cent[i] === null || undefined} /><b>€</b></span>
        </label>
      ))}
      <p className="modulo-totale">Totale <strong>{euro(tot)}</strong></p>
      {errore && <p className="errore" role="alert">{errore}</p>}
      <div className="tasti"><button className="tasto" disabled={fa}>{fa ? "Salvo" : "Salva l'incasso"}</button><button type="button" className="tasto linea" onClick={fine}>Annulla</button></div>
    </form>
  );
}
