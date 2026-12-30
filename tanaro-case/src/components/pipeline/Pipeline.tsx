"use client";

import { DndContext, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent, type DragStartEvent, type KeyboardCoordinateGetter } from "@dnd-kit/core";
import { motion } from "framer-motion";
import { Clock } from "lucide-react";
import { useMemo, useState } from "react";
import { AvatarAgente } from "@/components/ui/Avatar";
import { toastAnnulla } from "@/components/ui/Toast";
import { giorniTra, oggi, piuGiorni } from "@/lib/date";
import { euro, euroCorto } from "@/lib/formato";
import { dealCommission, getAgent, getContact, getProperty, moveDeal, nomeCompleto } from "@/lib/repo";
import { useDati } from "@/lib/store";
import { FASI, type Fase, type IdAgente, type Trattativa } from "@/lib/tipi";
import { apriTrattativa } from "@/lib/ui";
import { FASE_NOME } from "./fasi";
import { MotivoPersaFinestra } from "./MotivoPersa";

function Card({ t, trascinata, sovrapposta }: { t: Trattativa; trascinata?: boolean; sovrapposta?: boolean }) {
  const d = useDati()!;
  const i = getProperty(d, t.immobileId);
  const c = getContact(d, t.contattoId);
  const a = getAgent(d, t.agenteId);
  const giorni = giorniTra(t.inFaseDal, oggi());
  const chiusa = t.fase === "rogito" || t.fase === "persa";
  const ferma = !chiusa && giorni > d.impostazioni.giorniFermaColonna;
  const moltoFerma = !chiusa && giorni > d.impostazioni.giorniFermaColonna * 2;
  if (!i || !c) return null;
  return (
    <div className={`rounded-[var(--radius-m)] border bg-white p-3 text-left ${sovrapposta ? "rotate-[1.5deg] shadow-[var(--ombra-l)]" : "shadow-[var(--ombra-s)]"} ${trascinata ? "opacity-40" : ""} ${moltoFerma ? "border-no/50" : ferma ? "border-quasi/60" : "border-linea"}`}>
      <p className="indirizzo truncate text-[1rem] leading-tight">{i.indirizzo}</p>
      <p className="truncate text-sm text-carbone-2"><span className="quartiere">{i.zona}</span> · {nomeCompleto(c)}</p>
      <div className="mt-2.5 flex items-end justify-between gap-2">
        <div>
          <p className="num font-semibold leading-tight">{i.contratto === "affitto" ? `${euro(t.valore)}/mese` : euro(t.valore)}</p>
          <p className="num text-xs text-carbone-3">provv. {euro(dealCommission(d, t))}</p>
        </div>
        <div className="flex items-center gap-1.5">
          {t.fase === "persa" ? (
            <span className="chip chip-no max-w-[120px] truncate">{t.motivoPersa}</span>
          ) : (
            <span className={`chip num ${moltoFerma ? "chip-no" : ferma ? "chip-quasi" : "chip-neutro"}`} title={`Da ${giorni} giorni in questa colonna`}>
              <Clock size={11} aria-hidden /> {giorni} gg
            </span>
          )}
          <AvatarAgente agente={a} size={22} />
        </div>
      </div>
    </div>
  );
}

function Trascinabile({ t }: { t: Trattativa }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: t.id, data: { fase: t.fase } });
  return (
    <motion.li layout="position" transition={{ duration: 0.2 }} ref={setNodeRef} {...attributes} {...listeners} aria-roledescription="trattativa trascinabile" aria-describedby="istruzioni-kanban"
      onClick={() => apriTrattativa(t.id)}
      onKeyDown={(e) => { listeners?.onKeyDown?.(e); if (e.key === "Enter") apriTrattativa(t.id); }}
      className="cursor-grab touch-manipulation select-none rounded-[var(--radius-m)] active:cursor-grabbing"
    >
      <Card t={t} trascinata={isDragging} />
    </motion.li>
  );
}

