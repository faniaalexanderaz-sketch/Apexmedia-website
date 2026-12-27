// Timeline: 12 tracce, testina, clip da spostare, accorciare, tagliare.
import { useEffect, useMemo, useRef, useState } from "react";
import type { Clip, Progetto, Traccia } from "../../core/schema";
import { cartelli } from "../../core/sottotitoli";
import type { RuoloCursore } from "../../agente/strumenti";
import { COLORE_RUOLO, lavora } from "./Agente";
import { Icona } from "./Icona";
import { comando, regia, useStato, vaiA } from "./stato";
import { eAudio, tempo } from "./util";

const ALTEZZA = 26;
const PASSI = [0.1, 0.2, 0.5, 1, 2, 5, 10, 30, 60];

interface Bozza { clip: string; inizio: number; durata: number; traccia: string }

function punti(doc: Progetto, escludi: string, testina: number): number[] {
  const p = [0, doc.impostazioni.durata, testina];
  for (const c of Object.values(doc.clip)) if (c.id !== escludi) p.push(c.inizio, c.inizio + c.durata);
  return p;
}

function vicino(valore: number, candidati: number[], soglia: number): number | null {
  let migliore: number | null = null, distanza = soglia + 1;
  for (const c of candidati) { const d = Math.abs(c - valore); if (d < distanza) { distanza = d; migliore = c; } }
  return distanza <= soglia ? migliore : null;
}

function Testata({ t }: { t: Traccia }) {
  const audio = eAudio(t);
  const spenta = audio ? t.muta : t.nascosta;
  return (
    <div className={t.bloccata ? "testata bloccata" : "testata"} style={{ height: ALTEZZA }}>
      <i className="colore" style={{ background: t.colore }} />
      <span className="testata-nome" title={t.nome}>{t.nome}</span>
      <button className={spenta ? "mini accesa" : "mini"} aria-pressed={spenta}
        title={audio ? (t.muta ? "Riattiva il suono" : "Togli il suono") : (t.nascosta ? "Mostra la traccia" : "Nascondi la traccia")}
        aria-label={`${audio ? "Suono" : "Visibilità"} della traccia ${t.nome}`}
        onClick={() => void comando({ tipo: "imposta_traccia", traccia: t.id, modifiche: audio ? { muta: !t.muta } : { nascosta: !t.nascosta } })}>
        <Icona nome={audio ? (t.muta ? "muto" : "suono") : (t.nascosta ? "occhioChiuso" : "occhio")} misura={14} />
      </button>
      <button className={t.bloccata ? "mini accesa" : "mini"} aria-pressed={t.bloccata} title={t.bloccata ? "Sblocca la traccia" : "Blocca la traccia"} aria-label={`Blocco della traccia ${t.nome}`}
        onClick={() => void comando({ tipo: "imposta_traccia", traccia: t.id, modifiche: { bloccata: !t.bloccata } })}>
        <Icona nome={t.bloccata ? "lucchetto" : "aperto"} misura={14} />
      </button>
    </div>
  );
}

