"use client";

import { ChevronLeft, ChevronRight, MessageCircle, Plus, TriangleAlert } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { AvatarAgente, testoSu } from "@/components/ui/Avatar";
import { Finestra } from "@/components/ui/Finestra";
import { Segmenti } from "@/components/ui/Segmenti";
import { toastAnnulla } from "@/components/ui/Toast";
import { dataBreve, giornoBreve, giornoLungo, lunedi, maiuscola, minutiDelGiorno, oggi, ora, oraDaMinuti, piuGiorni, piuMinuti } from "@/lib/date";
import { cancelVisit, completeVisit, getAgent, getContact, getProperty, nomeCompleto, visitConflicts } from "@/lib/repo";
import { useDati } from "@/lib/store";
import type { IdAgente, Interesse, Visita } from "@/lib/tipi";
import { apriContatto, apriImmobile, useUI } from "@/lib/ui";
import { linkWa, testoPromemoria } from "@/lib/whatsapp";
import { NuovaVisita } from "./NuovaVisita";

const INIZIO = 8 * 60, FINE = 20 * 60, PX = 1.15; // pixel per minuto
const altezza = (FINE - INIZIO) * PX;
const adessoMinuti = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };
const snap = (m: number) => Math.round(m / 15) * 15;

/** Colonne per le visite sovrapposte nello stesso giorno. */
function corsie(visite: Visita[]) {
  const ord = [...visite].sort((a, b) => (a.inizio < b.inizio ? -1 : 1));
  const fineCorsia: string[] = [];
  const pos = new Map<string, { corsia: number; tot: number }>();
  const gruppo: Visita[] = [];
  let fineGruppo = "";
  const chiudi = () => { const tot = Math.max(...gruppo.map((v) => pos.get(v.id)!.corsia)) + 1; gruppo.forEach((v) => (pos.get(v.id)!.tot = tot)); gruppo.length = 0; fineCorsia.length = 0; };
  for (const v of ord) {
    const fine = piuMinuti(v.inizio, v.durata);
    if (gruppo.length && v.inizio >= fineGruppo) chiudi();
    let c = fineCorsia.findIndex((f) => f <= v.inizio);
    if (c === -1) c = fineCorsia.length;
    fineCorsia[c] = fine;
    pos.set(v.id, { corsia: c, tot: 1 });
    gruppo.push(v);
    fineGruppo = gruppo.length === 1 || fine > fineGruppo ? fine : fineGruppo;
  }
  if (gruppo.length) chiudi();
  return pos;
}

