"use client";

import { Check } from "lucide-react";
import { Segmenti } from "@/components/ui/Segmenti";
import { euro } from "@/lib/formato";
import { CLASSI, ZONE, type ClasseEnergetica, type Criteri, type PreferenzaPiano } from "@/lib/tipi";

function Cursore({ label, valore, min, max, passo, formato, onCambia }: { label: string; valore: number; min: number; max: number; passo: number; formato: (n: number) => string; onCambia: (n: number) => void }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between text-[0.82rem] font-semibold text-carbone-2">
        {label}
        <span className="num text-[0.95rem] text-carbone">{formato(valore)}</span>
      </span>
      <input type="range" min={min} max={max} step={passo} value={valore} onChange={(e) => onCambia(Number(e.target.value))} className="cursore mt-1 w-full" aria-valuetext={formato(valore)} />
    </label>
  );
}

function Interruttore({ label, attivo, onCambia }: { label: string; attivo: boolean; onCambia: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={attivo} onClick={() => onCambia(!attivo)} className={`chip min-h-9 cursor-pointer px-3 text-[0.82rem] ring-1 transition-colors ${attivo ? "bg-petrolio text-white ring-petrolio" : "bg-white text-carbone-2 ring-linea-forte hover:ring-carbone-3"}`}>
      {attivo && <Check size={13} strokeWidth={3} aria-hidden />} {label}
    </button>
  );
}

/** Criteri di ricerca modificabili: ogni cambiamento ricalcola subito i match (anteprima). */
export function EditorCriteri({ criteri, onCambia }: { criteri: Criteri; onCambia: (c: Criteri) => void }) {
  const c = criteri;
  const up = (p: Partial<Criteri>) => onCambia({ ...c, ...p });
  const affitto = c.contratto === "affitto";
  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="mb-2 text-[0.82rem] font-semibold text-carbone-2">Zone</legend>
        <div className="flex flex-wrap gap-1.5">
          {ZONE.map((z) => (
            <Interruttore key={z} label={z} attivo={c.zone.includes(z)} onCambia={(v) => up({ zone: v ? [...c.zone, z] : c.zone.filter((x) => x !== z) })} />
          ))}
        </div>
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        <Cursore label={affitto ? "Canone massimo" : "Budget massimo"} valore={c.budgetMax} min={affitto ? 300 : 50000} max={affitto ? 1200 : 400000} passo={affitto ? 10 : 5000} formato={(n) => (affitto ? `${euro(n)}/mese` : euro(n))} onCambia={(n) => up({ budgetMax: n })} />
        <Cursore label="Superficie minima" valore={c.mqMin} min={0} max={220} passo={5} formato={(n) => (n ? `${n} m²` : "Qualsiasi")} onCambia={(n) => up({ mqMin: n })} />
        <Cursore label="Locali minimi" valore={c.localiMin} min={0} max={6} passo={1} formato={(n) => (n ? `${n}` : "Qualsiasi")} onCambia={(n) => up({ localiMin: n })} />
        <label className="block">
          <span className="text-[0.82rem] font-semibold text-carbone-2">Classe energetica minima</span>
          <select className="campo mt-1" value={c.classeMin ?? ""} onChange={(e) => up({ classeMin: (e.target.value || null) as ClasseEnergetica | null })}>
            <option value="">Non importa</option>
            {CLASSI.map((k) => <option key={k} value={k}>{k} o migliore</option>)}
          </select>
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <div>
          <p className="mb-1.5 text-[0.82rem] font-semibold text-carbone-2" id="lbl-piano">Piano</p>
          <Segmenti<PreferenzaPiano> etichetta="Piano" piccolo valore={c.piano} onCambia={(v) => up({ piano: v })} opzioni={[{ valore: "qualsiasi", label: "Qualsiasi" }, { valore: "noTerra", label: "No piano terra" }, { valore: "alti", label: "Dal 3°" }]} />
        </div>
        <div>
          <p className="mb-1.5 text-[0.82rem] font-semibold text-carbone-2">Indispensabile</p>
          <div className="flex flex-wrap gap-1.5">
            <Interruttore label="Ascensore" attivo={c.ascensore} onCambia={(v) => up({ ascensore: v })} />
            <Interruttore label="Box" attivo={c.box} onCambia={(v) => up({ box: v })} />
            <Interruttore label="Giardino" attivo={c.giardino} onCambia={(v) => up({ giardino: v })} />
          </div>
        </div>
      </div>
    </div>
  );
}