export function Timeline() {
  const doc = useStato((s) => s.progetto!.doc);
  const selezione = useStato((s) => s.selezione);
  const fotogramma = useStato((s) => s.fotogramma);
  const zoom = useStato((s) => s.zoom);
  const inRiproduzione = useStato((s) => s.inRiproduzione);
  const agente = useStato((s) => s.agente);
  const presentazione = useStato((s) => s.presentazione);
  const [bozza, setBozza] = useState<Bozza | null>(null);
  const scorri = useRef<HTMLDivElement>(null);
  const fps = doc.impostazioni.fps;
  const durata = doc.impostazioni.durata;

  // i sottotitoli non sono clip: si calcolano dalle parole dette. Qui si vedono soltanto.
  const sottotitoli = useMemo(() => cartelli(doc), [doc]);
  const ultimaFine = useMemo(() => Object.values(doc.clip).reduce((m, c) => Math.max(m, c.inizio + c.durata), 0), [doc.clip]);
  const totale = Math.max(durata, ultimaFine) + fps * 2;
  const larghezza = Math.ceil(totale * zoom);

  const tacche = useMemo(() => {
    const passo = PASSI.find((p) => p * fps * zoom >= 64) ?? 60;
    const out: { f: number; etichetta: string }[] = [];
    for (let s = 0; s * fps <= totale; s += passo) {
      const f = Math.round(s * fps);
      out.push({ f, etichetta: tempo(f, fps).slice(0, passo < 1 ? 8 : 5) });
    }
    return out;
  }, [fps, zoom, totale]);

  // durante la riproduzione la testina resta in vista
  useEffect(() => {
    const el = scorri.current;
    if (!el || !inRiproduzione) return;
    const x = fotogramma * zoom;
    if (x > el.scrollLeft + el.clientWidth - 40 || x < el.scrollLeft) el.scrollLeft = Math.max(0, x - 80);
  }, [fotogramma, zoom, inRiproduzione]);

  // Cursori del montaggio in diretta: ognuno sta sull'ultima modifica vera fatta da quel mestiere.
  // Si spostano solo quando il motore esegue un comando: niente movimenti a vuoto.
  const alLavoro = lavora(agente);
  const cursori = useMemo(() => {
    if (!agente || !alLavoro) return [];
    const ultimo = Math.max(0, ...Object.values(agente.cursori).map((c) => c?.n ?? 0));
    return (Object.entries(agente.cursori) as [RuoloCursore, NonNullable<(typeof agente.cursori)[RuoloCursore]>][]).map(([ruolo, c]) => {
      const clip = c.clip ? doc.clip[c.clip] : undefined;
      const riga = clip ? Math.max(0, doc.tracce.findIndex((t) => t.id === clip.traccia)) : 0;
      return { ruolo, x: (clip ? clip.inizio : c.fotogramma) * zoom, y: 24 + riga * ALTEZZA, attivo: c.n === ultimo };
    });
  }, [agente, alLavoro, doc.clip, doc.tracce, zoom]);

  // la timeline segue il cursore che ha appena lavorato
  const xAttivo = cursori.find((c) => c.attivo)?.x;
  useEffect(() => {
    const el = scorri.current;
    if (!el || xAttivo === undefined) return;
    if (xAttivo > el.scrollLeft + el.clientWidth - 140 || xAttivo < el.scrollLeft + 20) el.scrollTo({ left: Math.max(0, xAttivo - el.clientWidth / 2), behavior: "smooth" });
  }, [xAttivo]);

  function fotogrammaDa(e: { clientX: number }): number {
    const el = scorri.current!;
    return Math.round((e.clientX - el.getBoundingClientRect().left + el.scrollLeft) / zoom);
  }

  function trascinaTestina(e: React.PointerEvent) {
    if (e.button !== 0) return;
    regia.pausa();
    vaiA(fotogrammaDa(e));
    const muovi = (ev: PointerEvent) => vaiA(fotogrammaDa(ev));
    const su = () => window.removeEventListener("pointermove", muovi);
    window.addEventListener("pointermove", muovi);
    window.addEventListener("pointerup", su, { once: true });
  }

  function prendi(e: React.PointerEvent, c: Clip, modo: "sposta" | "inizio" | "fine") {
    if (e.button !== 0) return;
    e.stopPropagation();
    useStato.setState({ selezione: c.id });
    const traccia = doc.tracce.find((t) => t.id === c.traccia);
    if (!traccia || traccia.bloccata) return;
    const x0 = e.clientX, y0 = e.clientY;
    const indice = doc.tracce.indexOf(traccia);
    const soglia = Math.max(1, Math.round(7 / zoom));
    const agganci = punti(doc, c.id, useStato.getState().fotogramma);
    let ultima: Bozza = { clip: c.id, inizio: c.inizio, durata: c.durata, traccia: c.traccia };
    let mosso = false;
    const muovi = (ev: PointerEvent) => {
      if (Math.abs(ev.clientX - x0) > 3 || Math.abs(ev.clientY - y0) > 8) mosso = true;
      if (!mosso) return;
      const df = Math.round((ev.clientX - x0) / zoom);
      if (modo === "sposta") {
        let inizio = Math.max(0, c.inizio + df);
        const a = vicino(inizio, agganci, soglia), b = vicino(inizio + c.durata, agganci, soglia);
        if (a !== null) inizio = a; else if (b !== null) inizio = Math.max(0, b - c.durata);
        const altra = doc.tracce[Math.max(0, Math.min(doc.tracce.length - 1, indice + Math.round((ev.clientY - y0) / ALTEZZA)))]!;
        const va = !altra.bloccata && eAudio(altra) === eAudio(traccia) ? altra.id : c.traccia;
        ultima = { clip: c.id, inizio, durata: c.durata, traccia: va };
      } else if (modo === "inizio") {
        const fine = c.inizio + c.durata;
        let ini = Math.max(0, Math.min(fine - 1, c.inizio + df));
        const a = vicino(ini, agganci, soglia);
        if (a !== null && a < fine) ini = a;
        ultima = { clip: c.id, inizio: ini, durata: fine - ini, traccia: c.traccia };
      } else {
        let fine = Math.max(c.inizio + 1, c.inizio + c.durata + df);
        const a = vicino(fine, agganci, soglia);
        if (a !== null && a > c.inizio) fine = a;
        ultima = { clip: c.id, inizio: c.inizio, durata: fine - c.inizio, traccia: c.traccia };
      }
      setBozza(ultima);
    };
    const su = async () => {
      window.removeEventListener("pointermove", muovi);
      if (mosso) {
        if (modo === "sposta" && (ultima.inizio !== c.inizio || ultima.traccia !== c.traccia)) {
          await comando({ tipo: "sposta_clip", clip: c.id, inizio: ultima.inizio, ...(ultima.traccia !== c.traccia ? { traccia: ultima.traccia } : {}) });
        } else if (modo === "inizio" && ultima.inizio !== c.inizio) {
          await comando({ tipo: "ridimensiona_clip", clip: c.id, lato: "inizio", fotogramma: ultima.inizio });
        } else if (modo === "fine" && ultima.durata !== c.durata) {
          await comando({ tipo: "ridimensiona_clip", clip: c.id, lato: "fine", fotogramma: ultima.inizio + ultima.durata });
        }
      }
      setBozza(null);
    };
    window.addEventListener("pointermove", muovi);
    window.addEventListener("pointerup", () => void su(), { once: true });
  }

  const perTraccia = useMemo(() => {
    const m = new Map<string, Clip[]>();
    for (const c of Object.values(doc.clip)) {
      const t = bozza?.clip === c.id ? bozza.traccia : c.traccia;
      if (!m.has(t)) m.set(t, []);
      m.get(t)!.push(c);
    }
    return m;
  }, [doc.clip, bozza]);

  return (
    <section className="timeline" aria-label="Timeline">
      <div className="timeline-barra">
        <span className="timeline-titolo">Timeline</span>
        <span className="timeline-aiuto">Spazio: riproduci · S: taglia · ⌫: elimina · ⌘Z: annulla</span>
        <label className="zoom">Zoom
          <input type="range" min={0.5} max={20} step={0.1} value={zoom} onChange={(e) => useStato.setState({ zoom: Number(e.target.value) })} aria-label="Zoom della timeline" />
        </label>
      </div>
      <div className="timeline-corpo">
        <div className="testate">
          <div className="righello-angolo" />
          {doc.tracce.map((t) => <Testata key={t.id} t={t} />)}
        </div>
        <div className="scorri" ref={scorri}>
          <div className="piste" style={{ width: larghezza }}>
            <div className="righello" onPointerDown={trascinaTestina}>
              {tacche.map((t) => <span key={t.f} className="tacca" style={{ left: t.f * zoom }}>{t.etichetta}</span>)}
            </div>
            {doc.tracce.map((t) => (
              <div key={t.id} className={`pista${t.bloccata ? " bloccata" : ""}${(eAudio(t) ? t.muta : t.nascosta) ? " spenta" : ""}`} style={{ height: ALTEZZA }}
                onPointerDown={(e) => { if (e.target === e.currentTarget) useStato.setState({ selezione: null }); }}>
                {t.tipo === "sottotitoli" && sottotitoli.map((c, i) => (
                  <div key={i} className="cartello" style={{ left: c.da * zoom, width: Math.max(2, (c.a - c.da) * zoom - 1) }} title={c.righe.map((r) => r.map((w) => w.t).join(" ")).join(" / ")}>
                    <span className="clip-nome">{c.righe.map((r) => r.map((w) => w.t).join(" ")).join(" ")}</span>
                  </div>
                ))}
                {(perTraccia.get(t.id) ?? []).map((c) => {
                  const b = bozza?.clip === c.id ? bozza : c;
                  return (
                    <div key={c.id} role="button" tabIndex={0} aria-label={`Clip ${c.nome || c.tipo} sulla traccia ${t.nome}`} aria-pressed={selezione === c.id}
                      className={`clip tipo-${c.tipo}${selezione === c.id ? " scelta" : ""}${bozza?.clip === c.id ? " in-mano" : ""}`}
                      style={{ left: b.inizio * zoom, width: Math.max(3, b.durata * zoom), background: t.colore }}
                      onPointerDown={(e) => prendi(e, c, "sposta")}
                      onKeyDown={(e) => { if (e.key === "Enter") useStato.setState({ selezione: c.id }); }}>
                      <i className="maniglia sx" onPointerDown={(e) => prendi(e, c, "inizio")} />
                      <span className="clip-nome">{c.bloccata && <Icona nome="lucchetto" misura={11} />}{c.tipo === "scena" ? (c.scena?.parola.testo.toLocaleUpperCase("it") || "Scena") : c.tipo === "testo" ? (c.testo?.contenuto || "Testo") : presentazione ? c.tipo : (c.nome || c.tipo)}</span>
                      <i className="maniglia dx" onPointerDown={(e) => prendi(e, c, "fine")} />
                    </div>
                  );
                })}
              </div>
            ))}
            <div className="fine-video" style={{ left: durata * zoom, width: Math.max(0, larghezza - durata * zoom) }} title="Qui finisce il video" />
            {cursori.map((c, i) => (
              // ogni mestiere ha la sua riga per il nome: due cursori sulla stessa clip restano leggibili
              <div key={c.ruolo} className={c.attivo ? "cursore attivo" : "cursore"} style={{ transform: `translate(${c.x}px, ${c.y}px)`, color: COLORE_RUOLO[c.ruolo], ["--riga" as string]: i % 3 }} data-ruolo={c.ruolo}>
                <svg width="14" height="18" viewBox="0 0 14 18" aria-hidden="true"><path d="M1 1v14l4-3.500 2.700 5.500 2.300-1.100-2.700-5.400H13z" fill="currentColor" stroke="#111" strokeWidth="1" /></svg>
                <span>{c.ruolo}</span>
              </div>
            ))}
            <div className="testina" style={{ left: fotogramma * zoom }}><i /></div>
          </div>
        </div>
      </div>
    </section>
  );
}
