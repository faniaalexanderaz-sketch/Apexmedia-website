"use client";
/* Il guscio del sito: decide se usare la scena 3D o le pagine piatte, ascolta rotella, tasti e dita,
   e posa le pagine HTML sopra la carta. */
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { PAGINE, type IdPagina } from "@data/pagine";
import { calcolaLayout, facce, nPosizioni } from "@/lib/misure";
import {
  apri, avanti, chiudi, eOccupato, imprimi, indietro, iniziaTrascino, misuraFinestra, muoviTrascino, rilasciaTrascino, usaLibro, vai, vaiAPagina,
} from "@/lib/libro";
import { usaArchivio } from "@/lib/archivio";
import { impostaAudio, suona } from "@/lib/suoni";
import { VIAGGI } from "@data/viaggi";
import { Foglio } from "./Foglio";
import { CONTENUTI } from "./pagine";
import { Apex, Barra, Comando, Cursore, Eroe, Fondo, Ingresso, Linguette, Sfoglia } from "./guscio/parti";

const Scena = lazy(() => import("./scena/Scena"));

/* I contenuti delle pagine sono elementi creati una volta sola: quando il guscio si ridisegna (misure, fase, sfogliata)
   React li salta, e ogni pagina si aggiorna solo per lo stato che legge. Un confine Suspense per pagina divide l'idratazione. */
const CONTENUTI_STABILI = PAGINE.map((p) => {
  const C = CONTENUTI[p.id];
  return (
    <Suspense key={p.id} fallback={null}>
      <C />
    </Suspense>
  );
});

type Font = { titoli: string; dati: string; timbri: string };

function rilevaStatico(): boolean {
  const q = new URLSearchParams(location.search).get("statico");
  if (q === "1") return true;
  if (q === "0") return false;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (mem !== undefined && mem <= 2) return true;
  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) return true;
  try {
    const c = document.createElement("canvas");
    if (!(c.getContext("webgl2") || c.getContext("webgl"))) return true;
  } catch {
    return true;
  }
  return false;
}

/* controlli che usano già le frecce: lì le frecce non sfogliano */
const campo = (t: EventTarget | null) => t instanceof HTMLElement && !!t.closest('input, select, textarea, [contenteditable], [role="tab"], [role="radio"], [role="slider"]');
/* dove PagSu e PagGiù servono a scorrere un riquadro o un testo lungo */
const scorre = (t: EventTarget | null) => t instanceof HTMLElement && !!t.closest("textarea, select, .scorre");

