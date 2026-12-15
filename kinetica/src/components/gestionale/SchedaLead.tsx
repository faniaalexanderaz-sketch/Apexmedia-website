"use client";

import { useEffect, useState } from "react";
import { CORSI } from "@/data/catalogo";
import { dataBreve, oggi, piuGiorni, quando } from "@/lib/date";
import { addActivity, markLeadSeen, nomeFase, setNextAction } from "@/lib/repo";
import { giorniNellaFase, ORDINE_FASI } from "@/lib/calcoli";
import type { Attivita, Fase, Lead } from "@/lib/tipi";
import { linkWhatsApp, messaggioLead } from "@/lib/whatsapp";
import { Finestra } from "@/components/ui/Finestra";
import { Icona, type NomeIcona } from "@/components/ui/Icona";
import { toast } from "@/components/ui/Toast";
import { STILE_FONTE } from "./Crm";

const ICONE: Record<Attivita["tipo"], NomeIcona> = { creato: "persona_piu", chiamata: "telefono", messaggio: "chat", nota: "nota", fase: "freccia" };
const TIPI: { id: "chiamata" | "messaggio" | "nota"; label: string }[] = [
  { id: "chiamata", label: "Chiamata" },
  { id: "messaggio", label: "Messaggio" },
  { id: "nota", label: "Nota" },
];

