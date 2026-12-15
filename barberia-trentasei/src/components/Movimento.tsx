"use client";

import { useEffect } from "react";
import { caricaGsap, movimentoRidotto, quandoLibero, setLenis } from "@/lib/gsap";

/**
 * Regia della pagina (GSAP + ScrollTrigger + Lenis). Parte quando il browser è libero;
 * con "riduci movimento" non parte niente e la pagina resta ferma e completa.
 * Si anima solo transform e opacity.
 */
export function Movimento() {
  useEffect(() => {
    if (movimentoRidotto()) return;
    let pulisci = () => {};
    let vivo = true;
    quandoLibero(async () => {
      const [{ gsap, ScrollTrigger }, { default: Lenis }] = await Promise.all([caricaGsap(), import("lenis")]);
      if (!vivo) return;

      const lenis = new Lenis({ anchors: { offset: -64 }, lerp: 0.11 });
      setLenis(lenis);
      lenis.on("scroll", ScrollTrigger.update);
      const tic = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tic);
      gsap.ticker.lagSmoothing(0);
      if (document.documentElement.classList.contains("bloccato")) lenis.stop();

      const mm = gsap.matchMedia();
      const ctx = gsap.context(() => {
        // Titolo d'apertura: le righe scivolano di lato mentre scendi, la foto si allontana.
        gsap.utils.toArray<HTMLElement>(".apertura [data-deriva], .fascia [data-deriva]").forEach((r) => {
          gsap.to(r, {
            xPercent: Number(r.dataset.deriva),
            ease: "none",
            scrollTrigger: { trigger: r.closest("section, .fascia")!, start: r.closest(".fascia") ? "top bottom" : "top top", end: "bottom top", scrub: true },
          });
        });
        gsap.to("[data-foto-apertura] img", {
          scale: 1.18,
          yPercent: 8,
          ease: "none",
          scrollTrigger: { trigger: ".apertura", start: "top top", end: "bottom top", scrub: true },
        });

        // Nastro: si muove solo con lo scroll, le due file in direzioni opposte.
        gsap.utils.toArray<HTMLElement>("[data-nastro]").forEach((n) => {
          const verso = Number(n.dataset.nastro);
          gsap.fromTo(
            n,
            { xPercent: verso > 0 ? -33.3 : 0 },
            { xPercent: verso > 0 ? 0 : -33.3, ease: "none", scrollTrigger: { trigger: ".nastro", start: "top bottom", end: "bottom top", scrub: 0.6 } },
          );
        });

        // Titoli di sezione: lettere che salgono una dopo l'altra.
        gsap.utils.toArray<HTMLElement>("[data-lettere]").forEach((t) => {
          if (t.getBoundingClientRect().top < window.innerHeight) return;
          gsap.from(t.querySelectorAll(".ch"), {
            yPercent: 105,
            rotate: 6,
            duration: 0.85,
            ease: "power4.out",
            stagger: { each: 0.028 },
            scrollTrigger: { trigger: t, start: "top 90%", once: true },
          });
        });

        // Righe del listino: la lama passa da sinistra a destra.
        gsap.utils.toArray<HTMLElement>("[data-rasoio]").forEach((r) => {
          gsap.from(r, { scaleX: 0, transformOrigin: "0 50%", duration: 1.1, ease: "power3.inOut", scrollTrigger: { trigger: r, start: "top 92%", once: true } });
        });
        gsap.from(".voce", {
          yPercent: 40,
          opacity: 0,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.07,
          scrollTrigger: { trigger: ".listino-righe", start: "top 80%", once: true },
        });

        // Foto dei barbieri: il velo nero si ritira verso l'alto, la foto rientra in scala.
        gsap.utils.toArray<HTMLElement>("[data-maschera]").forEach((f) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: f, start: "top 85%", end: "top 25%", scrub: 0.4 } });
          tl.fromTo(f.querySelector(".velo"), { scaleY: 1 }, { scaleY: 0, transformOrigin: "50% 0%", ease: "none" }, 0);
          tl.fromTo(f.querySelector("img"), { scale: 1.3 }, { scale: 1, ease: "none" }, 0);
        });

        // Fascia della bottega: la foto scorre più lenta della pagina.
        gsap.utils.toArray<HTMLElement>("[data-parallasse]").forEach((p) => {
          gsap.fromTo(p, { yPercent: -12 }, { yPercent: 12, ease: "none", scrollTrigger: { trigger: p.parentElement!, start: "top bottom", end: "bottom top", scrub: true } });
        });

        mm.add("(min-width: 900px)", () => {
          // Il tempo: contatore dei minuti e foto che cambia, guidati dai passi a destra.
          const griglia = document.querySelector<HTMLElement>("[data-tempo]");
          const conta = document.querySelector<HTMLElement>("[data-contatore]");
          const foto = gsap.utils.toArray<HTMLElement>("[data-tempo-foto]");
          const passi = gsap.utils.toArray<HTMLElement>("[data-tempo-passo]");
          if (griglia && conta) {
            griglia.classList.add("vivo");
            passi[0]?.classList.add("su");
            let ultimo = -1;
            ScrollTrigger.create({
              trigger: griglia,
              start: "top 30%",
              end: "bottom 70%",
              onUpdate: (s) => {
                const m = Math.round(s.progress * 50);
                conta.textContent = String(m).padStart(2, "0");
                const att = m >= 45 ? 3 : m >= 30 ? 2 : m >= 5 ? 1 : 0;
                if (att === ultimo) return;
                ultimo = att;
                foto.forEach((f, i) => f.classList.toggle("su", i === att));
                passi.forEach((p, i) => p.classList.toggle("su", i === att));
              },
            });
          }

          // Lavori: la fila scorre di lato mentre la sezione resta ferma.
          const pin = document.querySelector<HTMLElement>("[data-orizzontale]");
          const fila = document.querySelector<HTMLElement>("[data-fila]");
          const finestra = document.querySelector<HTMLElement>("[data-finestra]");
          if (pin && fila && finestra) {
            finestra.classList.add("guidata");
            finestra.scrollLeft = 0;
            const quanto = () => Math.max(0, fila.scrollWidth - finestra.clientWidth);
            gsap.to(fila, {
              x: () => -quanto(),
              ease: "none",
              scrollTrigger: { trigger: pin, start: "top top", end: () => `+=${quanto()}`, pin: true, scrub: 0.5, invalidateOnRefresh: true, anticipatePin: 1 },
            });
          }
          return () => {
            griglia?.classList.remove("vivo");
            finestra?.classList.remove("guidata");
          };
        });
      });

      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      pulisci = () => {
        ctx.revert();
        mm.revert();
        gsap.ticker.remove(tic);
        lenis.destroy();
        setLenis(null);
      };
    });
    return () => {
      vivo = false;
      pulisci();
    };
  }, []);
  return null;
}
