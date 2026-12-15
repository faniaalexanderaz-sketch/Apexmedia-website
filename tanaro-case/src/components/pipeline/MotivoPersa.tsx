"use client";

import { useEffect, useState } from "react";
import { Finestra } from "@/components/ui/Finestra";
import { MOTIVI_PERSA, type MotivoPersa } from "@/lib/tipi";

/** Una trattativa persa richiede il motivo: serve a capire dove si perdono i clienti. */
export function MotivoPersaFinestra({ aperta, onChiudi, onConferma }: { aperta: boolean; onChiudi: () => void; onConferma: (m: MotivoPersa, nota: string) => void }) {
  const [motivo, setMotivo] = useState<MotivoPersa | "">("");
  const [nota, setNota] = useState("");
  const [errore, setErrore] = useState(false);
  useEffect(() => { if (aperta) { setMotivo(""); setNota(""); setErrore(false); } }, [aperta]);
  return (
    <Finestra aperta={aperta} onChiudi={onChiudi} titolo="Perché è persa?" sottotitolo="Il motivo è obbligatorio: finisce nei numeri dell'agenzia." larghezza={460}
      piede={<><button className="btn btn-linea" onClick={onChiudi}>Annulla</button><button className="btn btn-pericolo" onClick={() => (motivo ? onConferma(motivo, nota.trim()) : setErrore(true))}>Segna come persa</button></>}
    >
      <fieldset aria-describedby={errore ? "err-motivo" : undefined}>
        <legend className="sr-only">Motivo</legend>
        <div className="grid gap-1.5">
          {MOTIVI_PERSA.map((m) => (
            <label key={m} className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-[var(--radius-s)] border px-3 ${motivo === m ? "border-petrolio bg-petrolio-velo" : "border-linea bg-white hover:border-linea-forte"}`}>
              <input type="radio" name="motivo" value={m} checked={motivo === m} onChange={() => { setMotivo(m); setErrore(false); }} className="accent-[var(--color-petrolio)]" data-autofocus={m === MOTIVI_PERSA[0] ? true : undefined} />
              {m}
            </label>
          ))}
        </div>
      </fieldset>
      {errore && <p id="err-motivo" className="mt-2 text-sm font-medium text-no-testo">Scegli un motivo per continuare.</p>}
      <label className="mt-3 block text-sm font-semibold text-carbone-2" htmlFor="nota-persa">Nota (facoltativa)</label>
      <input id="nota-persa" className="campo mt-1" value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Es. ha preso una casa in via Dante con un'altra agenzia" />
    </Finestra>
  );
}