function Colonna({ fase, lista }: { fase: Fase; lista: Trattativa[] }) {
  const d = useDati()!;
  const { setNodeRef, isOver } = useDroppable({ id: fase });
  const totale = lista.reduce((s, t) => s + t.valore, 0);
  const provv = lista.reduce((s, t) => s + dealCommission(d, t), 0);
  const chiusa = fase === "rogito" || fase === "persa";
  return (
    <section ref={setNodeRef} data-colonna aria-label={FASE_NOME[fase]} className={`flex w-[78vw] max-w-[300px] shrink-0 snap-start flex-col rounded-[var(--radius-m)] transition-colors sm:w-[272px] ${isOver ? "bg-cobalto-velo ring-2 ring-cobalto/40" : fase === "persa" ? "bg-nebbia-scura/60" : "bg-nebbia-scura/40"}`}>
      <header className="px-3 pb-2 pt-3">
        <div className="flex items-baseline justify-between">
          <h2 className="font-semibold">{FASE_NOME[fase]}</h2>
          <span className="num text-sm text-carbone-3">{lista.length}</span>
        </div>
        <p className="num mt-0.5 text-sm"><span className="font-semibold">{euroCorto(totale)}</span> <span className="text-carbone-3">· provv. {euroCorto(provv)}</span></p>
        {chiusa && <p className="mt-0.5 text-xs text-carbone-3">Ultimi 60 giorni</p>}
      </header>
      <ul className="scroll-sottile flex min-h-24 flex-1 flex-col gap-2 overflow-y-auto px-2 pb-3">
        {lista.map((t) => <Trascinabile key={t.id} t={t} />)}
        {!lista.length && <li className="rounded-[var(--radius-m)] border border-dashed border-linea-forte px-3 py-5 text-center text-sm text-carbone-3">Trascina qui una trattativa</li>}
      </ul>
    </section>
  );
}

/** Da tastiera una freccia a destra o a sinistra sposta la card di una colonna intera (non di pochi pixel). */
const unaColonna: KeyboardCoordinateGetter = (e, { currentCoordinates }) => {
  const colonna = document.querySelector<HTMLElement>("[data-colonna]");
  const dx = (colonna?.offsetWidth ?? 272) + 12;
  if (e.code === "ArrowRight") return { ...currentCoordinates, x: currentCoordinates.x + dx };
  if (e.code === "ArrowLeft") return { ...currentCoordinates, x: currentCoordinates.x - dx };
  if (e.code === "ArrowDown") return { ...currentCoordinates, y: currentCoordinates.y + 25 };
  if (e.code === "ArrowUp") return { ...currentCoordinates, y: currentCoordinates.y - 25 };
  return undefined;
};

