"use client";
import { useState } from "react";
import { chiedi, nuovaChiave, type ErroreApi } from "@/lib/client";
import { nomeLocale } from "@/data/locali";
import { useDemo } from "./Contesto";

export function Numero({ valore, nome, grande, nota }: { valore: string | null; nome: string; grande?: boolean; nota?: string }) {
  return <div className={`numero${grande ? " grande" : ""}`}><strong>{valore ?? "…"}</strong><span>{nome}{nota && <small>{nota}</small>}</span></div>;
}
export function Attesa({ errore, righe = 6 }: { errore: string | null; righe?: number }) {
  if (errore) return <p className="vuoto" role="alert">{errore}</p>;
  return <div className="attesa" aria-label="Sto leggendo i dati" role="status">{Array.from({ length: righe }, (_, i) => <i key={i} />)}</div>;
}
export const telefono = (t: string) => (t.startsWith("000") ? `${t.slice(0, 3)} ${t.slice(3, 6)} ${t.slice(6)}` : `${t.slice(0, 3)} ${t.slice(3, 6)} ${t.slice(6)}`);

/** Segna la visita e per 6 secondi lascia annullare */
export function useVisita(dopo?: (petali: number, prima: number) => void) {
  const { avvisa, tocca } = useDemo();
  const [fa, setFa] = useState<string | null>(null);
  const segna = async (c: { id: string; nome: string; petali: number }, locale: string) => {
    if (fa) return;
    setFa(c.id);
    try {
      const r = await chiedi<{ visita: string; petali: number }>(`/api/clienti/${c.id}/visita`, { metodo: "POST", corpo: { locale, chiave: nuovaChiave() } });
      dopo?.(r.petali, c.petali);
      tocca();
      const piena = r.petali === 8 && c.petali < 8;
      avvisa(piena ? `Ottavo petalo per ${c.nome}: premio da ritirare` : `Visita segnata per ${c.nome}, ${nomeLocale(locale)}`, "ok", {
        nome: "Annulla",
        fai: async () => {
          try {
            const t = await chiedi<{ petali: number }>(`/api/clienti/${c.id}/visita`, { metodo: "DELETE", corpo: { visita: r.visita } });
            dopo?.(t.petali, r.petali);
            tocca();
            avvisa("Visita annullata");
          } catch (e) {
            avvisa((e as ErroreApi).message, "errore");
          }
        },
      }, 6000);
    } catch (e) {
      avvisa((e as ErroreApi).message, "errore");
    }
    setFa(null);
  };
  return { segna, fa };
}

export const euroDaTesto = (t: string): number | null => {
  const s = t.trim().replace(/[€\s]/g, "");
  if (!s) return 0;
  const n = s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : /^\d{1,3}(\.\d{3})+$/.test(s) ? s.replace(/\./g, "") : s;
  return /^\d+(\.\d{1,2})?$/.test(n) ? Math.round(Number(n) * 100) : null;
};
export const testoDaEuro = (c: number) => (c % 100 ? (c / 100).toFixed(2).replace(".", ",") : String(c / 100));
