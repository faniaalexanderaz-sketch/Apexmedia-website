"use client";

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { CORSI, ELENCO_CORSI, NOME_ABBONAMENTO, OBIETTIVI, PREZZO_ABBONAMENTO } from "@/data/catalogo";
import { euro, numero, oggi, piuGiorni } from "@/lib/date";
import { convertLead, createLead, moveLead, nomeFase } from "@/lib/repo";
import { funnel, giorniNellaFase, ORDINE_FASI } from "@/lib/calcoli";
import type { Fase, Fonte, IdCorso, Lead, MotivoPerso, TipoAbbonamento } from "@/lib/tipi";
import { useDati } from "@/components/ui/Avvio";
import { Finestra } from "@/components/ui/Finestra";
import { Icona } from "@/components/ui/Icona";
import { toast } from "@/components/ui/Toast";
import { SchedaLead } from "./SchedaLead";
import { Testata } from "./Shell";
import { useTrascina } from "./trascina";

const COLONNE: Fase[] = [...ORDINE_FASI, "perso"];
const FONTI: Fonte[] = ["Sito web", "Instagram", "Passaparola", "Volantino"];
const PERIODI = [
  { id: "30", label: "30 giorni", giorni: 30 },
  { id: "60", label: "60 giorni", giorni: 60 },
  { id: "tutto", label: "Tutto", giorni: 9999 },
];
export const MOTIVI: MotivoPerso[] = ["Prezzo", "Orari", "Distanza", "Non risponde"];

const VUOTI: Record<Fase, string> = {
  nuovo: "Nessun contatto nuovo. Quando qualcuno compila la prova gratuita sul sito, arriva qui.",
  contattato: "Nessun lead da richiamare oggi. Ottimo lavoro.",
  prova: "Nessuna prova fissata. Trascina qui chi ha detto sì.",
  provaFatta: "Nessuno in attesa di decidere.",
  iscritto: "Ancora nessun iscritto in questo periodo.",
  perso: "Nessun lead perso. Continua così.",
};

export const STILE_FONTE: Record<Fonte, string> = {
  "Sito web": "bg-cobalto-velo text-cobalto",
  Instagram: "bg-cipria-velo text-[#8a2f45]",
  Passaparola: "bg-[#ecece4] text-grafite",
  Volantino: "bg-[#ffe9df] text-arancio-scuro",
};

