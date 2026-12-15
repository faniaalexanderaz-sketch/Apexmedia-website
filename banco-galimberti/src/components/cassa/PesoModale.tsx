"use client";

// Inserimento del peso: grammi dal tastierino o lettura dalla bilancia (simulata), prezzo calcolato live.

import { Scales } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { Modale } from "@/components/ui/Modale";
import { Bottone } from "@/components/ui/Bottone";
import { Tastierino } from "./Tastierino";
import { lordoRigaBanco } from "@/lib/fiscal/calcoli";
import { cifre, euro } from "@/lib/fiscal/importi";
import type { Articolo } from "@/lib/tipi";

export function prezzoEtichetta(a: Pick<Articolo, "unita" | "prezzo" | "reparto">) {
  if (a.unita === "pezzo") return { valore: cifre(a.prezzo), unita: "€" };
  // Salumi e formaggi si chiedono "a etti": si mostra il prezzo all'etto, come sul cartellino in vetrina.
  if (a.reparto === "salumeria" || a.reparto === "formaggi") return { valore: cifre(Math.round(a.prezzo / 10)), unita: "€/etto" };
  return { valore: cifre(a.prezzo), unita: "€/kg" };
}

const RAPIDI = [100, 150, 200, 250, 300, 500];

export function PesoModale({ articolo, iniziale, chiudi, conferma }: { articolo: Articolo | null; iniziale?: number; chiudi: () => void; conferma: (grammi: number) => void }) {
  const [g, setG] = useState("");
  const [lettura, setLettura] = useState(false);
  const timer = useRef<number[]>([]);
  useEffect(() => {
    setG(iniziale ? String(iniziale) : "");
    const t = timer.current;
    return () => t.forEach(clearTimeout);
  }, [articolo, iniziale]);
  const grammi = Number(g || 0);
  const ok = grammi > 0 && grammi <= 20000;
  const leggiBilancia = () => {
    // Bilancia simulata: il numero oscilla e si stabilizza, come quando si appoggia la carta sul piatto.
    const finale = 80 + Math.round(Math.random() * 320);
    setLettura(true);
    const passi = [0.55, 0.92, 1.07, 0.98, 1.01, 1];
    passi.forEach((f, i) => timer.current.push(window.setTimeout(() => {
      setG(String(Math.round(finale * f)));
      if (i === passi.length - 1) setLettura(false);
    }, 90 * (i + 1))));
  };
  const invia = () => ok && conferma(grammi);
  return (
    <Modale
      aperta={!!articolo}
      chiudi={chiudi}
      titolo={articolo ? articolo.nome : "Peso"}
      larghezza={440}
      piede={
        <>
          <Bottone taglia="l" variante="quieto" onClick={chiudi}>Annulla</Bottone>
          <Bottone taglia="l" variante="primario" disabled={!ok || lettura} onClick={invia} className="min-w-40">
            {iniziale ? "Aggiorna peso" : "Aggiungi"}
          </Bottone>
        </>
      }
    >
      {articolo && (
        <form onSubmit={(e) => { e.preventDefault(); invia(); }}>
          <p className="occhiello">{prezzoEtichetta(articolo).valore} {prezzoEtichetta(articolo).unita} · {cifre(articolo.prezzo)} €/kg · IVA {articolo.aliquota}%</p>
          <div className="mt-3 flex items-end justify-between gap-3 rounded-l bg-bianco px-4 py-3 ring-1 ring-riga" aria-live="polite">
            <label className="flex-1">
              <span className="sr-only">Grammi</span>
              <input
                inputMode="numeric"
                value={g}
                onChange={(e) => setG(e.target.value.replace(/\D/g, "").slice(0, 5))}
                className="num w-full bg-transparent text-[44px] font-medium leading-none outline-none"
                placeholder="0"
                data-autofocus
              />
              <span className="text-[13px] text-grafite">grammi</span>
            </label>
            <div className="text-right">
              <span className="block text-[12px] text-grafite">Prezzo</span>
              <span className="num text-[26px] font-semibold text-inchiostro">{euro(lordoRigaBanco({ unita: "peso", quantita: grammi, prezzo: articolo.prezzo }))}</span>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {RAPIDI.map((r) => (
              <button type="button" key={r} onClick={() => setG(String(r))} className="num h-11 rounded-m bg-carta-3 px-3.5 text-[14px] hover:bg-riga">
                {r} g
              </button>
            ))}
          </div>
          <Bottone className="mt-3 w-full" taglia="l" icona={<Scales size={22} />} onClick={leggiBilancia} disabled={lettura}>
            {lettura ? "Lettura in corso…" : "Leggi dalla bilancia"}
          </Bottone>
          <div className="mt-3">
            <Tastierino virgola={false} doppioZero premi={(t) => setG((v) => (t === "⌫" ? v.slice(0, -1) : (v + t).replace(/^0+/, "").slice(0, 5)))} />
          </div>
        </form>
      )}
    </Modale>
  );
}
