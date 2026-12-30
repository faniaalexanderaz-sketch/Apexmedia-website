"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AvvisaWhatsApp } from "@/components/match/Avvisa";
import { Campo } from "@/components/ui/Campo";
import { Motivi } from "@/components/ui/Motivi";
import { Planimetria } from "@/components/ui/Planimetria";
import { Punteggio } from "@/components/ui/Punteggio";
import { Segmenti } from "@/components/ui/Segmenti";
import { toast } from "@/components/ui/Toast";
import { QUARTIERI } from "@/data/geo";
import { oggi } from "@/lib/date";
import { euro, numero } from "@/lib/formato";
import { calcolaMatch, SOGLIA_COMPATIBILE } from "@/lib/match";
import { provvigione } from "@/lib/provvigioni";
import { createContact, createProperty, isBuyer, matchForProperty, nomeCompleto, saveDraft, type MatchContatto } from "@/lib/repo";
import { useDati } from "@/lib/store";
import { CLASSI, ZONE, type BozzaImmobile, type ClasseEnergetica, type Contratto, type IdAgente, type Immobile, type Tipologia, type Zona } from "@/lib/tipi";
import { apriImmobile, useUI } from "@/lib/ui";

const PASSI = ["Dove", "Com'è", "Prezzo e mandato", "Descrizione"] as const;
const TIPOLOGIE: Tipologia[] = ["Appartamento", "Attico", "Loft", "Villa a schiera", "Casa indipendente"];

type Modulo = {
  contratto: Contratto; tipologia: Tipologia; indirizzo: string; zona: Zona;
  mq: number; locali: number; bagni: number; piano: number; pianiEdificio: number; ascensore: boolean; box: boolean; giardino: boolean; balcone: boolean;
  classe: ClasseEnergetica; anno: number; riscaldamento: "autonomo" | "centralizzato"; speseCondominio: number;
  prezzo: number; proprietarioId: string; nuovoProprietario: string; telefonoProprietario: string; agenteId: IdAgente; mandatoTipo: "esclusiva" | "non esclusiva"; mesiMandato: number;
  descrizione: string;
};

function iniziale(agente: IdAgente, b: BozzaImmobile | null): { m: Modulo; passo: number } {
  const x = b as (Partial<Modulo> & { passo?: number }) | null;
  return {
    passo: x?.passo ?? 0,
    m: {
      contratto: "vendita", tipologia: "Appartamento", indirizzo: "", zona: "Centro", mq: 90, locali: 3, bagni: 1, piano: 2, pianiEdificio: 5, ascensore: true, box: false, giardino: false, balcone: true,
      classe: "E", anno: 1972, riscaldamento: "centralizzato", speseCondominio: 90, prezzo: 158000, proprietarioId: "", nuovoProprietario: "", telefonoProprietario: "", agenteId: agente, mandatoTipo: "esclusiva", mesiMandato: 6, descrizione: "",
      ...(x ?? {}),
    } as Modulo,
  };
}

