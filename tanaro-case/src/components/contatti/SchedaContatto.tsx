"use client";

import { Check, FileImage, FileText, Mail, MessageCircle, Phone, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { MatchImmobili } from "@/components/match/ListaMatch";
import { AvatarAgente, AvatarContatto } from "@/components/ui/Avatar";
import { Conferma } from "@/components/ui/Finestra";
import { Segmenti } from "@/components/ui/Segmenti";
import { toastAnnulla } from "@/components/ui/Toast";
import { dataBreve, giorniTra, oggi, ora, relativo } from "@/lib/date";
import { euro } from "@/lib/formato";
import { addActivity, completeNextAction, deleteContacts, getActivities, getAgent, getProperty, matchForContact, nomeCompleto, setNextAction, updateContact, updateCriteria } from "@/lib/repo";
import { useDati } from "@/lib/store";
import type { Criteri, IdAgente, StatoContatto, TipoAttivita } from "@/lib/tipi";
import { linkWa } from "@/lib/whatsapp";
import { apriImmobile, useUI } from "@/lib/ui";
import { ATTIVITA, STATO_NOME, TIPO_NOME } from "./etichette";
import { EditorCriteri } from "./EditorCriteri";

function Sezione({ titolo, azione, children }: { titolo: React.ReactNode; azione?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="border-t border-linea px-5 py-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="etichetta">{titolo}</h3>
        {azione}
      </div>
      {children}
    </section>
  );
}

export function SchedaContatto({ id }: { id: string }) {
  const d = useDati()!;
  const agenteUI = useUI((s) => s.agente)!;
  const c = d.contatti.find((x) => x.id === id);
  const [bozza, setBozza] = useState<Criteri | null>(c?.criteri ?? null);
  const [elimina, setElimina] = useState(false);
  const [nota, setNota] = useState({ tipo: "chiamata" as TipoAttivita, testo: "" });
  const [azione, setAzione] = useState({ testo: c?.prossimaAzione?.testo ?? "", data: c?.prossimaAzione?.data ?? oggi() });
  const criteri = bozza ?? c?.criteri ?? null;
  const match = useMemo(() => (c && criteri ? matchForContact(d, c.id, criteri) : []), [d, c, criteri]);
  if (!c) return <p className="p-6 text-carbone-2">Questo contatto non c&apos;è più: forse è stato eliminato.</p>;

  const modificato = bozza && JSON.stringify(bozza) !== JSON.stringify(c.criteri);
  const attivita = getActivities(d, c.id);
  const agente = getAgent(d, c.agenteId);
  const acquirente = c.tipo === "acquirente" || c.tipo === "inquilino";
  const immobiliSuoi = d.immobili.filter((i) => i.proprietarioId === c.id);
  const ritardo = c.prossimaAzione && c.prossimaAzione.data < oggi();

  return (
    <article>
      <header className="px-5 pb-5 pt-4">
        <div className="flex items-start gap-3">
          <AvatarContatto nome={c.nome} cognome={c.cognome} size={48} />
          <div className="min-w-0 flex-1">
            <h2 className="serif text-[1.7rem] leading-tight">{nomeCompleto(c)}</h2>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-carbone-2">
              <span className="font-semibold text-carbone">{TIPO_NOME[c.tipo]}</span>·<span>da {c.fonte}</span>·<span>dal {dataBreve(c.creatoIl.slice(0, 10))}</span>
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <a className="btn btn-linea btn-s" href={`tel:${c.telefono.replace(/\s/g, "")}`} onClick={() => addActivity({ contattoId: c.id, tipo: "chiamata", testo: "Chiamata in uscita.", agenteId: agenteUI })}><Phone size={15} /> <span className="num">{c.telefono}</span></a>
          <a className="btn btn-linea btn-s" href={linkWa(c.telefono, `Buongiorno ${c.nome}, sono ${getAgent(d, agenteUI).nome} di Tanaro Case.`)} target="_blank" rel="noopener"><MessageCircle size={15} /> WhatsApp</a>
          {c.email && <a className="btn btn-linea btn-s" href={`mailto:${c.email}`}><Mail size={15} /> Email</a>}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="block">
            <span className="etichetta">Stato</span>
            <select className="campo mt-1" value={c.stato} onChange={(e) => { updateContact(c.id, { stato: e.target.value as StatoContatto }); toastAnnulla(`Stato: ${STATO_NOME[e.target.value as StatoContatto]}`); }}>
              {Object.entries(STATO_NOME).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="etichetta">Agente</span>
            <span className="relative mt-1 block">
              <select className="campo pl-10" value={c.agenteId} onChange={(e) => { updateContact(c.id, { agenteId: e.target.value as IdAgente }); toastAnnulla(`Assegnato a ${getAgent(d, e.target.value as IdAgente).nome}`); }}>
                {d.agenti.map((a) => <option key={a.id} value={a.id}>{a.nome} {a.cognome}</option>)}
              </select>
              <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2"><AvatarAgente agente={agente} size={22} /></span>
            </span>
          </label>
        </div>
      </header>

      <Sezione titolo="Prossima azione">
        <div className={`rounded-[var(--radius-m)] border p-3 ${ritardo ? "border-no/40 bg-no-velo/50" : "border-linea bg-white"}`}>
          <div className="flex flex-wrap gap-2">
            <input className="campo min-w-0 flex-[2_1_200px]" value={azione.testo} onChange={(e) => setAzione({ ...azione, testo: e.target.value })} placeholder="Es. richiamare per fissare la visita" aria-label="Cosa fare" />
            <input type="date" className="campo num w-auto flex-[1_1_140px]" value={azione.data} onChange={(e) => setAzione({ ...azione, data: e.target.value })} aria-label="Quando" />
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p className={`text-sm ${ritardo ? "font-semibold text-no-testo" : "text-carbone-2"}`}>
              {c.prossimaAzione ? (ritardo ? `In ritardo di ${giorniTra(c.prossimaAzione.data, oggi())} giorni` : `Scade ${relativo(c.prossimaAzione.data)}`) : "Nessuna azione in programma."}
            </p>
            <div className="flex gap-2">
              {c.prossimaAzione && <button className="btn btn-linea btn-s" onClick={() => { completeNextAction(c.id, agenteUI); setAzione({ testo: "", data: oggi() }); toastAnnulla("Azione segnata come fatta"); }}><Check size={15} /> Fatto</button>}
              <button className="btn btn-pieno btn-s" disabled={!azione.testo.trim()} onClick={() => { setNextAction(c.id, azione.testo.trim(), azione.data); toastAnnulla(`Prossima azione: ${relativo(azione.data)}`); }}>Salva azione</button>
            </div>
          </div>
        </div>
      </Sezione>

      {acquirente && criteri && (
        <>
          <Sezione
            titolo={`Cosa cerca · ${criteri.contratto === "affitto" ? "affitto" : "acquisto"}`}
            azione={modificato ? (
              <span className="flex gap-1.5">
                <button className="btn btn-vuoto btn-s" onClick={() => setBozza(c.criteri)}>Annulla</button>
                <button className="btn btn-azione btn-s" onClick={() => { updateCriteria(c.id, bozza!); toastAnnulla("Criteri salvati, match aggiornati"); }}>Salva criteri</button>
              </span>
            ) : null}
          >
            <EditorCriteri criteri={criteri} onCambia={setBozza} />
          </Sezione>
          <Sezione titolo={<span aria-live="polite">{match.length === 1 ? "1 immobile adatto" : `${match.length} immobili adatti`}{modificato ? " (anteprima)" : ""}</span>}>
            <MatchImmobili lista={match} vuoto={`Nessun immobile sopra il 60% con questi criteri. Prova ad allargare la zona o il budget: oggi il più vicino costa ${euro(Math.min(...d.immobili.filter((i) => i.contratto === criteri.contratto && i.stato === "disponibile").map((i) => i.prezzo)))}.`} />
          </Sezione>
        </>
      )}

      {immobiliSuoi.length > 0 && (
        <Sezione titolo={c.tipo === "venditore" ? "Immobile in vendita" : "Immobili in affitto"}>
          <ul className="space-y-1">
            {immobiliSuoi.map((i) => (
              <li key={i.id}><button onClick={() => apriImmobile(i.id)} className="flex min-h-11 w-full items-center justify-between rounded-[var(--radius-s)] border border-linea bg-white px-3 text-left hover:border-linea-forte"><span className="indirizzo">{i.indirizzo} <span className="quartiere text-carbone-2">{i.zona}</span></span><span className="num text-sm text-carbone-2">{i.rif}</span></button></li>
            ))}
          </ul>
        </Sezione>
      )}

      <Sezione titolo="Attività">
        <form
          className="mb-4 rounded-[var(--radius-m)] border border-linea bg-white p-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!nota.testo.trim()) return;
            addActivity({ contattoId: c.id, tipo: nota.tipo, testo: nota.testo.trim(), agenteId: agenteUI });
            setNota({ ...nota, testo: "" });
            toastAnnulla(`${ATTIVITA[nota.tipo].nome} aggiunta alla timeline`);
          }}
        >
          <Segmenti<TipoAttivita> etichetta="Tipo di attività" piccolo valore={nota.tipo} onCambia={(t) => setNota({ ...nota, tipo: t })} opzioni={(["chiamata", "email", "whatsapp", "nota"] as TipoAttivita[]).map((t) => ({ valore: t, label: ATTIVITA[t].nome }))} />
          <div className="mt-2 flex gap-2">
            <input className="campo" value={nota.testo} onChange={(e) => setNota({ ...nota, testo: e.target.value })} placeholder="Com'è andata?" aria-label="Descrizione dell'attività" />
            <button className="btn btn-pieno" disabled={!nota.testo.trim()}><Plus size={16} /> Aggiungi</button>
          </div>
        </form>
        <ol className="relative space-y-4 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-linea">
          {attivita.map((a) => {
            const I = ATTIVITA[a.tipo].icona;
            const imm = a.immobileId ? getProperty(d, a.immobileId) : undefined;
            const futuro = a.data.slice(0, 10) > oggi();
            return (
              <li key={a.id} className="relative flex gap-3">
                <span className={`relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full ring-4 ring-carta ${a.tipo === "proposta" ? "bg-albicocca-velo text-carbone" : a.tipo === "visita" ? "bg-petrolio-velo text-petrolio" : "bg-pietra text-carbone-2"}`}><I size={15} aria-hidden /></span>
                <div className="min-w-0 flex-1 pt-1">
                  <p className="text-[0.82rem] text-carbone-3"><span className="font-semibold text-carbone-2">{ATTIVITA[a.tipo].nome}</span> · <span className="num">{relativo(a.data.slice(0, 10))}, {ora(a.data)}</span>{futuro && " · in programma"} · {getAgent(d, a.agenteId).nome}</p>
                  <p className="mt-0.5 text-[0.93rem]">{a.testo}</p>
                  {imm && <button className="mt-0.5 text-sm font-semibold text-petrolio underline decoration-petrolio/30 underline-offset-2 hover:decoration-petrolio" onClick={() => apriImmobile(imm.id)}>{imm.indirizzo}</button>}
                </div>
              </li>
            );
          })}
        </ol>
      </Sezione>

      <Sezione titolo={`Documenti · ${c.documenti.length}`}>
        {c.documenti.length ? (
          <ul className="grid gap-2 sm:grid-cols-2">
            {c.documenti.map((x) => (
              <li key={x.id} className="flex items-center gap-3 rounded-[var(--radius-s)] border border-linea bg-white px-3 py-2">
                {x.tipo === "pdf" ? <FileText size={18} className="text-petrolio" aria-hidden /> : <FileImage size={18} className="text-petrolio" aria-hidden />}
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{x.nome}</span><span className="num text-xs text-carbone-3">{x.peso} · {dataBreve(x.caricatoIl)}</span></span>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-carbone-2">Nessun documento. Per i venditori servono visura, APE e planimetria catastale prima di pubblicare.</p>}
      </Sezione>

      {c.note && <Sezione titolo="Note"><p className="text-[0.93rem] text-carbone-2">{c.note}</p></Sezione>}

      <section className="border-t border-linea px-5 py-5">
        <button className="btn btn-vuoto btn-s text-no-testo hover:bg-no-velo" onClick={() => setElimina(true)}><Trash2 size={15} /> Elimina contatto</button>
      </section>
      <Conferma
        aperta={elimina}
        onChiudi={() => setElimina(false)}
        titolo={`Eliminare ${nomeCompleto(c)}?`}
        testo="Spariscono anche le sue attività, visite e trattative. Potrai annullare subito dopo dal messaggio in basso."
        azione="Elimina contatto"
        onConferma={() => { setElimina(false); useUI.getState().chiudi(); deleteContacts([c.id]); toastAnnulla(`${nomeCompleto(c)} eliminato`); }}
      />
    </article>
  );
}