export function Agenda() {
  const d = useDati()!;
  const io = useUI((s) => s.agente)!;
  const [vista, setVista] = useState<"giorno" | "settimana">("settimana");
  const [giorno, setGiorno] = useState(oggi());
  const [chi, setChi] = useState<IdAgente | "tutti">("tutti");
  const [nuova, setNuova] = useState<{ inizio: string; durata: number } | null>(null);
  const [aperta, setAperta] = useState<string | null>(null);
  const [selezione, setSelezione] = useState<{ giorno: string; da: number; a: number } | null>(null);
  const [adesso, setAdesso] = useState(adessoMinuti);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.innerWidth < 768) setVista("giorno");
    const t = setInterval(() => setAdesso(adessoMinuti()), 60000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => { scroller.current?.scrollTo({ top: Math.max(0, (9 * 60 - INIZIO) * PX - 10) }); }, []);

  const giorni = useMemo(() => (vista === "giorno" ? [giorno] : Array.from({ length: 6 }, (_, k) => piuGiorni(lunedi(giorno), k))), [vista, giorno]);
  const visite = useMemo(
    () => d.visite.filter((v) => v.stato !== "annullata" && (chi === "tutti" || v.agenteId === chi) && giorni.includes(v.inizio.slice(0, 10))),
    [d.visite, chi, giorni],
  );
  const conflitti = useMemo(() => new Set(visite.filter((v) => visitConflicts(d, v).length).map((v) => v.id)), [visite, d]);
  const passo = vista === "giorno" ? 1 : 7;
  const titolo = vista === "giorno" ? maiuscola(giornoLungo(giorno)) : `${dataBreve(giorni[0], false)} – ${dataBreve(giorni[5])}`;

  const minutoDa = (e: React.PointerEvent, el: HTMLElement) => snap(INIZIO + (e.clientY - el.getBoundingClientRect().top) / PX);

  return (
    <div className="flex h-[calc(100dvh-61px-63px-env(safe-area-inset-bottom))] flex-col md:h-dvh">
      <div className="px-4 pb-3 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="titolo-pagina">Agenda</h1>
            <p className="mt-1 text-carbone-2">{titolo} · <span className="num">{visite.length}</span> {visite.length === 1 ? "visita" : "visite"}{conflitti.size ? <span className="font-semibold text-no-testo"> · {conflitti.size} in conflitto</span> : null}</p>
          </div>
          <button className="btn btn-azione" onClick={() => setNuova({ inizio: `${giorno === oggi() ? piuGiorni(oggi(), 1) : giorno}T10:00`, durata: 45 })}><Plus size={16} /> Nuova visita</button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div className="flex items-center">
            <button className="btn btn-linea btn-icona rounded-r-none" onClick={() => setGiorno(piuGiorni(giorno, -passo))} aria-label={vista === "giorno" ? "Giorno precedente" : "Settimana precedente"}><ChevronLeft size={18} /></button>
            <button className="btn btn-linea rounded-none border-x-0" onClick={() => setGiorno(oggi())}>Oggi</button>
            <button className="btn btn-linea btn-icona rounded-l-none" onClick={() => setGiorno(piuGiorni(giorno, passo))} aria-label={vista === "giorno" ? "Giorno successivo" : "Settimana successiva"}><ChevronRight size={18} /></button>
          </div>
          <Segmenti etichetta="Vista" valore={vista} onCambia={setVista} opzioni={[{ valore: "giorno", label: "Giorno" }, { valore: "settimana", label: "Settimana" }]} />
          <select className="campo w-auto" aria-label="Agente" value={chi} onChange={(e) => setChi(e.target.value as IdAgente | "tutti")}>
            <option value="tutti">Tutti gli agenti</option>{d.agenti.map((a) => <option key={a.id} value={a.id}>{a.nome}{a.id === io ? " (tu)" : ""}</option>)}
          </select>
          <ul className="ml-auto hidden items-center gap-3 text-sm text-carbone lg:flex" aria-label="Colori degli agenti">
            {d.agenti.map((a) => <li key={a.id} className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-[3px]" style={{ background: a.colore }} aria-hidden />{a.nome}</li>)}
          </ul>
        </div>
        <p className="mt-2 hidden text-xs text-carbone-2 md:block">Trascina su uno spazio libero per creare una visita in quell&apos;orario.</p>
      </div>

      <div className="mx-4 mb-4 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[var(--radius-m)] border border-linea bg-bianco sm:mx-6 lg:mx-8">
        <div className="flex border-b border-linea-forte bg-nebbia pl-14 pr-2">
          {giorni.map((g) => (
            <button key={g} onClick={() => { setGiorno(g); setVista("giorno"); }} className={`min-h-11 flex-1 py-2 text-center text-sm ${g === oggi() ? "font-bold text-carbone" : "font-semibold text-carbone-2"}`}>
              <span className="capitalize">{giornoBreve(g)}</span>{g === oggi() && <span className="ml-1.5 inline-block h-2 w-2 rounded-full bg-cobalto align-middle" aria-label="oggi" />}
            </button>
          ))}
        </div>
        <div ref={scroller} className="scroll-sottile min-h-0 flex-1 overflow-y-auto">
          <div className="relative flex pr-2" style={{ height: altezza + 8 }}>
            <div className="relative w-14 shrink-0" aria-hidden>
              {Array.from({ length: (FINE - INIZIO) / 60 + 1 }, (_, k) => (
                <span key={k} className="num absolute right-2 -translate-y-1/2 text-xs text-carbone-2" style={{ top: k * 60 * PX }}>{oraDaMinuti(INIZIO + k * 60)}</span>
              ))}
            </div>
            {giorni.map((g) => {
              const delGiorno = visite.filter((v) => v.inizio.startsWith(g));
              const pos = corsie(delGiorno);
              const sel = selezione?.giorno === g ? selezione : null;
              return (
                <div
                  key={g}
                  className={`relative flex-1 touch-pan-y border-l border-linea ${g === oggi() ? "bg-nebbia" : ""}`}
                  onPointerDown={(e) => {
                    if ((e.target as HTMLElement).closest("[data-visita]") || e.pointerType === "touch") return;
                    const m = minutoDa(e, e.currentTarget);
                    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                    setSelezione({ giorno: g, da: m, a: m + 30 });
                  }}
                  onPointerMove={(e) => {
                    if (!sel) return;
                    const m = minutoDa(e, e.currentTarget);
                    setSelezione({ ...sel, a: Math.max(sel.da + 15, m) });
                  }}
                  onPointerUp={() => {
                    if (!sel) return;
                    setNuova({ inizio: `${g}T${oraDaMinuti(sel.da)}`, durata: Math.min(120, sel.a - sel.da) });
                    setSelezione(null);
                  }}
                  onDoubleClick={(e) => { if (!(e.target as HTMLElement).closest("[data-visita]")) setNuova({ inizio: `${g}T${oraDaMinuti(minutoDa(e as unknown as React.PointerEvent, e.currentTarget))}`, durata: 45 }); }}
                >
                  {Array.from({ length: (FINE - INIZIO) / 30 }, (_, k) => (
                    <span key={k} className={`absolute inset-x-0 border-t ${k % 2 ? "border-dashed border-linea" : "border-linea"}`} style={{ top: k * 30 * PX }} aria-hidden />
                  ))}
                  {g === oggi() && adesso > INIZIO && adesso < FINE && (
                    <span className="absolute inset-x-0 z-20 border-t-2 border-no" style={{ top: (adesso - INIZIO) * PX }} aria-label={`Adesso, ${oraDaMinuti(adesso)}`}><span className="absolute -left-1 -top-[5px] h-2 w-2 rounded-full bg-no" /></span>
                  )}
                  {sel && (
                    <span className="absolute inset-x-1 z-10 rounded-[var(--radius-s)] border-2 border-dashed border-cobalto bg-cobalto-velo/80 px-2 py-1 text-xs font-semibold text-cobalto" style={{ top: (sel.da - INIZIO) * PX, height: (sel.a - sel.da) * PX }}>
                      {oraDaMinuti(sel.da)}–{oraDaMinuti(sel.a)}
                    </span>
                  )}
                  {delGiorno.map((v) => {
                    const i = getProperty(d, v.immobileId);
                    const c = getContact(d, v.contattoId);
                    const a = getAgent(d, v.agenteId);
                    const p = pos.get(v.id)!;
                    const top = (minutiDelGiorno(v.inizio) - INIZIO) * PX;
                    const h = Math.max(22, v.durata * PX - 2);
                    const conflitto = conflitti.has(v.id);
                    return (
                      <button
                        key={v.id}
                        data-visita
                        onClick={() => setAperta(v.id)}
                        className={`absolute z-10 overflow-hidden rounded-[5px] px-1.5 py-1 text-left text-xs leading-tight ring-1 ring-white transition-shadow hover:shadow-[var(--ombra-m)] ${v.stato === "fatta" ? "opacity-70" : ""} ${conflitto ? "ring-2 ring-no" : ""}`}
                        style={{ top, height: h, left: `calc(${(p.corsia / p.tot) * 100}% + 2px)`, width: `calc(${100 / p.tot}% - 4px)`, background: a.colore, color: testoSu(a.colore) }}
                        aria-label={`${ora(v.inizio)}, ${i?.indirizzo}, con ${c ? nomeCompleto(c) : ""}, ${a.nome}${conflitto ? ", in conflitto" : ""}`}
                      >
                        <span className="num flex items-center gap-1 truncate font-semibold">{conflitto && <TriangleAlert size={12} className="shrink-0" aria-hidden />}{ora(v.inizio)}{h <= 34 && <span className="truncate font-medium"> · {i?.indirizzo}</span>}</span>
                        {h > 34 && <span className="block truncate font-semibold">{i?.indirizzo}</span>}
                        {h > 50 && <span className="block truncate opacity-90">{c?.nome} {c?.cognome}</span>}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
        {visite.length === 0 && (
          <p className="border-t border-linea px-4 py-3 text-sm text-carbone-2">{vista === "giorno" && giorno === oggi() ? "Nessuna visita oggi. Buon momento per richiamare i venditori in scadenza di mandato." : "Nessuna visita in questo periodo. Trascina su un orario per fissarne una."}</p>
        )}
      </div>

      <NuovaVisita aperta={!!nuova} onChiudi={() => setNuova(null)} inizio={nuova?.inizio} durata={nuova?.durata} agenteId={chi === "tutti" ? undefined : chi} />
      <DettaglioVisita id={aperta} onChiudi={() => setAperta(null)} />
    </div>
  );
}

function DettaglioVisita({ id, onChiudi }: { id: string | null; onChiudi: () => void }) {
  const d = useDati()!;
  const v = d.visite.find((x) => x.id === id);
  const [feedback, setFeedback] = useState<{ interesse: Interesse; testo: string }>({ interesse: "medio", testo: "" });
  const i = v && getProperty(d, v.immobileId);
  const c = v && getContact(d, v.contattoId);
  if (!v || !i || !c) return <Finestra aperta={false} onChiudi={onChiudi} titolo="">{null}</Finestra>;
  const a = getAgent(d, v.agenteId);
  const conflitti = visitConflicts(d, v);
  return (
    <Finestra aperta={!!id} onChiudi={onChiudi} titolo={i.indirizzo} sottotitolo={`${maiuscola(giornoLungo(v.inizio.slice(0, 10)))}, ${ora(v.inizio)}–${ora(piuMinuti(v.inizio, v.durata))}`} larghezza={500}
      piede={v.stato === "programmata" ? (
        <>
          <button className="btn btn-vuoto mr-auto text-no-testo" onClick={() => { cancelVisit(v.id); onChiudi(); toastAnnulla("Visita annullata"); }}>Annulla visita</button>
          <a className="btn btn-azione" href={linkWa(c.telefono, testoPromemoria(c, i, v, a))} target="_blank" rel="noopener"><MessageCircle size={16} /> Promemoria al cliente</a>
        </>
      ) : undefined}
    >
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm"><AvatarAgente agente={a} size={24} /> {a.nome} {a.cognome}</div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-linea btn-s" onClick={() => { onChiudi(); apriImmobile(i.id); }}>Scheda immobile</button>
          <button className="btn btn-linea btn-s" onClick={() => { onChiudi(); apriContatto(c.id); }}>{nomeCompleto(c)}</button>
          <a className="btn btn-linea btn-s num" href={`tel:${c.telefono.replace(/\s/g, "")}`}>{c.telefono}</a>
        </div>
        {conflitti.length > 0 && (
          <p role="alert" className="flex gap-2 rounded-[var(--radius-s)] bg-no-velo px-3 py-2 text-sm text-no-testo"><TriangleAlert size={16} className="mt-0.5 shrink-0" aria-hidden /> Si sovrappone a: {conflitti.map((x) => `${ora(x.inizio)} ${getProperty(d, x.immobileId)?.indirizzo}`).join(", ")}</p>
        )}
        {v.stato === "fatta" && v.feedback && <p className="rounded-[var(--radius-s)] bg-nebbia px-3 py-2 text-sm">Interesse {v.feedback.interesse}: &ldquo;{v.feedback.testo}&rdquo;</p>}
        {v.stato === "programmata" && v.inizio.slice(0, 10) <= oggi() && (
          <div className="rounded-[var(--radius-m)] border border-linea p-3">
            <p className="mb-2 text-sm font-semibold">Com&apos;è andata?</p>
            <Segmenti<Interesse> etichetta="Interesse del cliente" piccolo valore={feedback.interesse} onCambia={(x) => setFeedback({ ...feedback, interesse: x })} opzioni={[{ valore: "alto", label: "Interesse alto" }, { valore: "medio", label: "Medio" }, { valore: "basso", label: "Basso" }]} />
            <input className="campo mt-2" placeholder="Cosa ha detto il cliente" value={feedback.testo} onChange={(e) => setFeedback({ ...feedback, testo: e.target.value })} aria-label="Feedback del cliente" />
            <button className="btn btn-pieno btn-s mt-2" onClick={() => { completeVisit(v.id, feedback.interesse, feedback.testo || "Nessun commento."); onChiudi(); toastAnnulla("Visita segnata come fatta"); }}>Segna come fatta</button>
          </div>
        )}
      </div>
    </Finestra>
  );
}