function Interruttore({ label, attivo, onCambia }: { label: string; attivo: boolean; onCambia: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={attivo} onClick={() => onCambia(!attivo)} className={`flex min-h-11 items-center justify-between gap-3 rounded-[var(--radius-s)] border px-3 text-left text-sm font-semibold ${attivo ? "border-cobalto bg-cobalto-velo text-cobalto" : "border-linea-forte bg-white text-carbone-2"}`}>
      {label}
      <span className={`relative h-5 w-9 rounded-full transition-colors ${attivo ? "bg-cobalto" : "bg-linea-forte"}`} aria-hidden><span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${attivo ? "left-[18px]" : "left-0.5"}`} /></span>
    </button>
  );
}

export function NuovoImmobile() {
  const d = useDati()!;
  const io = useUI((s) => s.agente)!;
  const riduci = useReducedMotion();
  const [{ m, passo }, setStato] = useState(() => iniziale(io, d.bozza));
  const [salvataAlle, setSalvataAlle] = useState<string | null>(d.bozza ? "prima" : null);
  const [errori, setErrori] = useState<Record<string, string>>({});
  const [creato, setCreato] = useState<{ immobile: Immobile; lista: MatchContatto[] } | null>(null);
  const [avvisa, setAvvisa] = useState(false);
  const ripresa = useRef(!!d.bozza);
  const set = (p: Partial<Modulo>) => setStato((s) => ({ ...s, m: { ...s.m, ...p } }));
  const vai = (n: number) => setStato((s) => ({ ...s, passo: n }));

  // Bozza salvata da sola, mezzo secondo dopo l'ultima modifica.
  useEffect(() => {
    if (creato) return;
    const t = setTimeout(() => {
      saveDraft({ ...(m as unknown as BozzaImmobile), passo });
      setSalvataAlle(new Date().toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" }));
    }, 500);
    return () => clearTimeout(t);
  }, [m, passo, creato]);

  useEffect(() => {
    if (ripresa.current) { toast("Ho ripreso la bozza che avevi lasciato", "info"); ripresa.current = false; }
  }, []);

  const affitto = m.contratto === "affitto";
  const anteprima: Immobile = useMemo(() => ({
    id: "anteprima", rif: "TC-nuovo", contratto: m.contratto, tipologia: m.tipologia, indirizzo: m.indirizzo || "Indirizzo", zona: m.zona, prezzo: m.prezzo, storicoPrezzi: [], mq: m.mq, locali: m.locali, bagni: m.bagni,
    piano: m.piano, pianiEdificio: m.pianiEdificio, ascensore: m.ascensore, box: m.box, giardino: m.giardino, balcone: m.balcone, classe: m.classe, speseCondominio: m.speseCondominio, anno: m.anno,
    riscaldamento: m.riscaldamento, descrizione: m.descrizione, foto: [], agenteId: m.agenteId, proprietarioId: m.proprietarioId, mandato: { tipo: m.mandatoTipo, inizio: oggi(), scadenza: oggi() },
    stato: "disponibile", pubblicatoIl: oggi(), mappa: { x: 0, y: 0 },
  }), [m]);
  const compatibili = useMemo(
    () => d.contatti.filter((c) => isBuyer(c) && c.stato !== "chiuso").map((c) => calcolaMatch(c.criteri!, anteprima)).filter((x) => x && x.punteggio >= SOGLIA_COMPATIBILE).length,
    [d.contatti, anteprima],
  );
  const proprietari = d.contatti.filter((c) => (affitto ? c.tipo === "proprietario" : c.tipo === "venditore"));
  const senzaImmobile = proprietari.filter((c) => !d.immobili.some((i) => i.proprietarioId === c.id));

  const valida = (p: number) => {
    const e: Record<string, string> = {};
    if (p === 0 && !/\d/.test(m.indirizzo)) e.indirizzo = "Scrivi via e numero civico, es. Via Dante 12.";
    if (p === 1 && (m.mq < 15 || m.mq > 600)) e.mq = "Superficie tra 15 e 600 m².";
    if (p === 1 && m.piano > m.pianiEdificio) e.piano = "Il piano non può superare i piani dell'edificio.";
    if (p === 2 && m.prezzo < (affitto ? 150 : 10000)) e.prezzo = affitto ? "Il canone sembra troppo basso." : "Il prezzo sembra troppo basso.";
    if (p === 2 && !m.proprietarioId && m.nuovoProprietario.trim().split(" ").length < 2) e.proprietario = "Scegli il proprietario o scrivi nome e cognome di uno nuovo.";
    setErrori(e);
    return !Object.keys(e).length;
  };

  const pubblica = () => {
    for (let p = 0; p < 3; p++) if (!valida(p)) return vai(p);
    let proprietarioId = m.proprietarioId;
    if (!proprietarioId) {
      const [nome, ...resto] = m.nuovoProprietario.trim().split(" ");
      proprietarioId = createContact({ nome, cognome: resto.join(" "), telefono: m.telefonoProprietario || "—", email: "", tipo: affitto ? "proprietario" : "venditore", agenteId: m.agenteId, fonte: "Passaparola" });
    }
    const [cx, cy] = QUARTIERI[m.zona].centro;
    const scad = new Date(); scad.setMonth(scad.getMonth() + m.mesiMandato);
    const id = createProperty({
      ...anteprima, proprietarioId, agenteId: m.agenteId,
      descrizione: m.descrizione || `${m.tipologia} del ${m.anno} in zona ${m.zona}, ${m.locali} locali, ${m.mq} m².`,
      mandato: { tipo: m.mandatoTipo, inizio: oggi(), scadenza: scad.toISOString().slice(0, 10) },
      mappa: { x: Math.round(cx + (Math.random() - 0.5) * 40), y: Math.round(cy + (Math.random() - 0.5) * 30) },
    });
    setCreato({ immobile: { ...anteprima, id }, lista: [] });
  };

  // Dopo il salvataggio, i match si calcolano sui dati veri (con l'immobile appena creato).
  useEffect(() => {
    if (!creato || creato.lista.length) return;
    const i = d.immobili.find((x) => x.id === creato.immobile.id);
    if (i) setCreato({ immobile: i, lista: matchForProperty(d, i.id) });
  }, [d, creato]);

  if (creato) {
    const n = creato.lista.length;
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:py-12">
        <motion.section
          initial={riduci ? false : { opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 380, damping: 26, mass: 0.8 }}
          className="overflow-hidden rounded-[var(--radius-l)] border border-linea bg-bianco shadow-[var(--ombra-m)]"
          aria-live="polite"
        >
          <div className="grid gap-6 p-6 sm:grid-cols-[1fr_170px] sm:p-8">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-ok-testo"><Check size={16} aria-hidden /> {creato.immobile.rif} pubblicato in archivio</p>
              <h1 className="titolo-pagina mt-3">{n === 0 ? "Per ora nessun acquirente in archivio." : n === 1 ? "Hai 1 acquirente per questa casa." : `Hai ${n} acquirenti per questa casa.`}</h1>
              <p className="mt-2 text-carbone-2"><span className="indirizzo text-carbone">{creato.immobile.indirizzo}</span>, <span className="quartiere">{creato.immobile.zona}</span> · <span className="num">{euro(creato.immobile.prezzo)}</span>{n > 0 ? ". Sono ordinati per compatibilità: avvisali prima che lo vedano sui portali." : ". Appena entra qualcuno che la cerca, lo trovi nella pagina Match."}</p>
            </div>
            <Planimetria seme={creato.immobile.id} locali={creato.immobile.locali} mq={creato.immobile.mq} bagni={creato.immobile.bagni} etichette={false} animata className="hidden w-full sm:block" />
          </div>
          {n > 0 && (
            <ul className="divide-y divide-linea border-t border-linea">
              {creato.lista.slice(0, 7).map(({ contatto: c, match }, k) => (
                <motion.li key={c.id} initial={riduci ? false : { opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + k * 0.04, duration: 0.2 }} className="flex items-start gap-3 px-6 py-3 sm:px-8">
                  <Punteggio valore={match.punteggio} size={40} />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{nomeCompleto(c)}</p>
                    <div className="mt-1"><Motivi motivi={match.motivi} compatto max={6} /></div>
                  </div>
                </motion.li>
              ))}
              {n > 7 && <li className="px-6 py-2.5 text-sm text-carbone-2 sm:px-8">e altri {n - 7} nella scheda dell&apos;immobile</li>}
            </ul>
          )}
          <div className="flex flex-wrap gap-2 border-t border-linea bg-nebbia/50 px-6 py-4 sm:px-8">
            {n > 0 && <button className="btn btn-azione" onClick={() => setAvvisa(true)}><MessageCircle size={16} /> Avvisali su WhatsApp</button>}
            <button className="btn btn-linea" onClick={() => apriImmobile(creato.immobile.id)}>Apri la scheda</button>
            <Link href="/immobili" className="btn btn-vuoto">Torna agli immobili</Link>
          </div>
        </motion.section>
        <AvvisaWhatsApp aperta={avvisa} onChiudi={() => setAvvisa(false)} immobile={creato.immobile} lista={creato.lista} />
      </div>
    );
  }

  const num = (k: keyof Modulo) => (e: React.ChangeEvent<HTMLInputElement>) => set({ [k]: Number(e.target.value.replace(/\D/g, "")) || 0 } as Partial<Modulo>);

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href="/immobili" className="text-sm font-semibold text-carbone-2 hover:text-carbone">← Immobili</Link>
          <h1 className="titolo-pagina mt-1">Nuovo immobile</h1>
        </div>
        <p className="text-sm text-carbone-3" aria-live="polite">{salvataAlle ? (salvataAlle === "prima" ? "Bozza ripresa" : `Bozza salvata alle ${salvataAlle}`) : "La bozza si salva da sola"}</p>
      </div>

      <ol className="mt-6 grid grid-cols-4 gap-2" aria-label="Passi">
        {PASSI.map((p, k) => (
          <li key={p}>
            <button onClick={() => (k < passo || valida(passo)) && vai(k)} aria-current={k === passo ? "step" : undefined} className="w-full text-left">
              <span className={`block h-1 rounded-full ${k <= passo ? "bg-cobalto" : "bg-linea"}`} />
              <span className={`mt-2 block text-[0.875rem] font-semibold ${k === passo ? "text-carbone" : "text-carbone-2"}`}><span className="num">{k + 1}</span><span className="hidden sm:inline"> · {p}</span></span>
            </button>
          </li>
        ))}
      </ol>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
        <section className="pannello min-w-0 p-5 sm:p-6">
          <h2 className="display mb-5 text-[1.4rem]">{PASSI[passo]}</h2>
          <AnimatePresence mode="wait">
            <motion.div key={passo} initial={riduci ? false : { opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18 }}>
              {passo === 0 && (
                <div className="grid gap-5">
                  <div className="flex flex-wrap gap-3">
                    <Segmenti etichetta="Contratto" valore={m.contratto} onCambia={(v) => set({ contratto: v, prezzo: v === "affitto" ? 600 : 158000 })} opzioni={[{ valore: "vendita", label: "Vendita" }, { valore: "affitto", label: "Affitto" }]} />
                    <select className="campo w-auto" aria-label="Tipologia" value={m.tipologia} onChange={(e) => set({ tipologia: e.target.value as Tipologia })}>{TIPOLOGIE.map((t) => <option key={t}>{t}</option>)}</select>
                  </div>
                  <Campo label="Indirizzo" errore={errori.indirizzo} aiuto="Via e numero civico. Il civico non compare negli annunci.">{(p) => <input {...p} className="campo" value={m.indirizzo} onChange={(e) => set({ indirizzo: e.target.value })} placeholder="Via Dante 12" autoFocus />}</Campo>
                  <fieldset>
                    <legend className="mb-2 text-[0.875rem] font-semibold text-carbone-2">Quartiere</legend>
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                      {ZONE.map((z) => (
                        <label key={z} className={`flex min-h-11 cursor-pointer items-center rounded-[var(--radius-s)] border px-3 text-sm ${m.zona === z ? "border-cobalto bg-cobalto-velo font-semibold text-cobalto" : "border-linea-forte bg-white"}`}>
                          <input type="radio" name="zona" className="sr-only" checked={m.zona === z} onChange={() => set({ zona: z })} /><span className="quartiere text-sm">{z}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </div>
              )}
              {passo === 1 && (
                <div className="grid gap-4 sm:grid-cols-3">
                  <Campo label="Superficie (m²)" errore={errori.mq}>{(p) => <input {...p} inputMode="numeric" className="campo num" value={m.mq || ""} onChange={num("mq")} />}</Campo>
                  <Campo label="Locali">{(p) => <select {...p} className="campo" value={m.locali} onChange={(e) => set({ locali: Number(e.target.value), bagni: Number(e.target.value) >= 4 ? 2 : m.bagni })}>{[1, 2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}</select>}</Campo>
                  <Campo label="Bagni">{(p) => <select {...p} className="campo" value={m.bagni} onChange={(e) => set({ bagni: Number(e.target.value) })}>{[1, 2, 3].map((n) => <option key={n}>{n}</option>)}</select>}</Campo>
                  <Campo label="Piano" errore={errori.piano} aiuto="0 = piano terra">{(p) => <input {...p} inputMode="numeric" className="campo num" value={m.piano} onChange={num("piano")} />}</Campo>
                  <Campo label="Piani dell'edificio">{(p) => <input {...p} inputMode="numeric" className="campo num" value={m.pianiEdificio} onChange={num("pianiEdificio")} />}</Campo>
                  <Campo label="Classe energetica">{(p) => <select {...p} className="campo" value={m.classe} onChange={(e) => set({ classe: e.target.value as ClasseEnergetica })}>{CLASSI.map((c) => <option key={c}>{c}</option>)}</select>}</Campo>
                  <Campo label="Anno di costruzione">{(p) => <input {...p} inputMode="numeric" className="campo num" value={m.anno} onChange={num("anno")} />}</Campo>
                  <Campo label="Riscaldamento">{(p) => <select {...p} className="campo" value={m.riscaldamento} onChange={(e) => set({ riscaldamento: e.target.value as Modulo["riscaldamento"] })}><option value="autonomo">Autonomo</option><option value="centralizzato">Centralizzato</option></select>}</Campo>
                  <Campo label="Spese condominiali (€/mese)">{(p) => <input {...p} inputMode="numeric" className="campo num" value={m.speseCondominio} onChange={num("speseCondominio")} />}</Campo>
                  <div className="grid grid-cols-2 gap-2 sm:col-span-3 sm:grid-cols-4">
                    <Interruttore label="Ascensore" attivo={m.ascensore} onCambia={(v) => set({ ascensore: v })} />
                    <Interruttore label="Box auto" attivo={m.box} onCambia={(v) => set({ box: v })} />
                    <Interruttore label="Giardino" attivo={m.giardino} onCambia={(v) => set({ giardino: v })} />
                    <Interruttore label="Balcone" attivo={m.balcone} onCambia={(v) => set({ balcone: v })} />
                  </div>
                </div>
              )}
              {passo === 2 && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Campo label={affitto ? "Canone mensile (€)" : "Prezzo richiesto (€)"} errore={errori.prezzo} aiuto={`Provvigione agenzia: ${euro(provvigione(m.prezzo, m.contratto, d.impostazioni))} + IVA`}>{(p) => <input {...p} inputMode="numeric" className="campo num text-lg" value={numero(m.prezzo)} onChange={num("prezzo")} />}</Campo>
                  <Campo label="Agente">{(p) => <select {...p} className="campo" value={m.agenteId} onChange={(e) => set({ agenteId: e.target.value as IdAgente })}>{d.agenti.map((a) => <option key={a.id} value={a.id}>{a.nome} {a.cognome}</option>)}</select>}</Campo>
                  <Campo label={affitto ? "Proprietario" : "Venditore"} errore={errori.proprietario} className="sm:col-span-2">{(p) => (
                    <select {...p} className="campo" value={m.proprietarioId} onChange={(e) => set({ proprietarioId: e.target.value })}>
                      <option value="">Nuovo, lo scrivo qui sotto</option>
                      <optgroup label="Senza immobile in archivio">{senzaImmobile.map((c) => <option key={c.id} value={c.id}>{nomeCompleto(c)}</option>)}</optgroup>
                      <optgroup label="Altri">{proprietari.filter((c) => !senzaImmobile.includes(c)).map((c) => <option key={c.id} value={c.id}>{nomeCompleto(c)}</option>)}</optgroup>
                    </select>
                  )}</Campo>
                  {!m.proprietarioId && (
                    <>
                      <Campo label="Nome e cognome">{(p) => <input {...p} className="campo" value={m.nuovoProprietario} onChange={(e) => set({ nuovoProprietario: e.target.value })} />}</Campo>
                      <Campo label="Telefono">{(p) => <input {...p} inputMode="tel" className="campo num" value={m.telefonoProprietario} onChange={(e) => set({ telefonoProprietario: e.target.value })} />}</Campo>
                    </>
                  )}
                  <div>
                    <p className="mb-1.5 text-[0.875rem] font-semibold text-carbone-2">Mandato</p>
                    <Segmenti etichetta="Tipo di mandato" valore={m.mandatoTipo} onCambia={(v) => set({ mandatoTipo: v })} opzioni={[{ valore: "esclusiva", label: "In esclusiva" }, { valore: "non esclusiva", label: "Non esclusiva" }]} />
                  </div>
                  <Campo label="Durata del mandato">{(p) => <select {...p} className="campo" value={m.mesiMandato} onChange={(e) => set({ mesiMandato: Number(e.target.value) })}>{[3, 6, 9, 12].map((n) => <option key={n} value={n}>{n} mesi</option>)}</select>}</Campo>
                </div>
              )}
              {passo === 3 && (
                <div className="grid gap-4">
                  <Campo label="Descrizione per l'annuncio" aiuto="Se la lasci vuota, viene composta dai dati inseriti.">{(p) => <textarea {...p} rows={6} className="campo" value={m.descrizione} onChange={(e) => set({ descrizione: e.target.value })} placeholder="Luminoso trilocale al secondo piano con ascensore, cucina abitabile e balcone sul cortile…" />}</Campo>
                  <div className="flex items-center gap-4 rounded-[var(--radius-m)] border border-dashed border-linea-forte bg-white p-4">
                    <Planimetria seme={m.indirizzo || "nuovo"} locali={m.locali} mq={m.mq} bagni={m.bagni} etichette={false} className="w-24 shrink-0" />
                    <p className="text-sm text-carbone-2">Le foto si aggiungono dopo il servizio fotografico. Fino ad allora la scheda mostra questa planimetria indicativa.</p>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
          <div className="mt-6 grid grid-cols-2 gap-2 border-t border-linea pt-4 sm:flex sm:items-center">
            <button className="btn btn-vuoto justify-start sm:mr-auto" disabled={passo === 0} onClick={() => vai(passo - 1)}><ArrowLeft size={16} /> Indietro</button>
            <button className="btn btn-vuoto justify-end text-carbone-2 sm:justify-center" onClick={() => { saveDraft(null); setStato(iniziale(io, null)); setSalvataAlle(null); toast("Bozza svuotata", "info"); }}>Svuota</button>
            {passo < PASSI.length - 1 ? (
              <button className="btn btn-azione order-first col-span-2 sm:order-none" onClick={() => valida(passo) && vai(passo + 1)}>Avanti <ArrowRight size={16} /></button>
            ) : (
              <button className="btn btn-azione order-first col-span-2 sm:order-none" onClick={pubblica}><Check size={16} /> Salva immobile</button>
            )}
          </div>
        </section>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start" aria-label="Anteprima">
          <div className="pannello overflow-hidden">
            <div className="grid aspect-[4/3] place-items-center border-b border-linea p-5"><Planimetria seme={m.indirizzo || "nuovo"} locali={m.locali} mq={m.mq} bagni={m.bagni} className="max-h-full w-full" /></div>
            <div className="p-4">
              <p className="num text-[1.15rem] font-semibold">{affitto ? `${euro(m.prezzo)}/mese` : euro(m.prezzo)}</p>
              <p className="indirizzo text-[1.05rem]">{m.indirizzo || "Indirizzo da inserire"}</p>
              <p className="quartiere text-carbone-2">{m.zona}</p>
              <p className="num mt-1 text-sm text-carbone-2">{m.mq} m² · {m.locali} locali · classe {m.classe}</p>
            </div>
          </div>
          <div className="rounded-[var(--radius-m)] bg-carbone p-4 text-white" aria-live="polite">
            <p className="num text-[2rem] font-semibold leading-none">{compatibili}</p>
            <p className="mt-1 text-sm text-white/85">{compatibili === 1 ? "acquirente in archivio è già compatibile" : "acquirenti in archivio sono già compatibili"} con questi dati. Cambia prezzo o metri e il numero si aggiorna.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
