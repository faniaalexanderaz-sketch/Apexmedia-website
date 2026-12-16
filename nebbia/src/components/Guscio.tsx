"use client";
// Guscio comune a tutte le viste: nebbia, scorrimento morbido, testata, carrello, cursore.
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Lenis from "lenis";
import { creaMotore } from "@/lib/nebbia-motore";
import { DENSITA_BASE, impostaBase, nebbia } from "@/lib/nebbia";
import { gsapPronto, menoMovimento, ScrollTrigger } from "@/lib/movimento";
import { scorri } from "@/lib/scorri";
import { useNegozio } from "@/lib/negozio";
import { useBanco } from "@/lib/banco";
import { Testata } from "./Testata";
import { Carrello } from "./Carrello";
import { Cursore } from "./Cursore";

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
    impostaBase(matchMedia("(hover: hover) and (pointer: fine)").matches ? 0.72 : 0.6);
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

  // il dito o il cursore diradano la nebbia
  useEffect(() => {
    const pm = (e: PointerEvent) => nebbia.traccia(e.clientX, e.clientY);
    const tm = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) nebbia.traccia(t.clientX, t.clientY);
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

  // ogni nuova vista: in cima (o all'ancora) e la nebbia si dirada.
  // Tra l'organo e una formula invece non si muove niente: il foglio si apre sopra il banco.
  const prima = useRef(percorso);
  useEffect(() => {
    const banco = (x: string) => x === "/" || x.startsWith("/profumi/");
    const daBanco = banco(prima.current) && banco(percorso);
    prima.current = percorso;
    if (primo.current) {
      primo.current = false;
      return;
    }
    if (daBanco) return;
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
  const apriCassetto = useBanco((s) => s.apriCassetto);
  const router = useRouter();
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || t.closest("input, textarea, select, [contenteditable]")) return;
      const s = useNegozio.getState();
      if (e.key === "Escape") {
        if (s.aperto) apri(false);
      } else if (e.key.toLowerCase() === "n") {
        const b = useBanco.getState();
        apriCassetto(b.cassetto === "bottega" ? null : "bottega");
        if (location.pathname !== "/" && !location.pathname.startsWith("/profumi")) router.push("/");
      } else if (e.key.toLowerCase() === "c") apri(!s.aperto);
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [apri, apriCassetto, router]);

  return (
    <>
      <a className="salta" href="#contenuto">
        Salta al contenuto
      </a>
      <Testata />
      <div id="contenuto">{children}</div>
      {ferma ? <div className="nebbia-ferma" aria-hidden /> : <canvas ref={tela} className="nebbia-tela" aria-hidden />}
      <Carrello />
      <Cursore />
    </>
  );
}
