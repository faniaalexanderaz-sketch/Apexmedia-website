"use client";

import { useState } from "react";
import { MiniaturaImmobile } from "@/components/match/ListaMatch";
import { AvatarAgente, AvatarContatto } from "@/components/ui/Avatar";
import { toastAnnulla } from "@/components/ui/Toast";
import { dataBreve, giorniTra, oggi } from "@/lib/date";
import { euro, percentuale } from "@/lib/formato";
import { provvigioneAcquirente } from "@/lib/provvigioni";
import { dealCommission, getAgent, getContact, getProperty, moveDeal, nomeCompleto } from "@/lib/repo";
import { useDati } from "@/lib/store";
import { FASI, type Fase } from "@/lib/tipi";
import { apriContatto, apriImmobile } from "@/lib/ui";
import { MotivoPersaFinestra } from "./MotivoPersa";
import { FASE_NOME } from "./fasi";

export function SchedaTrattativa({ id }: { id: string }) {
  const d = useDati()!;
  const t = d.trattative.find((x) => x.id === id);
  const [persa, setPersa] = useState(false);
  if (!t) return <p className="p-6 text-carbone-2">Questa trattativa non c&apos;è più.</p>;
  const i = getProperty(d, t.immobileId)!;
  const c = getContact(d, t.contattoId)!;
  const a = getAgent(d, t.agenteId);
  const sconto = ((t.valore - i.prezzo) / i.prezzo) * 100;
  const sposta = (f: Fase) => {
    if (f === "persa") return setPersa(true);
    moveDeal(t.id, f);
    toastAnnulla(`Spostata in ${FASE_NOME[f]}`);
  };
  return (
    <article className="px-5 py-4">
      <h2 className="display text-[1.6rem] leading-tight">{nomeCompleto(c)} <span className="font-medium text-carbone-2">per</span> {i.indirizzo}</h2>
      <p className="mt-2 flex flex-wrap items-center gap-1.5 text-sm text-carbone-2">Trattativa in fase <span className={`chip ${t.fase === "persa" ? "chip-no" : t.fase === "rogito" ? "chip-ok" : "chip-scuro"}`}>{FASE_NOME[t.fase]}</span></p>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="pannello px-3 py-2.5"><p className="text-xs font-semibold text-carbone-2">Valore</p><p className="cifra mt-0.5 text-[1.375rem]">{euro(t.valore)}</p><p className="num text-xs text-carbone-3">{sconto ? `${percentuale(sconto, 1)} sul prezzo` : "al prezzo richiesto"}</p></div>
        <div className="pannello px-3 py-2.5"><p className="text-xs font-semibold text-carbone-2">Provvigione prevista</p><p className="cifra mt-0.5 text-[1.375rem]">{euro(dealCommission(d, t))}</p><p className="num text-xs text-carbone-3">+ IVA · acquirente {euro(i.contratto === "affitto" ? dealCommission(d, t) : provvigioneAcquirente(t.valore, d.impostazioni))}</p></div>
        <div className="pannello px-3 py-2.5"><p className="text-xs font-semibold text-carbone-2">In questa fase</p><p className="cifra mt-0.5 text-[1.375rem]">{giorniTra(t.inFaseDal, oggi())} giorni</p><p className="num text-xs text-carbone-3">aperta il {dataBreve(t.creataIl.slice(0, 10))}</p></div>
      </div>
      {t.fase === "persa" && <p className="mt-3 rounded-[var(--radius-s)] bg-no-velo px-3 py-2 text-sm text-no-testo">Persa: {t.motivoPersa}{t.notaPersa ? ` · ${t.notaPersa}` : ""}</p>}
      <h3 className="etichetta mb-2 mt-6">Sposta in</h3>
      <div className="flex flex-wrap gap-1.5">
        {FASI.map((f) => (
          <button key={f} aria-disabled={f === t.fase} onClick={() => f !== t.fase && sposta(f)} className={`btn btn-s ${f === t.fase ? "btn-pieno cursor-default" : f === "persa" ? "btn-linea text-no-testo" : "btn-linea"}`} aria-pressed={f === t.fase}>{FASE_NOME[f]}</button>
        ))}
      </div>
      <h3 className="etichetta mb-2 mt-6">Collegati</h3>
      <div className="space-y-2">
        <button onClick={() => apriImmobile(i.id)} className="flex w-full items-center gap-3 rounded-[var(--radius-m)] border border-linea bg-white p-2 text-left hover:border-linea-forte">
          <MiniaturaImmobile i={i} className="h-12 w-16 shrink-0" />
          <span><span className="indirizzo block">{i.indirizzo}</span><span className="num text-sm text-carbone-2"><span className="quartiere">{i.zona}</span> · {euro(i.prezzo)} · {i.rif}</span></span>
        </button>
        <button onClick={() => apriContatto(c.id)} className="flex w-full items-center gap-3 rounded-[var(--radius-m)] border border-linea bg-white p-2 text-left hover:border-linea-forte">
          <AvatarContatto nome={c.nome} cognome={c.cognome} size={40} />
          <span><span className="block font-semibold">{nomeCompleto(c)}</span><span className="num text-sm text-carbone-2">{c.telefono}</span></span>
        </button>
        <p className="flex items-center gap-2 pt-1 text-sm text-carbone-2"><AvatarAgente agente={a} size={22} /> {a.nome} {a.cognome}</p>
      </div>
      <MotivoPersaFinestra aperta={persa} onChiudi={() => setPersa(false)} onConferma={(motivo, nota) => { moveDeal(t.id, "persa", { motivo, nota }); setPersa(false); toastAnnulla("Trattativa segnata come persa"); }} />
    </article>
  );
}
