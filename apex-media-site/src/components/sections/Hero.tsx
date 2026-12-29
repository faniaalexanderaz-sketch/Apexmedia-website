"use client";

import { useRef } from "react";
import { Container } from "@/components/ui/Container";
import { GridLines } from "@/components/ui/GridLines";
import { Button } from "@/components/ui/Button";
import { Magnetic } from "@/components/ui/Magnetic";
import { site } from "@/data/site";
import { HeroVisual } from "@/components/HeroVisual";
import { gsap, useGSAP, MEDIA, EASE } from "@/lib/gsap";

/**
 * L’ingresso dell’hero è tutto in CSS (globals.css, "Hero: ingresso"): titolo e pulsante si vedono
 * al primo disegno della pagina, senza aspettare il JavaScript. Qui resta solo l’uscita:
 * scorrendo, il titolo sale appena più lento della pagina.
 */
function setup(root: HTMLElement) {
  const mm = gsap.matchMedia();
  mm.add([MEDIA.desktop, MEDIA.mobile], () => {
    // (Non tutto il blocco: con il telefono dentro finirebbe sopra la riga in fondo.)
    gsap.to("[data-hero-title]", {
      yPercent: 4,
      ease: EASE.scrub,
      scrollTrigger: {
        trigger: root,
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
  });
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe) return;
      // Dopo il primo paint successivo all’idratazione (rAF = prima del paint, il timeout = dopo)
      let timer: number | undefined;
      const raf = requestAnimationFrame(() => {
        timer = window.setTimeout(
          contextSafe(() => setup(root)),
          0,
        );
      });
      return () => {
        cancelAnimationFrame(raf);
        if (timer !== undefined) window.clearTimeout(timer);
      };
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="top" className="relative overflow-hidden" data-hero>
      <GridLines />
      <div className="grain" aria-hidden="true" />
      <Container className="relative flex min-h-[calc(100svh-var(--nav-h)-4px)] flex-col pb-6 pt-8 lg:pb-8 lg:pt-10">
        <div className="flex items-center justify-between gap-6">
          <p className="label-mono text-ink/60" data-hero-label>
            Agenzia di marketing — Alessandria
          </p>
          <p className="label-mono hidden text-ink/60 md:block" data-hero-label>
            Siti web · Campagne · Social · Video
          </p>
        </div>

        <div
          className="my-auto grid grid-cols-1 items-center gap-6 py-8 lg:grid-cols-12 lg:gap-8 lg:py-10"
          data-hero-body
        >
          <div className="lg:col-span-7">
            <h1
              className="h-display text-[clamp(2.6rem,0.4rem+7.4vw,8rem)] leading-[0.94] text-ink"
              data-hero-title
            >
              Il marketing che fa{" "}
              <span className="hl">squillare il telefono.</span>
            </h1>

            <div className="mt-8 grid grid-cols-1 gap-8 lg:mt-10">
              <p
                className="text-body max-w-[34rem] text-[17px] text-ink/80 md:text-xl"
                data-hero-sub
              >
                Social, video, pubblicità e siti web per attività locali. Un
                solo team, dal primo contenuto al cliente che ti chiama.
              </p>
              <div
                className="flex flex-wrap items-center gap-x-8 gap-y-4"
                data-hero-cta
              >
                <Magnetic>
                  <Button
                    href="#videochiamata"
                    className="min-h-14 px-8 text-[17px]"
                    data-track="click_cta"
                    data-track-posizione="hero"
                  >
                    Prenota la videochiamata gratuita
                  </Button>
                </Magnetic>
                <Button
                  href="#showcase"
                  variant="link"
                  data-track="click_portfolio"
                  data-track-cliente="hero"
                >
                  Guarda i lavori
                </Button>
              </div>
            </div>
          </div>

          {/* Grafico che cresce e tre telefonini con i nostri siti: solo CSS, leggero */}
          <figure className="relative lg:col-span-5" data-hero-phone>
            <div className="h-[420px] sm:h-[480px] lg:h-[min(68svh,600px)]">
              <HeroVisual />
            </div>
            <figcaption
              className="mx-auto mt-4 max-w-[36ch] text-center text-[13px] leading-snug text-ink/50"
              data-hero-note
            >
              Nei telefoni, alcuni siti fatti da noi. Il grafico è un esempio.
            </figcaption>
          </figure>
        </div>

        <div
          className="flex items-end justify-between gap-6 border-t border-ink/10 pt-5"
          data-hero-foot
        >
          <p className="label-mono flex items-center gap-2 text-ink/60">
            <span className="size-2 rounded-full bg-verde" aria-hidden="true" />
            {site.responseTime}
          </p>
          <a
            href="#clienti"
            className="label-mono group flex items-center gap-3 text-ink/60 hover:text-ink"
            aria-label="Scorri alla sezione successiva"
          >
            Scorri
            <span className="scroll-hint" aria-hidden="true" />
          </a>
        </div>
      </Container>
    </section>
  );
}
