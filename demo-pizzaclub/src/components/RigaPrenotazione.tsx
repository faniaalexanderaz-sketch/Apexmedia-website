"use client";
import { useState } from "react";
import Link from "next/link";
import { chiedi, type ErroreApi } from "@/lib/client";
import type { RigaPrenotazione as Riga } from "@/lib/repo/sala";
import { useDemo } from "./Contesto";
import { Margherita } from "./Margherita";
import { telefono } from "./Pezzi";

export const STATI = { da_confermare: "Da confermare", confermata: "Confermata", arrivati: "Arrivati", non_venuti: "Non venuti", annullata: "Annullata" } as const;
const OCCASIONI: Record<string, string> = { compleanno: "Compleanno", gruppo: "Gruppo", altro: "Occasione speciale" };

export function RigaPrenotazione({ p, conLocale, oggi, conOra }: { p: Riga; conLocale: boolean; oggi: string; conOra?: boolean }) {
  const { avvisa, tocca } = useDemo();
  const [stato, setStato] = useState<keyof typeof STATI | null>(null);
  const [petali, setPetali] = useState<number | null>(null);
  const s = stato ?? p.stato;
  const futura = p.giorno > oggi;
  const cambia = async (nuovo: keyof typeof STATI) => {
    if (nuovo === s) return;
    const prima = s;
    setStato(nuovo);
    try {
      const r = await chiedi<{ petali: number }>(`/api/prenotazioni/${p.id}`, { metodo: "PATCH", corpo: { stato: nuovo } });
      setPetali(r.petali);
      tocca();
      if (nuovo === "arrivati") avvisa(r.petali === 8 ? `${p.nome}: ottavo petalo, premio da ritirare` : `${p.nome}: visita segnata, petali ${r.petali} su 8`);
    } catch (e) {
      setStato(prima);
      avvisa((e as ErroreApi).message, "errore");
    }
  };
  const persone = `${p.persone} ${p.persone === 1 ? "persona" : "persone"}`;
  return (
    <li className={`prenotazione s-${s}${p.nuova ? " nuova" : ""}`}>
      {conOra && <b className="ora">{p.ora}</b>}
      <div className="chi">
        <Link href={`/clienti?cliente=${p.cliente_id}`}>{p.nome}</Link>
        {p.nuova && <em className="arrivata">Appena arrivata</em>}
        <span>{[conLocale && p.locale, telefono(p.telefono), p.occasione && OCCASIONI[p.occasione]].filter(Boolean).join(" · ")}</span>
      </div>
      <p className="quanti"><strong>{persone}</strong>{p.bambini > 0 && <span>di cui {p.bambini} {p.bambini === 1 ? "bambino" : "bambini"}</span>}</p>
      <Margherita petali={petali ?? p.petali} className="mini" />
      <label className={`stato-scelta`}><span className="nascosto">Stato della prenotazione di {p.nome}</span>
        <select value={s} onChange={(e) => cambia(e.target.value as keyof typeof STATI)}>
          {Object.entries(STATI).map(([k, n]) => <option key={k} value={k} disabled={k === "arrivati" && futura}>{n}</option>)}
        </select>
      </label>
      {s === "da_confermare" ? <button className="tasto piccolo" onClick={() => cambia("confermata")}>Conferma</button>
        : s === "confermata" && !futura ? <button className="tasto nero piccolo" onClick={() => cambia("arrivati")}>Arrivati</button>
        : <span className="senza-tasto" />}
    </li>
  );
}