export function Passaporto() {
  const s = usaLibro();
  const audio = usaArchivio((a) => a.audio);
  const [font, setFont] = useState<Font | null>(null);
  const [scena, setScena] = useState(false);
  const pagine = useRef<HTMLDivElement>(null);

  /* avvio: memoria, misure, modalità */
  useEffect(() => {
    void usaArchivio.persist.rehydrate();
    const statico = rilevaStatico();
    misuraFinestra();
    const gia = usaArchivio.getState().audio;
    usaLibro.setState({ pronto: true, statico, fase: gia === null ? "ingresso" : "chiuso" });
    const cs = getComputedStyle(document.documentElement);
    const f = { titoli: cs.getPropertyValue("--font-petrona").trim() || "Georgia", dati: cs.getPropertyValue("--font-cutive").trim() || "monospace", timbri: cs.getPropertyValue("--font-stardos").trim() || "monospace" };
    // i caratteri servono al canvas della copertina e dei timbri: si aspettano prima di disegnare
    const attese = [`600 40px ${f.titoli}`, `500 40px ${f.titoli}`, `400 20px ${f.dati}`, `700 30px ${f.timbri}`].map((x) => document.fonts.load(x).catch(() => []));
    void Promise.race([Promise.all(attese), new Promise((r) => setTimeout(r, 2500))]).then(() => setFont(f));
    // il render del passaporto chiuso si scarica a pagina ferma, così è pronto quando l'ingresso si alza
    const posa = matchMedia("(max-width: 699px)").matches ? "m" : matchMedia("(max-aspect-ratio: 118/100)").matches ? "t" : "d";
    const anticipa = window.setTimeout(() => {
      new Image().src = `/pose/chiuso-${posa}.webp`;
    }, 1500);
    let coda = 0;
    const ridimensiona = () => {
      cancelAnimationFrame(coda);
      coda = requestAnimationFrame(misuraFinestra);
    };
    window.addEventListener("resize", ridimensiona);
    return () => {
      window.clearTimeout(anticipa);
      window.removeEventListener("resize", ridimensiona);
    };
  }, []);

  /* la scena si carica dopo la scelta dell'audio; chi torna la trova appena il browser è libero */
  useEffect(() => {
    if (!s.pronto || s.statico || s.colonna || scena || s.fase === "ingresso") return;
    const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(() => setScena(true), { timeout: 1200 });
    else setTimeout(() => setScena(true), 200);
  }, [s.pronto, s.statico, s.colonna, s.fase, scena]);

  /* l'audio parte solo dopo un gesto di chi ha già scelto "Con audio" */
  useEffect(() => {
    if (audio === null) return;
    if (!audio) {
      impostaAudio(false);
      return;
    }
    const via = () => impostaAudio(true);
    window.addEventListener("pointerdown", via, { once: true });
    window.addEventListener("keydown", via, { once: true });
    return () => {
      window.removeEventListener("pointerdown", via);
      window.removeEventListener("keydown", via);
    };
  }, [audio]);

  /* indirizzo con #pagina: si apre lì */
  const partito = useRef(false);
  useEffect(() => {
    if (partito.current || s.fase !== "chiuso" || !(s.statico || s.treD)) return;
    partito.current = true;
    const id = decodeURIComponent(location.hash.slice(1));
    if (PAGINE.some((p) => p.id === id)) void vaiAPagina(id as IdPagina);
  }, [s.fase, s.statico, s.treD]);

  /* rotella e tasti */
  useEffect(() => {
    let somma = 0;
    let ultimo = 0;
    let attesa = false;
    const rotella = (e: WheelEvent) => {
      const f = usaLibro.getState().fase;
      if (f === "ingresso" || e.ctrlKey || usaLibro.getState().colonna) return;
      const t = e.target as HTMLElement;
      if (t.closest?.(".scorre, dialog, .apex-p, select")) return;
      const ora = performance.now();
      if (ora - ultimo > 160) {
        somma = 0;
        attesa = false;
      }
      ultimo = ora;
      if (attesa || eOccupato()) return;
      somma += Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(somma) < 48) return;
      const giu = somma > 0;
      somma = 0;
      attesa = true;
      if (f === "chiuso") {
        if (giu) void apri();
      } else if (giu) void avanti();
      else if (usaLibro.getState().pos === 0) void chiudi();
      else void indietro();
    };
    const tasto = (e: KeyboardEvent) => {
      const st = usaLibro.getState();
      if (st.fase === "ingresso" || st.colonna || e.altKey || e.metaKey || e.ctrlKey) return;
      if (document.querySelector("dialog[open]")) return;
      const inCampo = campo(e.target);
      const inScorre = scorre(e.target);
      if (st.fase === "chiuso") {
        if ((e.key === "ArrowRight" || e.key === "PageDown") && !inCampo) {
          e.preventDefault();
          void apri();
        }
        return;
      }
      const k = e.key;
      if ((k === "PageDown" && !inScorre) || (k === "ArrowRight" && !inCampo)) {
        e.preventDefault();
        void avanti();
      } else if ((k === "PageUp" && !inScorre) || (k === "ArrowLeft" && !inCampo)) {
        e.preventDefault();
        void indietro();
      } else if (k === "Home" && !inCampo) {
        e.preventDefault();
        void vai(0);
      } else if (k === "End" && !inCampo) {
        e.preventDefault();
        void vai(nPosizioni(st.modo) - 1);
      } else if (k === "Escape" && !inCampo) {
        void chiudi();
      }
    };
    window.addEventListener("wheel", rotella, { passive: true });
    window.addEventListener("keydown", tasto);
    return () => {
      window.removeEventListener("wheel", rotella);
      window.removeEventListener("keydown", tasto);
    };
  }, []);

  /* trascinare una pagina: con il dito ovunque, con il mouse dai bordi esterni */
  useEffect(() => {
    const el = pagine.current;
    if (!el) return;
    let giu: { id: number; x: number; y: number; t: number; mouse: boolean; bordo: number } | null = null;
    let attivo = false;
    let finto = false; // senza 3D non c'è foglio da trascinare: si decide al rilascio
    let avantiVerso = true;
    let ultimoX = 0;
    let ultimoT = 0;
    let vel = 0;
    const larghezza = () => {
      const st = usaLibro.getState();
      const L = calcolaLayout(st.vw, st.vh, st.pos);
      return L.dx.w * (st.modo === "doppia" ? 1.7 : 0.9);
    };
    const premi = (e: PointerEvent) => {
      if (usaLibro.getState().fase !== "aperto" || usaLibro.getState().colonna || !e.isPrimary || e.button !== 0) return;
      const t = e.target as HTMLElement;
      const orecchia = t.closest<HTMLElement>(".orecchia");
      if (e.pointerType === "mouse" && !orecchia) return;
      if (t.closest('input[type="range"], select, dialog, .ferma-gesto')) return;
      giu = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), mouse: e.pointerType === "mouse", bordo: orecchia ? (orecchia.dataset.verso === "avanti" ? 1 : -1) : 0 };
      attivo = false;
      finto = false;
    };
    const muovi = (e: PointerEvent) => {
      if (!giu || e.pointerId !== giu.id) return;
      const dx = e.clientX - giu.x;
      const dy = e.clientY - giu.y;
      if (!attivo && !finto) {
        if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.3) {
          if (Math.abs(dy) > 14 && !giu.mouse) giu = null; // è uno scorrimento verticale
          return;
        }
        avantiVerso = dx < 0;
        if (giu.bordo && (giu.bordo > 0) !== avantiVerso) return;
        if (iniziaTrascino(avantiVerso)) attivo = true;
        else finto = true;
        try {
          el.setPointerCapture(e.pointerId);
        } catch {}
        ultimoX = e.clientX;
        ultimoT = performance.now();
      }
      if (attivo) {
        const ora = performance.now();
        if (ora > ultimoT) vel = (e.clientX - ultimoX) / (ora - ultimoT);
        ultimoX = e.clientX;
        ultimoT = ora;
        muoviTrascino(((avantiVerso ? -dx : dx) - 10) / larghezza());
      }
    };
    const lascia = (e: PointerEvent) => {
      if (!giu || e.pointerId !== giu.id) return;
      const dx = e.clientX - giu.x;
      const g = giu;
      giu = null;
      if (attivo) {
        const p = ((avantiVerso ? -dx : dx) - 10) / larghezza();
        const lancio = (avantiVerso ? -vel : vel) > 0.45;
        void rilasciaTrascino(e.type !== "pointercancel" && (p > 0.3 || (lancio && p > 0.06)));
        zittisciClic();
      } else if (finto) {
        if (Math.abs(dx) > 44 && e.type !== "pointercancel") void (avantiVerso ? avanti() : indietro());
        zittisciClic();
      } else if (g.bordo && Math.abs(dx) < 6 && performance.now() - g.t < 500) {
        void (g.bordo > 0 ? avanti() : indietro());
      }
      attivo = false;
      finto = false;
    };
    const zittisciClic = () => {
      const ferma = (ev: Event) => {
        ev.stopPropagation();
        ev.preventDefault();
      };
      window.addEventListener("click", ferma, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", ferma, { capture: true }), 80);
    };
    const radice = el.parentElement!;
    radice.addEventListener("pointerdown", premi);
    window.addEventListener("pointermove", muovi);
    window.addEventListener("pointerup", lascia);
    window.addEventListener("pointercancel", lascia);
    return () => {
      radice.removeEventListener("pointerdown", premi);
      window.removeEventListener("pointermove", muovi);
      window.removeEventListener("pointerup", lascia);
      window.removeEventListener("pointercancel", lascia);
    };
  }, []);

  /* i timbri si imprimono la prima volta che si guarda una pagina di visti */
  const [sx, dx] = facce(s.modo, s.pos);
  useEffect(() => {
    if (s.fase !== "aperto" || s.inVolo) return;
    const viste = [sx, dx].filter((p): p is number => p !== null).map((p) => PAGINE[p].id);
    const gruppo = viste.includes("visti-1") ? "a" : viste.includes("visti-2") ? "b" : null;
    if (!gruppo) return;
    const t = setTimeout(() => {
      if (usaLibro.getState().treD && !usaLibro.getState().statico) {
        imprimi(gruppo);
        return;
      }
      const gia = usaArchivio.getState().timbrati;
      const nuovi = VIAGGI.filter((v) => v.gruppo === gruppo && !gia.includes(v.slug)).map((v) => v.slug);
      if (!nuovi.length) return;
      nuovi.forEach((_, i) => suona("timbro", 0.1 + i * 0.26));
      usaArchivio.getState().timbra(nuovi);
    }, 380);
    return () => clearTimeout(t);
  }, [s.fase, s.inVolo, sx, dx]);

  const L = useMemo(() => calcolaLayout(s.vw, s.vh, s.pos), [s.vw, s.vh, s.pos]);
  const piatta = s.statico || !s.treD || s.colonna;
  const colonna = s.pronto && s.colonna;
  const classi = ["app", s.pronto ? s.fase : "ingresso-attesa", s.fase === "ingresso" ? "ingresso-on" : "", piatta ? "piatta" : "", s.treD && !piatta ? "tred" : "", colonna ? "colonna" : "", s.modo].join(" ");
  // in colonna ogni pagina ha la sua misura di progetto, al massimo 10 px per unità
  const [W, H] = s.formato === "d" ? [56, 74] : [36, 60];
  const uc = Math.min(10, (s.vw - 24) / W);
  const rettColonna = { x: 0, y: 0, w: uc * W, h: uc * H };
  const inIngresso = s.fase === "ingresso";

  return (
    <div className={classi}>
      <a className="salta" href="#pagine" inert={inIngresso} onClick={(e) => { e.preventDefault(); void vaiAPagina("indice"); }}>
        Apri il passaporto e vai all&apos;indice
      </a>
      <Fondo />
      <div className="scena-guscio" aria-hidden="true">
        {scena && font && (
          <Suspense fallback={null}>
            <Scena font={font} leggero={s.vw < 700 || s.formato === "m"} />
          </Suspense>
        )}
      </div>
      <Barra />
      <Eroe />
      <main id="pagine" className="pagine" ref={pagine}>
        {PAGINE.map((p, i) => {
          const rett = colonna ? rettColonna : s.pronto && s.fase === "aperto" ? (i === sx ? L.sx : i === dx ? L.dx : null) : null;
          return (
            <Foglio key={p.id} i={i} rett={rett} bordo={i === sx ? "sx" : "dx"}>
              {CONTENUTI_STABILI[i]}
            </Foglio>
          );
        })}
      </main>
      {s.pronto && s.fase === "aperto" && !colonna && (
        <>
          {s.modo === "doppia" && L.sx && <div className="orecchia" data-verso="indietro" style={{ left: L.sx.x, top: L.sx.y, width: 46, height: L.sx.h }} />}
          {s.modo === "doppia" && <div className="orecchia" data-verso="avanti" style={{ left: L.dx.x + L.dx.w - 46, top: L.dx.y, width: 46, height: L.dx.h }} />}
        </>
      )}
      <Linguette L={L} />
      <Sfoglia />
      <Comando />
      <Apex />
      <Cursore />
      <Ingresso />
    </div>
  );
}