export function Pipeline() {
  const d = useDati()!;
  const [agente, setAgente] = useState<IdAgente | "tutti">("tutti");
  const [trascinata, setTrascinata] = useState<string | null>(null);
  const [persa, setPersa] = useState<string | null>(null);
  const sensori = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 280, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: unaColonna }),
  );
  const limite = piuGiorni(oggi(), -60);
  const visibili = useMemo(
    () => d.trattative.filter((t) => (agente === "tutti" || t.agenteId === agente) && (!t.chiusaIl || t.chiusaIl >= limite)),
    [d.trattative, agente, limite],
  );
  const perFase = (f: Fase) => visibili.filter((t) => t.fase === f).sort((a, b) => (a.inFaseDal < b.inFaseDal ? -1 : 1));
  const attive = visibili.filter((t) => t.fase !== "rogito" && t.fase !== "persa");
  const valore = attive.reduce((s, t) => s + t.valore, 0);
  const provv = attive.reduce((s, t) => s + dealCommission(d, t), 0);

  const fine = (e: DragEndEvent) => {
    setTrascinata(null);
    const nuova = e.over?.id as Fase | undefined;
    const t = d.trattative.find((x) => x.id === e.active.id);
    if (!t || !nuova || nuova === t.fase) return;
    if (nuova === "persa") return setPersa(t.id);
    moveDeal(t.id, nuova);
    toastAnnulla(nuova === "rogito" ? `Rogito! Provvigione di ${euro(dealCommission(d, t))} negli incassi` : `Spostata in ${FASE_NOME[nuova]}`);
  };

  return (
    <div className="flex h-[calc(100dvh-61px-63px-env(safe-area-inset-bottom))] flex-col md:h-dvh">
      <div className="px-4 pb-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="titolo-pagina">Pipeline trattative</h1>
            <p className="num mt-1 text-carbone-2">{attive.length} aperte · {euro(valore)} in trattativa · {euro(provv)} di provvigioni previste + IVA</p>
          </div>
          <div role="radiogroup" aria-label="Filtra per agente" className="flex items-center gap-1 rounded-[var(--radius-s)] bg-nebbia-scura p-0.5">
            <button role="radio" aria-checked={agente === "tutti"} onClick={() => setAgente("tutti")} className={`min-h-9 rounded-[5px] px-3 text-[0.875rem] font-semibold ${agente === "tutti" ? "bg-bianco shadow-[var(--ombra-s)]" : "text-carbone-2"}`}>Tutti</button>
            {d.agenti.map((a) => (
              <button key={a.id} role="radio" aria-checked={agente === a.id} onClick={() => setAgente(a.id)} title={`${a.nome} ${a.cognome}`} className={`flex min-h-9 items-center gap-1.5 rounded-[5px] px-2 text-[0.875rem] font-semibold ${agente === a.id ? "bg-bianco shadow-[var(--ombra-s)]" : "text-carbone-2"}`}>
                <AvatarAgente agente={a} size={22} /><span className="hidden lg:inline">{a.nome}</span>
              </button>
            ))}
          </div>
        </div>
        <p id="istruzioni-kanban" className="mt-2 text-xs text-carbone-2">Trascina le card tra le colonne. Su telefono tieni premuto prima di trascinare; da tastiera: spazio per prendere, frecce per cambiare colonna, spazio per lasciare.</p>
      </div>
      <DndContext sensors={sensori} onDragStart={(e: DragStartEvent) => setTrascinata(String(e.active.id))} onDragEnd={fine} onDragCancel={() => setTrascinata(null)}
        autoScroll={{ acceleration: 3, threshold: { x: 0.12, y: 0.1 } }}
        accessibility={{ announcements: {
          onDragStart: ({ active }) => `Presa la trattativa di ${getProperty(d, d.trattative.find((t) => t.id === active.id)?.immobileId ?? "")?.indirizzo ?? ""}.`,
          onDragOver: ({ over }) => (over ? `Sopra la colonna ${FASE_NOME[over.id as Fase]}.` : "Fuori dalle colonne."),
          onDragEnd: ({ over }) => (over ? `Lasciata in ${FASE_NOME[over.id as Fase]}.` : "Spostamento annullato."),
          onDragCancel: () => "Spostamento annullato.",
        } }}
      >
        <div className={`scroll-sottile flex min-h-0 flex-1 gap-3 ${trascinata ? "" : "snap-x snap-mandatory"} overflow-x-auto px-4 pb-4 sm:px-6 lg:px-8`}>
          {FASI.map((f) => <Colonna key={f} fase={f} lista={perFase(f)} />)}
        </div>
        <DragOverlay dropAnimation={{ duration: 180, easing: "cubic-bezier(0.2,0.8,0.2,1)" }}>
          {trascinata ? <div className="w-[260px]"><Card t={d.trattative.find((t) => t.id === trascinata)!} sovrapposta /></div> : null}
        </DragOverlay>
      </DndContext>
      <MotivoPersaFinestra aperta={!!persa} onChiudi={() => setPersa(null)} onConferma={(motivo, nota) => { moveDeal(persa!, "persa", { motivo, nota }); setPersa(null); toastAnnulla("Trattativa segnata come persa"); }} />
    </div>
  );
}
