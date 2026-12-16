"use client";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { registra, stato } from "@/lib/moto";
import { Menu } from "./Menu";
import { Lancette } from "./Lancette";
import { useCarrello } from "@/lib/carrello";
import "./guscio.css";

export function Guscio({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const percorso = usePathname();
  const iride = useRef<HTMLDivElement>(null);
  const cursore = useRef<HTMLDivElement>(null);
  const carica = useRef<HTMLDivElement>(null);
  const inTransito = useRef(false);
  const righe = useCarrello();

  // Lenis + ScrollTrigger, una volta sola
  useEffect(() => {
    registra();
    const ridotto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    stato.ridotto = ridotto;
    if (ridotto) return;
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, touchMultiplier: 1.4 });
    stato.lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick, false, true); // prima di tutto: chi legge lo scroll lo trova già aggiornato
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      stato.lenis = null;
    };
  }, []);

  // Loader d'autore: solo alla prima visita, massimo 1,5 s
  useEffect(() => {
    const el = carica.current;
    if (!el || !document.documentElement.classList.contains("primo")) return;
    try {
      localStorage.setItem("tempo-perso:visto", "1");
    } catch {}
    const q = gsap.utils.selector(el);
    const tl = gsap.timeline({
      onComplete: () => document.documentElement.classList.remove("primo"),
    });
    tl.fromTo(q(".carica-nome"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, ease: "tp.molla" }, 0.1)
      .fromTo(q(".carica-sotto"), { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.35)
      .to(el, { clipPath: "circle(0% at 50% 50%)", duration: 0.55, ease: "tp.scatto" }, 0.95);
    return () => {
      tl.kill();
    };
  }, []);

  // Cursore a lente (solo puntatore fine)
  useEffect(() => {
    const el = cursore.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    document.documentElement.classList.add("cursore-lente");
    const x = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3.out" });
    const y = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3.out" });
    const muovi = (e: PointerEvent) => {
      x(e.clientX);
      y(e.clientY);
      const t = e.target as HTMLElement;
      el.classList.toggle("sopra", !!t.closest("a, button, label, [data-cursore]"));
      el.style.visibility = t.closest("[data-senza-cursore]") ? "hidden" : "visible";
    };
    window.addEventListener("pointermove", muovi);
    return () => {
      window.removeEventListener("pointermove", muovi);
      document.documentElement.classList.remove("cursore-lente");
    };
  }, []);

  // Iride: chiude a cerchio dal punto del click, cambia pagina, riapre
  useEffect(() => {
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a || a.target || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname) return; // stessa pagina: ci pensa l'ancora
      e.preventDefault();
      e.stopPropagation();
      vai(url.pathname + url.search + url.hash, e.clientX, e.clientY);
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  });

  function vai(href: string, x = innerWidth / 2, y = innerHeight / 2) {
    const el = iride.current;
    if (!el || inTransito.current) return;
    if (stato.ridotto) {
      router.push(href);
      return;
    }
    inTransito.current = true;
    gsap.fromTo(
      el,
      { clipPath: `circle(0px at ${x}px ${y}px)` },
      {
        clipPath: `circle(150vmax at ${x}px ${y}px)`,
        duration: 0.6,
        ease: "tp.scatto",
        onComplete: () => router.push(href),
      },
    );
  }

  useEffect(() => {
    stato.lenis?.scrollTo(0, { immediate: true });
    if (!location.hash) window.scrollTo(0, 0);
    ScrollTrigger.refresh();
    if (!inTransito.current) return;
    const el = iride.current!;
    gsap.to(el, {
      clipPath: `circle(0px at 50% 50%)`,
      duration: 0.7,
      delay: 0.08,
      ease: "tp.molla",
      onComplete: () => {
        inTransito.current = false;
      },
    });
  }, [percorso]);

  // Scorciatoie da tastiera
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || t.closest("input, textarea, select, [contenteditable]")) return;
      const tasto = e.key.toLowerCase();
      if (tasto === "m") window.dispatchEvent(new Event("tp:menu"));
      if (tasto === "n") vai("/collezione");
      if (tasto === "r") vai("/revisione");
      if (tasto === "c") {
        if (location.pathname === "/") window.dispatchEvent(new CustomEvent("tp:capitolo", { detail: "contatti" }));
        else vai("/#contatti");
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  return (
    <>
      <a href="#contenuto" className="sr">Salta al contenuto</a>
      <Menu />
      <a className="badge-demo mono" href="https://infoapex.eu" target="_blank" rel="noopener">
        Demo · Apex Media
      </a>
      <div id="contenuto">{children}</div>
      <nav className="scorciatoie mono" aria-label="Scorciatoie">
        <Link href="/collezione">Negozio <kbd>N</kbd></Link>
        <Link href="/revisione">Revisione <kbd>R</kbd></Link>
        <Link href="/#contatti">Contatti <kbd>C</kbd></Link>
        <Link href="/carrello">
          Carrello <span className="cifre ottone">{righe.length}</span>
        </Link>
      </nav>
      <div ref={iride} className="iride" aria-hidden="true">
        <Lancette dimensione={64} tacche={4} />
      </div>
      <div ref={cursore} className="lente-cursore" aria-hidden="true">
        <span className="vetro" />
        <span className="punto" />
      </div>
      <div ref={carica} className="carica" aria-hidden="true">
        <div className="carica-in">
          <Lancette dimensione={84} />
          <p className="carica-nome">Tempo Perso</p>
          <p className="carica-sotto mono acciaio">Orologiai dal 1962 · Alessandria</p>
        </div>
      </div>
    </>
  );
}
