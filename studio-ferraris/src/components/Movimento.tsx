"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { impostaLenis, scorriA } from "@/lib/scorri";

gsap.registerPlugin(ScrollTrigger, SplitText);

/** Aspetta la fine del loader (solo alla prima visita) prima di far partire il frontespizio. */
function quandoPronto(fn: () => void) {
  const w = window as unknown as { __fbPronto?: boolean };
  if (w.__fbPronto || !document.documentElement.classList.contains("prima-visita")) return fn();
  const h = () => fn();
  window.addEventListener("fb:pronto", h, { once: true });
  return () => window.removeEventListener("fb:pronto", h);
}

export function Movimento() {
  const pathname = usePathname();

  // Lenis: una volta sola, solo se si anima.
  useEffect(() => {
    const anima = document.documentElement.classList.contains("anima");
    let l: Lenis | null = null;
    if (anima) {
      l = new Lenis({ duration: 1.05, easing: (t) => 1 - Math.pow(1 - t, 3) });
      impostaLenis(l);
      l.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => l!.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      return () => {
        gsap.ticker.remove(tick);
        l?.destroy();
        impostaLenis(null);
      };
    }
  }, []);

  // Clic su "#art-3" o "/#art-3" dalla home: scorrimento morbido e fuoco sull'articolo.
  useEffect(() => {
    const clic = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
      if (scorriA(decodeURIComponent(url.hash.slice(1)))) {
        e.preventDefault();
        window.dispatchEvent(new Event("fb:navigato"));
      }
    };
    document.addEventListener("click", clic);
    return () => document.removeEventListener("click", clic);
  }, []);

  // Arrivo su /#art-6 da un'altra pagina.
  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    const t = setTimeout(() => scorriA(id), 120);
    return () => clearTimeout(t);
  }, [pathname]);

  // Rivelazioni, rifatte a ogni cambio di pagina.
  useEffect(() => {
    if (!document.documentElement.classList.contains("anima")) return;
    let staccaPronto: (() => void) | void;
    let ctx: gsap.Context | null = null;
    const avvia = () => {
    ctx = gsap.context(() => {
      // Foto: tendina orizzontale da sinistra.
      gsap.utils.toArray<HTMLElement>("[data-tendina]").forEach((el) => {
        const img = el.querySelector("img");
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 85%", once: true } });
        tl.to(el, { clipPath: "inset(0 0% 0 0)", duration: 0.9, ease: "power3.inOut" });
        if (img) tl.to(img, { scale: 1, duration: 0.9, ease: "power2.out" }, 0.15);
      });

      // Titoli: righe che salgono da sotto una maschera.
      const titoli = gsap.utils.toArray<HTMLElement>("[data-righe]");
      titoli.forEach((el) => {
        const subito = el.hasAttribute("data-subito");
        const split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "riga-split" });
        gsap.set(split.lines, { yPercent: 105 });
        const anima = () =>
          gsap.to(split.lines, { yPercent: 0, duration: 0.85, ease: "power3.out", stagger: 0.08, delay: subito ? 0.05 : 0 });
        if (subito) {
          staccaPronto = quandoPronto(anima);
        } else {
          ScrollTrigger.create({ trigger: el, start: "top 88%", once: true, onEnter: anima });
        }
      });

      // Note a margine: entrano allineate alla riga del comma a cui si riferiscono.
      gsap.utils.toArray<HTMLElement>("[data-nota]").forEach((el) => {
        const riga = el.closest(".comma, .materia__interno, .esito, .prenota") ?? el;
        gsap.fromTo(
          el,
          { opacity: 0, x: 14 },
          { opacity: 1, x: 0, duration: 0.6, ease: "power2.out", delay: 0.25, scrollTrigger: { trigger: riga, start: "top 80%", once: true } },
        );
      });

      // Blocchi di testo semplici.
      gsap.utils.toArray<HTMLElement>("[data-sale]").forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } },
        );
      });

      // Numeri degli articoli: le cifre scorrono come un contatore.
      gsap.utils.toArray<HTMLElement>("[data-contatore]").forEach((el) => {
        const nastro = el.querySelector<HTMLElement>(".contatore__nastro");
        const n = Number(el.dataset.contatore);
        if (!nastro) return;
        gsap.set(nastro, { y: 0, yPercent: 0 });
        ScrollTrigger.create({
          trigger: el,
          start: "top 85%",
          once: true,
          onEnter: () => gsap.to(nastro, { yPercent: (-100 * n) / (n + 1), duration: 0.8, ease: "power3.out" }),
        });
      });

      // Filetti che si disegnano da sinistra.
      gsap.utils.toArray<HTMLElement>("[data-filetto]").forEach((el) => {
        gsap.fromTo(
          el,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.9, ease: "power3.inOut", scrollTrigger: { trigger: el, start: "top 92%", once: true } },
        );
      });

      // Indice della home: puntini di guida che si stendono, poi i numeri di pagina.
      const puntini = gsap.utils.toArray<HTMLElement>(".indice__puntini");
      if (puntini.length) {
        const pagine = gsap.utils.toArray<HTMLElement>(".indice__pagina");
        gsap.set(pagine, { opacity: 0 });
        const via = () => {
          gsap.to(puntini, { scaleX: 1, duration: 0.7, ease: "power2.inOut", stagger: 0.06, delay: 0.25 });
          gsap.to(pagine, { opacity: 1, duration: 0.4, stagger: 0.06, delay: 0.75 });
        };
        const prima = staccaPronto;
        staccaPronto = quandoPronto(via) ?? prima;
      }
    });
    };
    // Le rivelazioni partono al primo momento libero: il contenuto si disegna prima.
    const ric = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 60));
    const annullaRic = window.cancelIdleCallback ?? window.clearTimeout;
    const attesa = ric(avvia, { timeout: 400 });
    const ricalcola = () => ScrollTrigger.refresh();
    window.addEventListener("load", ricalcola);
    document.fonts?.ready.then(ricalcola);
    return () => {
      window.removeEventListener("load", ricalcola);
      annullaRic(attesa);
      if (typeof staccaPronto === "function") staccaPronto();
      ctx?.revert();
    };
  }, [pathname]);

  return null;
}
