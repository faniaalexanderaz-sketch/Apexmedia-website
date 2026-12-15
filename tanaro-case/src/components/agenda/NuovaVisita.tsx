"use client";

import { TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";
import { Campo } from "@/components/ui/Campo";
import { Finestra } from "@/components/ui/Finestra";
import { toastAnnulla } from "@/components/ui/Toast";
import { oggi, ora, piuGiorni } from "@/lib/date";
import { createVisit, getAgent, getProperty, isBuyer, matchForProperty, nomeCompleto, visitConflicts } from "@/lib/repo";
import { useDati } from "@/lib/store";
import type { IdAgente } from "@/lib/tipi";
import { useUI } from "@/lib/ui";

type Props = { aperta: boolean; onChiudi: () => void; immobileId?: string; contattoId?: string; inizio?: string; durata?: number; agenteId?: IdAgente };

/** Nuova visita: immobile, cliente, giorno e ora. I conflitti (stesso agente o stessa casa) si vedono prima di salvare. */
export function NuovaVisita({ aperta, onChiudi, immobileId, contattoId, inizio, durata, agenteId }: Props) {
  const d = useDati()!;
  const io = useUI((s) => s.agente)!;
  const [f, setF] = useState({ immobileId: "", contattoId: "", giorno: oggi(), ora: "10:00", durata: 45 });
  useEffect(() => {
    if (!aperta) return;
    const imm = immobileId ?? d.immobili.find((i) => i.stato !== "venduto")!.id;
    const primo = contattoId ?? matchForProperty(d, imm)[0]?.contatto.id ?? d.contatti.find(isBuyer)!.id;
    setF({ immobileId: imm, contattoId: primo, giorno: inizio?.slice(0, 10) ?? piuGiorni(oggi(), 1), ora: inizio?.slice(11, 16) ?? "10:00", durata: durata ?? 45 });
  }, [aperta, immobileId, contattoId, inizio, durata, d]);

  const imm = getProperty(d, f.immobileId);
  const agente = agenteId ?? imm?.agenteId ?? io;
  const conflitti = imm ? visitConflicts(d, { id: "", agenteId: agente, immobileId: imm.id, inizio: `${f.giorno}T${f.ora}`, durata: f.durata }) : [];
  const compatibili = imm ? matchForProperty(d, imm.id, 0) : [];
  const compatibiliIds = new Set(compatibili.map((m) => m.contatto.id));
  const altri = d.contatti.filter((c) => isBuyer(c) && !compatibiliIds.has(c.id));

  const salva = () => {
    if (!imm) return;
    createVisit({ immobileId: imm.id, contattoId: f.contattoId, agenteId: agente, inizio: `${f.giorno}T${f.ora}`, durata: f.durata });
    toastAnnulla(`Visita fissata ${f.giorno === oggi() ? "oggi" : `il ${f.giorno.split("-").reverse().slice(0, 2).join("/")}`} alle ${f.ora}`);
    onChiudi();
  };

  return (
    <Finestra aperta={aperta} onChiudi={onChiudi} titolo="Fissa una visita" sottotitolo={imm ? `Agente: ${getAgent(d, agente).nome} ${getAgent(d, agente).cognome}` : undefined}
      piede={<><button className="btn btn-linea" onClick={onChiudi}>Annulla</button><button className="btn btn-azione" onClick={salva}>{conflitti.length ? "Fissa comunque" : "Fissa visita"}</button></>}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo label="Immobile" className="sm:col-span-2">{(p) => (
          <select {...p} className="campo" value={f.immobileId} onChange={(e) => setF({ ...f, immobileId: e.target.value })}>
            {d.immobili.filter((i) => i.stato !== "venduto").map((i) => <option key={i.id} value={i.id}>{i.indirizzo} · {i.zona} · {i.rif}</option>)}
          </select>
        )}</Campo>
        <Campo label="Cliente" className="sm:col-span-2" aiuto="In alto i più compatibili con questo immobile.">{(p) => (
          <select {...p} className="campo" value={f.contattoId} onChange={(e) => setF({ ...f, contattoId: e.target.value })}>
            <optgroup label="Compatibili">{compatibili.filter((m) => m.match.punteggio >= 50).map((m) => <option key={m.contatto.id} value={m.contatto.id}>{nomeCompleto(m.contatto)} · {m.match.punteggio}%</option>)}</optgroup>
            <optgroup label="Altri acquirenti">{[...compatibili.filter((m) => m.match.punteggio < 50).map((m) => m.contatto), ...altri].map((c) => <option key={c.id} value={c.id}>{nomeCompleto(c)}</option>)}</optgroup>
          </select>
        )}</Campo>
        <Campo label="Giorno">{(p) => <input {...p} type="date" className="campo num" value={f.giorno} onChange={(e) => setF({ ...f, giorno: e.target.value })} />}</Campo>
        <div className="grid grid-cols-2 gap-3">
          <Campo label="Ora">{(p) => <input {...p} type="time" step={900} className="campo num" value={f.ora} onChange={(e) => setF({ ...f, ora: e.target.value })} />}</Campo>
          <Campo label="Durata">{(p) => (
            <select {...p} className="campo" value={f.durata} onChange={(e) => setF({ ...f, durata: Number(e.target.value) })}>
              {[30, 45, 60, 90].map((m) => <option key={m} value={m}>{m} min</option>)}
            </select>
          )}</Campo>
        </div>
      </div>
      {conflitti.length > 0 && (
        <div role="alert" className="mt-4 flex gap-2.5 rounded-[var(--radius-m)] bg-quasi-velo px-3 py-2.5 text-sm text-quasi-testo">
          <TriangleAlert size={17} className="mt-0.5 shrink-0" aria-hidden />
          <div>
            <p className="font-semibold">Si sovrappone a {conflitti.length === 1 ? "un'altra visita" : `${conflitti.length} visite`}</p>
            <ul className="mt-0.5">
              {conflitti.map((v) => <li key={v.id}>{ora(v.inizio)} · {getProperty(d, v.immobileId)?.indirizzo} ({v.agenteId === agente ? `stesso agente` : "stessa casa"})</li>)}
            </ul>
          </div>
        </div>
      )}
    </Finestra>
  );
}