export function Crm() {
  const dati = useDati();
  const router = useRouter();
  const params = useSearchParams();
  const [fonti, setFonti] = useState<Fonte[]>([]);
  const [periodo, setPeriodo] = useState("60");
  const [aperto, setAperto] = useState<string | null>(null);
  const [chiediMotivo, setChiediMotivo] = useState<string | null>(null);
  const [chiediAbbonamento, setChiediAbbonamento] = useState<string | null>(null);
  const [nuovo, setNuovo] = useState(false);
  const board = useRef<HTMLDivElement>(null);
  const ridotto = useReducedMotion();

  useEffect(() => {
    const id = params.get("lead");
    if (id) setAperto(id);
  }, [params]);

  const spostaIn = (id: string, fase: Fase) => {
    const l = dati?.lead.find((x) => x.id === id);
    if (!l || l.fase === fase) return;
    if (fase === "perso") return setChiediMotivo(id);
    if (fase === "iscritto") return setChiediAbbonamento(id);
    moveLead(id, fase);
    toast(`${l.nome} spostato in ${nomeFase(fase)}.`);
  };

  const { stato, maniglia, clickValido } = useTrascina({ onDrop: (id, dest) => spostaIn(id, dest as Fase), contenitore: board });

  const filtrati = useMemo(() => {
    if (!dati) return [];
    const p = PERIODI.find((x) => x.id === periodo)!;
    const dal = piuGiorni(oggi(), -p.giorni);
    return dati.lead.filter((l) => (fonti.length === 0 || fonti.includes(l.fonte)) && l.creatoIl.slice(0, 10) >= dal);
  }, [dati, fonti, periodo]);

  if (!dati) return null;
  const f = funnel(filtrati);
  const leadAperto = aperto ? dati.lead.find((l) => l.id === aperto) : undefined;
  const trascinato = stato ? dati.lead.find((l) => l.id === stato.id) : undefined;

  return (
    <>
      <Testata
        titolo="CRM"
        sotto="Dal primo contatto all'iscrizione. Trascina le schede da una colonna all'altra."
        azioni={
          <button className="btn btn-primario" onClick={() => setNuovo(true)}>
            <Icona nome="piu" size={18} /> Nuovo contatto
          </button>
        }
      />

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtra per fonte">
          <span className="text-[0.85rem] font-semibold text-grafite-2">Fonte</span>
          <button className="chip" aria-pressed={fonti.length === 0} onClick={() => setFonti([])}>
            Tutte
          </button>
          {FONTI.map((x) => (
            <button key={x} className="chip" aria-pressed={fonti.includes(x)} onClick={() => setFonti((a) => (a.includes(x) ? a.filter((y) => y !== x) : [...a, x]))}>
              {x}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Periodo">
          <span className="text-[0.85rem] font-semibold text-grafite-2">Arrivati negli ultimi</span>
          {PERIODI.map((p) => (
            <button key={p.id} role="radio" className="chip" aria-checked={periodo === p.id} onClick={() => setPeriodo(p.id)}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mini funnel */}
      <section aria-label="Funnel" className="carta mt-5 overflow-x-auto p-3">
        <ol className="flex min-w-[640px] items-stretch">
          {f.map((s, i) => (
            <li key={s.fase} className="flex flex-1 items-center">
              {i > 0 && (
                <span className="flex w-16 shrink-0 flex-col items-center text-[0.75rem] text-grafite-2" aria-label={`passaggio ${s.passaggio === null ? "n.d." : Math.round(s.passaggio * 100) + "%"}`}>
                  <span className="num font-semibold text-grafite">{s.passaggio === null ? "—" : `${Math.round(s.passaggio * 100)}%`}</span>
                  <Icona nome="freccia" size={16} />
                </span>
              )}
              <div className="flex-1 rounded-[var(--radius-s)] bg-gesso px-3 py-2">
                <p className="text-[0.8rem] text-grafite-2">{nomeFase(s.fase)}</p>
                <p className="num text-[1.35rem] font-semibold leading-tight">{s.qui}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-2 px-1 text-[0.76rem] text-grafite-3">
          Le percentuali dicono quanti lead arrivati a una colonna sono passati alla successiva (persi esclusi). Persi nel periodo:{" "}
          <span className="num font-semibold">{filtrati.filter((l) => l.fase === "perso").length}</span>.
        </p>
      </section>

      {/* Kanban */}
      <LayoutGroup>
        <div ref={board} className="scorri-sottile relative -mx-4 mt-5 overflow-x-auto px-4 pb-4 md:-mx-8 md:px-8">
          <div className="grid min-w-[1180px] grid-cols-6 gap-3">
            {COLONNE.map((fase) => {
              const qui = filtrati.filter((l) => l.fase === fase).sort((a, b) => (a.faseDal < b.faseDal ? 1 : -1));
              const sopra = stato?.sopra === fase;
              return (
                <section
                  key={fase}
                  data-drop={fase}
                  aria-label={`${nomeFase(fase)}, ${qui.length} lead`}
                  className={`flex min-h-[420px] min-w-0 flex-col rounded-[var(--radius-m)] border-2 p-2 transition-colors ${sopra ? "border-cobalto bg-cobalto-velo" : "border-transparent bg-[#ececE5]"}`}
                >
                  <header className="flex items-center justify-between px-1.5 pb-2 pt-1">
                    <h2 className="flex items-center gap-2 text-[0.9rem] font-semibold">
                      {fase === "perso" ? <Icona nome="chiudi" size={14} className="text-grafite-3" /> : fase === "iscritto" ? <Icona nome="ok" size={14} className="text-cobalto" /> : null}
                      {nomeFase(fase)}
                    </h2>
                    <span className="num rounded-full bg-carta px-2 text-[0.8rem] font-semibold">{qui.length}</span>
                  </header>
                  <ul className="grid grid-cols-[minmax(0,1fr)] content-start gap-2">
                    <AnimatePresence initial={false}>
                      {qui.map((l) => (
                        <motion.li
                          key={l.id}
                          layout={!ridotto}
                          layoutId={ridotto ? undefined : l.id}
                          initial={{ opacity: 0, y: l.nuovo ? -12 : 0 }}
                          animate={{ opacity: stato?.id === l.id ? 0.35 : 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.22, ease: [0.2, 0.8, 0.1, 1] }}
                        >
                          <SchedaKanban l={l} onApri={() => clickValido() && setAperto(l.id)} maniglia={maniglia(l.id)} />
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                  {qui.length === 0 && <p className="mx-1.5 mt-1 rounded-[var(--radius-s)] border border-dashed border-linea-forte p-3 text-[0.82rem] text-grafite-2">{VUOTI[fase]}</p>}
                </section>
              );
            })}
          </div>
        </div>
      </LayoutGroup>
      <p className="text-[0.8rem] text-grafite-3">Su tablet e telefono: tieni premuta una scheda per sollevarla. Da tastiera: apri la scheda e usa &ldquo;Sposta in&rdquo;.</p>

      {stato && trascinato && (
        <div className="pointer-events-none fixed z-[80] rotate-[2deg]" style={{ left: stato.x - stato.dx, top: stato.y - stato.dy, width: stato.w }} aria-hidden="true">
          <div className="shadow-[var(--ombra-l)]">
            <SchedaKanban l={trascinato} />
          </div>
        </div>
      )}

      {leadAperto && (
        <SchedaLead
          lead={leadAperto}
          firma={dati.firma}
          onChiudi={() => {
            setAperto(null);
            if (params.get("lead")) router.replace("/gestionale/crm");
          }}
          onSposta={(fase) => spostaIn(leadAperto.id, fase)}
          onIscrivi={() => setChiediAbbonamento(leadAperto.id)}
        />
      )}

      <MotivoPerso
        lead={chiediMotivo ? dati.lead.find((l) => l.id === chiediMotivo) : undefined}
        onChiudi={() => setChiediMotivo(null)}
        onConferma={(m) => {
          const l = dati.lead.find((x) => x.id === chiediMotivo);
          moveLead(chiediMotivo!, "perso", m);
          setChiediMotivo(null);
          toast(`${l?.nome} segnato come perso: ${m.toLowerCase()}.`);
        }}
      />
      <ScegliAbbonamento
        lead={chiediAbbonamento ? dati.lead.find((l) => l.id === chiediAbbonamento) : undefined}
        onChiudi={() => setChiediAbbonamento(null)}
        onConferma={(t) => {
          const l = dati.lead.find((x) => x.id === chiediAbbonamento);
          const idIscritto = convertLead(chiediAbbonamento!, t);
          setChiediAbbonamento(null);
          toast(`${l?.nome} è iscritto: ${NOME_ABBONAMENTO[t]}, ${euro(PREZZO_ABBONAMENTO[t])} negli incassi di oggi.`, "ok", idIscritto ? { label: "Vedi iscritto", fn: () => router.push(`/gestionale/iscritti?id=${idIscritto}`) } : undefined);
        }}
      />
      <NuovoContatto aperto={nuovo} onChiudi={() => setNuovo(false)} />
    </>
  );
}

function SchedaKanban({ l, onApri, maniglia }: { l: Lead; onApri?: () => void; maniglia?: ReturnType<ReturnType<typeof useTrascina>["maniglia"]> }) {
  const giorni = giorniNellaFase(l);
  const g = oggi();
  const scaduta = l.prossimaAzione && l.prossimaAzione.data < g;
  const oggiAz = l.prossimaAzione && l.prossimaAzione.data === g;
  return (
    <button
      type="button"
      {...maniglia}
      onClick={onApri}
      className={`scheda-trascinabile block w-full rounded-[var(--radius-s)] border bg-carta p-3 text-left transition-[border-color,box-shadow] hover:border-grafite ${l.nuovo ? "border-arancio shadow-[0_0_0_3px_rgb(255_91_31/0.18)]" : "border-linea"}`}
      aria-label={`${l.nome}, da ${l.fonte}, ${giorni} giorni in ${nomeFase(l.fase)}. Apri la scheda.`}
    >
      <span className="flex items-start justify-between gap-2">
        <span className="font-semibold leading-snug">{l.nome}</span>
        {l.nuovo && <span className="shrink-0 rounded-full bg-arancio px-2 text-[0.7rem] font-semibold leading-5 text-grafite">Nuovo</span>}
      </span>
      <span className="mt-1 block truncate text-[0.82rem] text-grafite-2">{l.obiettivo}</span>
      <span className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[0.74rem]">
        <span className={`rounded-full px-2 py-0.5 font-semibold ${STILE_FONTE[l.fonte]}`}>{l.fonte}</span>
        <span className="num text-grafite-2">{giorni === 0 ? "da oggi" : `da ${giorni} g`}</span>
        {l.fase === "perso" && l.motivoPerso && <span className="text-grafite-2">· {l.motivoPerso}</span>}
      </span>
      {l.prossimaAzione && (
        <span className={`mt-2 flex items-center gap-1.5 border-t border-linea pt-2 text-[0.76rem] ${scaduta ? "font-semibold text-arancio-scuro" : oggiAz ? "font-semibold text-grafite" : "text-grafite-2"}`}>
          <Icona nome={scaduta ? "attenzione" : "orologio"} size={13} />
          <span className="truncate">
            {scaduta ? "In ritardo: " : oggiAz ? "Oggi: " : ""}
            {l.prossimaAzione.testo}
          </span>
        </span>
      )}
    </button>
  );
}

function MotivoPerso({ lead, onChiudi, onConferma }: { lead?: Lead; onChiudi: () => void; onConferma: (m: MotivoPerso) => void }) {
  const [m, setM] = useState<MotivoPerso | null>(null);
  const [errore, setErrore] = useState(false);
  useEffect(() => {
    setM(null);
    setErrore(false);
  }, [lead]);
  return (
    <Finestra
      aperta={!!lead}
      onChiudi={onChiudi}
      titolo={`Perché ${lead?.nome.split(" ")[0] ?? ""} non si iscrive?`}
      sottotitolo="Il motivo serve: a fine mese ti dice cosa cambiare."
      larghezza={460}
      piede={
        <>
          <button className="btn btn-quieto" onClick={onChiudi}>
            Annulla
          </button>
          <button className="btn btn-scuro" onClick={() => (m ? onConferma(m) : setErrore(true))}>
            Sposta in Persi
          </button>
        </>
      }
    >
      <fieldset>
        <legend className="etichetta">Motivo (obbligatorio)</legend>
        <div className="grid grid-cols-2 gap-2">
          {MOTIVI.map((x) => (
            <label key={x} className={`flex min-h-[52px] cursor-pointer items-center gap-3 rounded-[var(--radius-s)] border-[1.5px] px-3 ${m === x ? "border-grafite bg-gesso" : "border-linea-forte"}`}>
              <input type="radio" name="motivo" checked={m === x} onChange={() => (setM(x), setErrore(false))} className="h-5 w-5 accent-[var(--color-grafite)]" />
              {x}
            </label>
          ))}
        </div>
        {errore && <p className="errore">Scegli un motivo per spostarlo in Persi.</p>}
      </fieldset>
    </Finestra>
  );
}

function ScegliAbbonamento({ lead, onChiudi, onConferma }: { lead?: Lead; onChiudi: () => void; onConferma: (t: TipoAbbonamento) => void }) {
  const [t, setT] = useState<TipoAbbonamento>("trimestrale");
  return (
    <Finestra
      aperta={!!lead}
      onChiudi={onChiudi}
      titolo={`Iscrivi ${lead?.nome ?? ""}`}
      sottotitolo="Crea il cliente con il suo abbonamento e registra il pagamento di oggi."
      larghezza={480}
      piede={
        <>
          <button className="btn btn-quieto" onClick={onChiudi}>
            Annulla
          </button>
          <button className="btn btn-primario" onClick={() => onConferma(t)}>
            Segna come iscritto · {euro(PREZZO_ABBONAMENTO[t])}
          </button>
        </>
      }
    >
      <fieldset>
        <legend className="etichetta">Abbonamento</legend>
        <div className="grid gap-2">
          {(["mensile", "trimestrale", "dieci"] as TipoAbbonamento[]).map((x) => (
            <label key={x} className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-[var(--radius-s)] border-[1.5px] px-3 ${t === x ? "border-cobalto bg-cobalto-velo" : "border-linea-forte"}`}>
              <input type="radio" name="abb" checked={t === x} onChange={() => setT(x)} className="h-5 w-5 accent-[var(--color-cobalto)]" />
              <span className="flex-1 font-medium">{NOME_ABBONAMENTO[x]}</span>
              <span className="num font-semibold">{euro(PREZZO_ABBONAMENTO[x])}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="mt-4 text-[0.85rem] text-grafite-2">Lo trovi subito in Iscritti, e l&apos;importo negli incassi del mese.</p>
    </Finestra>
  );
}

function NuovoContatto({ aperto, onChiudi }: { aperto: boolean; onChiudi: () => void }) {
  const [nome, setNome] = useState("");
  const [tel, setTel] = useState("");
  const [fonte, setFonte] = useState<Fonte>("Instagram");
  const [obiettivo, setObiettivo] = useState(OBIETTIVI[0]);
  const [corso, setCorso] = useState<IdCorso>("functional");
  const [errore, setErrore] = useState("");
  useEffect(() => {
    if (aperto) {
      setNome("");
      setTel("");
      setErrore("");
    }
  }, [aperto]);
  const salva = () => {
    if (nome.trim().length < 2) return setErrore("Scrivi almeno il nome.");
    if (tel.replace(/\D/g, "").length < 9) return setErrore("Il numero di telefono sembra incompleto.");
    createLead({ nome, telefono: tel, obiettivo, corso, fonte });
    toast(`${nome.trim()} aggiunto in Nuovi.`);
    onChiudi();
  };
  return (
    <Finestra
      aperta={aperto}
      onChiudi={onChiudi}
      titolo="Nuovo contatto"
      sottotitolo="Per chi ti scrive su Instagram, passa in sala o chiama."
      piede={
        <>
          <button className="btn btn-quieto" onClick={onChiudi}>
            Annulla
          </button>
          <button className="btn btn-primario" onClick={salva}>
            Aggiungi contatto
          </button>
        </>
      }
    >
      <div className="grid gap-4">
        <div>
          <label className="etichetta" htmlFor="nc-nome">
            Nome e cognome
          </label>
          <input id="nc-nome" className="campo" value={nome} onChange={(e) => setNome(e.target.value)} />
        </div>
        <div>
          <label className="etichetta" htmlFor="nc-tel">
            Telefono
          </label>
          <input id="nc-tel" className="campo num" type="tel" inputMode="tel" value={tel} onChange={(e) => setTel(e.target.value)} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="etichetta" htmlFor="nc-fonte">
              Fonte
            </label>
            <select id="nc-fonte" className="campo" value={fonte} onChange={(e) => setFonte(e.target.value as Fonte)}>
              {FONTI.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="etichetta" htmlFor="nc-corso">
              Corso di interesse
            </label>
            <select id="nc-corso" className="campo" value={corso} onChange={(e) => setCorso(e.target.value as IdCorso)}>
              {ELENCO_CORSI.map((c) => (
                <option key={c} value={c}>
                  {CORSI[c].nome}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="etichetta" htmlFor="nc-ob">
            Obiettivo
          </label>
          <select id="nc-ob" className="campo" value={obiettivo} onChange={(e) => setObiettivo(e.target.value)}>
            {OBIETTIVI.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
        {errore && <p className="errore -mt-1">{errore}</p>}
      </div>
    </Finestra>
  );
}

export const formatoPercento = (v: number) => `${numero(Math.round(v * 100))}%`;
