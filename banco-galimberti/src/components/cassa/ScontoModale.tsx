"use client";

import { useEffect, useState } from "react";
import { Modale } from "@/components/ui/Modale";
import { Bottone } from "@/components/ui/Bottone";
import { Tastierino, digitaEuro } from "./Tastierino";
import { importoSconto } from "@/lib/fiscal/calcoli";
import { euro, leggiEuro } from "@/lib/fiscal/importi";
import type { Sconto } from "@/lib/tipi";

export function ScontoModale({ aperta, titolo, base, attuale, chiudi, conferma }: { aperta: boolean; titolo: string; base: number; attuale?: Sconto; chiudi: () => void; conferma: (s?: Sconto) => void }) {
  const [tipo, setTipo] = useState<Sconto["tipo"]>("perc");
  const [v, setV] = useState("");
  useEffect(() => {
    if (!aperta) return;
    setTipo(attuale?.tipo ?? "perc");
    setV(attuale ? (attuale.tipo === "perc" ? String(attuale.valore) : String(attuale.valore / 100).replace(".", ",")) : "");
  }, [aperta, attuale]);
  const sconto: Sconto | undefined = tipo === "perc" ? (Number(v.replace(",", ".")) ? { tipo, valore: Math.min(100, Math.round(Number(v.replace(",", ".")))) } : undefined) : leggiEuro(v) ? { tipo, valore: leggiEuro(v)! } : undefined;
  const importo = importoSconto(base, sconto);
  const troppo = tipo === "euro" && (leggiEuro(v) ?? 0) > base;
  return (
    <Modale
      aperta={aperta}
      chiudi={chiudi}
      titolo={titolo}
      larghezza={420}
      piede={
        <>
          {attuale && <Bottone variante="pericolo" taglia="l" onClick={() => conferma(undefined)} className="mr-auto">Togli sconto</Bottone>}
          <Bottone variante="quieto" taglia="l" onClick={chiudi}>Annulla</Bottone>
          <Bottone variante="primario" taglia="l" disabled={!sconto || troppo} onClick={() => conferma(sconto)}>Applica sconto</Bottone>
        </>
      }
    >
      <div role="radiogroup" aria-label="Tipo di sconto" className="grid grid-cols-2 gap-2">
        {(["perc", "euro"] as const).map((t) => (
          <button key={t} role="radio" aria-checked={tipo === t} onClick={() => { setTipo(t); setV(""); }} className={`h-12 rounded-m text-[15px] font-medium ${tipo === t ? "bg-inchiostro text-bianco" : "bg-carta-3"}`}>
            {t === "perc" ? "Percentuale %" : "Importo €"}
          </button>
        ))}
      </div>
      <div className="mt-3 flex items-baseline justify-between rounded-l bg-bianco px-4 py-3 ring-1 ring-riga" aria-live="polite">
        <span className="num text-[36px] font-medium">{v || "0"} {tipo === "perc" ? "%" : "€"}</span>
        <span className="text-right text-[13px] text-grafite">su <span className="num">{euro(base)}</span><br />tolgo <span className="num font-semibold text-nero">{euro(importo)}</span></span>
      </div>
      {troppo && <p className="mt-2 text-[13px] text-rosso-testo">Lo sconto non può superare l&apos;importo ({euro(base)}).</p>}
      {tipo === "perc" && (
        <div className="mt-3 flex gap-2">
          {[5, 10, 15, 20].map((p) => (
            <button key={p} onClick={() => setV(String(p))} className="num h-11 flex-1 rounded-m bg-carta-3 text-[15px] hover:bg-riga">{p}%</button>
          ))}
        </div>
      )}
      <div className="mt-3">
        <Tastierino virgola={tipo === "euro"} premi={(t) => setV((x) => (tipo === "perc" ? (t === "⌫" ? x.slice(0, -1) : (x + t).slice(0, 3)) : digitaEuro(x, t)))} />
      </div>
    </Modale>
  );
}