export function SchedaLead({ lead, firma, onChiudi, onSposta, onIscrivi }: { lead: Lead; firma: string; onChiudi: () => void; onSposta: (f: Fase) => void; onIscrivi: () => void }) {
  const [tipo, setTipo] = useState<"chiamata" | "messaggio" | "nota">("chiamata");
  const [testo, setTesto] = useState("");
  const [azione, setAzione] = useState(lead.prossimaAzione?.testo ?? "");
  const [data, setData] = useState(lead.prossimaAzione?.data ?? piuGiorni(oggi(), 1));
  const [errore, setErrore] = useState("");

  useEffect(() => {
    if (lead.nuovo) markLeadSeen(lead.id);
    setAzione(lead.prossimaAzione?.testo ?? "");
    setData(lead.prossimaAzione?.data ?? piuGiorni(oggi(), 1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lead.id]);

  const chiuso = lead.fase === "iscritto" || lead.fase === "perso";
  const wa = linkWhatsApp(messaggioLead(lead, firma), lead.telefono, lead.telefonoVero);

  const registra = () => {
    if (!testo.trim()) return setErrore("Scrivi cosa è successo, anche in due parole.");
    addActivity(lead.id, tipo, testo);
    setTesto("");
    setErrore("");
    toast(`${TIPI.find((t) => t.id === tipo)!.label} registrata.`);
  };

  return (
    <Finestra
      aperta
      tipo="lato"
      larghezza={560}
      onChiudi={onChiudi}
      titolo={lead.nome}
      sottotitolo={
        <span className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2 py-0.5 text-[0.78rem] font-semibold ${STILE_FONTE[lead.fonte]}`}>{lead.fonte}</span>
          <span>
            {nomeFase(lead.fase)} da <span className="num">{giorniNellaFase(lead)}</span> {giorniNellaFase(lead) === 1 ? "giorno" : "giorni"}
            {lead.motivoPerso ? ` · ${lead.motivoPerso}` : ""}
          </span>
        </span>
      }
    >
      <div className="grid gap-6">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <a href={wa} target="_blank" rel="noopener" className="btn btn-primario" onClick={() => addActivity(lead.id, "messaggio", "Messaggio WhatsApp inviato.")}>
            <Icona nome="chat" size={18} /> Scrivi su WhatsApp
          </a>
          <a href={`tel:${lead.telefono.replace(/\s/g, "")}`} className="btn btn-bordo text-grafite">
            <Icona nome="telefono" size={18} /> <span className="num">{lead.telefono}</span>
          </a>
          {lead.fase !== "iscritto" && (
            <button className="btn btn-azione col-span-2 sm:col-span-1" onClick={onIscrivi}>
              <Icona nome="ok" size={18} /> Segna come iscritto
            </button>
          )}
        </div>
        {!lead.telefonoVero && <p className="-mt-4 text-[0.78rem] text-grafite-3">Contatto finto della demo: WhatsApp si apre col messaggio pronto e scegli tu a chi mandarlo.</p>}

        <dl className="grid grid-cols-[8.5rem_1fr] gap-x-3 gap-y-2 rounded-[var(--radius-m)] bg-gesso p-4 text-[0.92rem]">
          <dt className="text-grafite-2">Obiettivo</dt>
          <dd className="font-medium">{lead.obiettivo}</dd>
          <dt className="text-grafite-2">Corso di interesse</dt>
          <dd>{lead.corsoInteresse ? CORSI[lead.corsoInteresse].nome : "Da capire"}</dd>
          <dt className="text-grafite-2">Giorno preferito</dt>
          <dd>{lead.giornoPreferito ?? "Qualsiasi"}</dd>
          <dt className="text-grafite-2">Arrivato</dt>
          <dd className="num">{quando(lead.creatoIl)}</dd>
        </dl>

        <div>
          <label htmlFor="sposta" className="etichetta">
            Sposta in
          </label>
          <select
            id="sposta"
            className="campo"
            value={lead.fase}
            onChange={(e) => {
              const f = e.target.value as Fase;
              if (f === "iscritto") onIscrivi();
              else onSposta(f);
            }}
          >
            {[...ORDINE_FASI, "perso" as Fase].map((f) => (
              <option key={f} value={f}>
                {nomeFase(f)}
              </option>
            ))}
          </select>
        </div>

        {!chiuso && (
          <section aria-labelledby="pa" className="rounded-[var(--radius-m)] border border-linea p-4">
            <h3 id="pa" className="font-semibold">
              Prossima azione
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_10rem]">
              <label className="sr-only" htmlFor="pa-t">
                Cosa fare
              </label>
              <input id="pa-t" className="campo" placeholder="Es. richiamare dopo le 18" value={azione} onChange={(e) => setAzione(e.target.value)} />
              <label className="sr-only" htmlFor="pa-d">
                Quando
              </label>
              <input id="pa-d" className="campo num" type="date" value={data} onChange={(e) => setData(e.target.value)} />
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                className="btn btn-s btn-scuro"
                onClick={() => {
                  if (!azione.trim()) return toast("Scrivi cosa fare prima di salvare.", "errore");
                  setNextAction(lead.id, { testo: azione.trim(), data });
                  toast(`Prossima azione salvata per ${dataBreve(data)}.`);
                }}
              >
                Salva prossima azione
              </button>
              {lead.prossimaAzione && (
                <button
                  className="btn btn-s btn-quieto"
                  onClick={() => {
                    addActivity(lead.id, "nota", `Fatto: ${lead.prossimaAzione!.testo}.`);
                    setNextAction(lead.id, null);
                    setAzione("");
                    toast("Azione segnata come fatta.");
                  }}
                >
                  <Icona nome="ok" size={16} /> Segna come fatta
                </button>
              )}
            </div>
          </section>
        )}

        <section aria-labelledby="att">
          <h3 id="att" className="font-semibold">
            Registra un&apos;attività
          </h3>
          <div className="mt-3 flex gap-1 rounded-full bg-gesso p-1" role="radiogroup" aria-label="Tipo di attività">
            {TIPI.map((t) => (
              <button key={t.id} role="radio" aria-checked={tipo === t.id} className="chip flex-1 justify-center border-0" onClick={() => setTipo(t.id)}>
                <Icona nome={ICONE[t.id]} size={16} /> {t.label}
              </button>
            ))}
          </div>
          <label htmlFor="att-t" className="sr-only">
            Descrizione
          </label>
          <textarea
            id="att-t"
            className="campo mt-2 min-h-[84px] resize-y"
            placeholder={tipo === "chiamata" ? "Es. non risponde, riprovo domani" : tipo === "messaggio" ? "Es. mandati gli orari della settimana" : "Es. ha un ginocchio operato"}
            value={testo}
            onChange={(e) => setTesto(e.target.value)}
            aria-invalid={!!errore}
          />
          {errore && <p className="errore">{errore}</p>}
          <button className="btn btn-s btn-scuro mt-2" onClick={registra}>
            Registra {TIPI.find((t) => t.id === tipo)!.label.toLowerCase()}
          </button>
        </section>

        <section aria-labelledby="sto">
          <h3 id="sto" className="font-semibold">
            Storico
          </h3>
          <ol className="relative mt-3 grid gap-4 border-l-2 border-linea pl-5">
            {lead.attivita.map((a) => (
              <li key={a.id} className="relative">
                <span className="absolute -left-[33px] top-0 grid h-6 w-6 place-items-center rounded-full border-2 border-carta bg-gesso text-grafite-2">
                  <Icona nome={ICONE[a.tipo]} size={13} />
                </span>
                <p className="text-[0.92rem]">{a.testo}</p>
                <p className="num text-[0.78rem] text-grafite-3">{quando(a.data)}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </Finestra>
  );
}
