"use client";
// Guscio comune a tutte le viste: nebbia, scorrimento morbido, indice, comando fisso, carrello, scaffale, cursore, loader.
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { creaMotore } from "@/lib/nebbia-motore";
import { DENSITA_BASE, impostaBase, nebbia } from "@/lib/nebbia";
import { gsapPronto, menoMovimento, ScrollTrigger } from "@/lib/movimento";
import { scorri } from "@/lib/scorri";
import { useNegozio } from "@/lib/negozio";
import { Indice } from "./Indice";
import { Comando } from "./Comando";
import { Carrello } from "./Carrello";
import { Scaffale } from "./Scaffale";
import { Cursore } from "./Cursore";
import { Loader } from "./Loader";

export function Guscio({ children }: { children: React.ReactNode }) {
  const tela = useRef<HTMLCanvasElement>(null);
  const [ferma, setFerma] = useState(false);
  const percorso = usePathname();
  const primo = useRef(true);

  // nebbia + scorrimento
  useEffect(() => {
    gsapPronto();
    document.documentElement.classList.add("js");
    const ridotto = menoMovimento();
    const leggero = innerWidth < 760 || (navigator.hardwareConcurrency ?? 8) <= 4;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) impostaBase(0.8);
    const motore = tela.current ? creaMotore(tela.current, { statico: ridotto, leggero }) : null;
    if (!motore) setFerma(true);
    nebbia.collega(motore);
    motore?.impostaDensita(DENSITA_BASE, true);
    // la nebbia parte appena il browser respira: prima contano testo e interazioni
    const ric = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 120));
    ric(() => motore?.avvia(), { timeout: 700 });

    let lenis: Lenis | null = null;
    if (!ridotto) {
      lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
      scorri.collega(lenis);
      lenis.on("scroll", (e: Lenis) => {
        ScrollTrigger.update();
        motore?.scroll(e.scroll);
      });
      const tick = (t: number) => lenis?.raf(t * 1000);
      gsapPronto().ticker.add(tick);
      gsapPronto().ticker.lagSmoothing(0);
      return () => {
        gsapPronto().ticker.remove(tick);
        lenis?.destroy();
        scorri.collega(null);
        motore?.distruggi();
        nebbia.collega(null);
      };
    }
    const sc = () => motore?.scroll(scrollY);
    addEventListener("scroll", sc, { passive: true });
    return () => {
      removeEventListener("scroll", sc);
      motore?.distruggi();
      nebbia.collega(null);
    };
  }, []);

  // il dito o il cursore diradano la nebbia; le voci dell'indice diventano nitide quando passa la scia
  useEffect(() => {
    const voci = () => Array.from(document.querySelectorAll<HTMLElement>("[data-nitido]"));
    let elenco = voci();
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (fine) elenco.forEach((v) => (v.style.setProperty("--b", "1.2px"), v.style.setProperty("--o", "0.7")));
    const muovi = (x: number, y: number) => {
      nebbia.traccia(x, y);
      if (!fine) return;
      if (!elenco.length || !elenco[0].isConnected) elenco = voci();
      for (const v of elenco) {
        const r = v.getBoundingClientRect();
        const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
        if (d < 170) {
          v.style.setProperty("--b", "0px");
          v.style.setProperty("--o", "1");
          clearTimeout(Number(v.dataset.t));
          v.dataset.t = String(
            setTimeout(() => {
              v.style.setProperty("--b", "1.2px");
              v.style.setProperty("--o", "0.7");
            }, 2600),
          );
        }
      }
    };
    const pm = (e: PointerEvent) => muovi(e.clientX, e.clientY);
    const tm = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) muovi(t.clientX, t.clientY);
    };
    addEventListener("pointermove", pm, { passive: true });
    addEventListener("touchmove", tm, { passive: true });
    addEventListener("touchstart", tm, { passive: true });
    return () => {
      removeEventListener("pointermove", pm);
      removeEventListener("touchmove", tm);
      removeEventListener("touchstart", tm);
    };
  }, []);

  // ogni nuova vista: in cima (o all'ancora) e la nebbia si dirada
  useEffect(() => {
    if (primo.current) {
      primo.current = false;
      return;
    }
    const hash = location.hash.slice(1);
    scorri.a(0, true);
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      if (hash) setTimeout(() => scorri.a(hash, true), 60);
      nebbia.dirada();
    });
  }, [percorso]);

  // scorciatoie: N negozio, C carrello, Esc chiude
  const apri = useNegozio((s) => s.apri);
  const apriScaffale = useNegozio((s) => s.apriScaffale);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || t.closest("input, textarea, select, [contenteditable]")) return;
      const s = useNegozio.getState();
      if (e.key === "Escape") {
        if (s.aperto) apri(false);
        if (s.scaffale) apriScaffale(false);
      } else if (e.key.toLowerCase() === "n") apriScaffale(!s.scaffale);
      else if (e.key.toLowerCase() === "c") apri(!s.aperto);
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [apri, apriScaffale]);

  return (
    <>
      <a className="salta" href="#contenuto">
        Salta al contenuto
      </a>
      <Indice />
      <div id="contenuto">{children}</div>
      {ferma ? <div className="nebbia-ferma" aria-hidden /> : <canvas ref={tela} className="nebbia-tela" aria-hidden />}
      <Comando />
      <Scaffale />
      <Carrello />
      <Cursore />
      <Loader />
    </>
  );
}
