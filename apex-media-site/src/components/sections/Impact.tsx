"use client";

import { useRef } from "react";
import { Container } from "@/components/ui/Container";
import { PanelBg } from "@/components/ui/PanelBg";
import { deferSetup, gsap, useGSAP, MEDIA, enterAt } from "@/lib/gsap";

/**
 * Ogni riga: a sinistra il numero "di vanità" che mostrano gli altri (viene barrato),
 * a destra quello che conta davvero per chi ha un’attività (entra al suo posto).
 */
const SCAMBI = [
  { prima: "Like", dopo: "Telefonate" },
  { prima: "Follower", dopo: "Richieste dal sito" },
  { prima: "Visualizzazioni", dopo: "Appuntamenti" },
  { prima: "“Siamo online”", dopo: "Costo per cliente" },
];

/** "Non vendiamo visibilità. Vendiamo clienti.": i numeri finti vengono barrati, quelli veri prendono il loro posto. */
export function Impact() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    (_, contextSafe) =>
      deferSetup(
        contextSafe,
        () => {
          const root = ref.current;
          if (!root) return;
          const q = gsap.utils.selector(root);
          const mm = gsap.matchMedia();

          mm.add([MEDIA.desktop, MEDIA.mobile], () => {
            // Titolo: "visibilità" viene barrata, poi "Vendiamo clienti." sale dalla sua maschera
            const title = q("[data-impact-title]")[0] as HTMLElement;
            gsap
              .timeline({ scrollTrigger: enterAt(title, "top 80%") })
              .fromTo(
                q("[data-impact-head]"),
                { yPercent: 110 },
                { yPercent: 0, duration: 0.8, ease: "power4.out" },
              )
              .fromTo(
                q("[data-impact-strike]"),
                { scaleX: 0 },
                { scaleX: 1, duration: 0.45, ease: "power2.inOut" },
                "+=0.15",
              )
              .fromTo(
                q("[data-impact-dim]"),
                { opacity: 1 },
                { opacity: 0.4, duration: 0.3 },
                "<0.2",
              )
              .fromTo(
                q("[data-impact-claim]"),
                { yPercent: 110 },
                { yPercent: 0, duration: 0.8, ease: "power4.out" },
                "-=0.05",
              );

            // Righe: la parola vecchia si barra e si spegne, la nuova entra da sotto
            q("[data-impact-row]").forEach((row) => {
              const r = gsap.utils.selector(row);
              gsap
                .timeline({ scrollTrigger: enterAt(row, "top 82%") })
                .fromTo(
                  r("[data-row-old]"),
                  { opacity: 0, y: 10 },
                  { opacity: 1, y: 0, duration: 0.4 },
                )
                .fromTo(
                  r("[data-row-strike]"),
                  { scaleX: 0 },
                  { scaleX: 1, duration: 0.4, ease: "power2.inOut" },
                  "+=0.1",
                )
                .to(r("[data-row-old]"), { opacity: 0.38, duration: 0.3 }, "<0.15")
                .fromTo(
                  r("[data-row-arrow]"),
                  { opacity: 0, x: -12 },
                  { opacity: 1, x: 0, duration: 0.35 },
                  "<",
                )
                .fromTo(
                  r("[data-row-new]"),
                  { yPercent: 110 },
                  { yPercent: 0, duration: 0.7, ease: "power4.out" },
                  "<0.1",
                );
            });

            const end = q("[data-impact-end]");
            gsap.fromTo(
              end,
              { opacity: 0, y: 20 },
              { opacity: 1, y: 0, duration: 0.7, scrollTrigger: enterAt(end[0], "top 88%") },
            );
          });
        },
        90,
      ),
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      id="approccio"
      className="relative isolate text-paper"
      data-section="approccio"
      aria-labelledby="impact-title"
    >
      <PanelBg />
      <Container className="py-20 lg:py-32">
        <p className="label-mono text-paper/60">Il nostro approccio</p>

        <h2
          id="impact-title"
          className="impact-title mt-6"
          data-impact-title
        >
          <span className="impact-mask">
            <span className="block" data-impact-head>
              Non vendiamo{" "}
              <span className="relative inline-block">
                <span data-impact-dim>visibilità</span>
                <span className="impact-strike" aria-hidden="true" data-impact-strike />
              </span>
              .
            </span>
          </span>
          <span className="impact-mask">
            <span className="block text-giallo" data-impact-claim>
              Vendiamo clienti.
            </span>
          </span>
        </h2>

        <div className="impact-ledger mt-14 lg:mt-20">
          <div className="impact-row impact-row--head label-mono" aria-hidden="true">
            <span className="text-paper/45">Gli altri ti mostrano</span>
            <span />
            <span className="text-giallo">Noi ti mostriamo</span>
          </div>

          <ul role="list">
            {SCAMBI.map((s) => (
              <li key={s.dopo} className="impact-row" data-impact-row>
                <span className="impact-old" data-row-old>
                  <span className="sr-only">Invece di </span>
                  <span className="relative inline-block">
                    {s.prima}
                    <span className="impact-strike impact-strike--thin" aria-hidden="true" data-row-strike />
                  </span>
                </span>
                <span className="impact-arrow" aria-hidden="true" data-row-arrow>
                  →
                </span>
                <span className="impact-mask">
                  <span className="impact-new" data-row-new>
                    <span className="sr-only">: </span>
                    {s.dopo}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div
          className="mt-12 flex flex-col gap-6 lg:mt-16 lg:flex-row lg:items-end lg:justify-between"
          data-impact-end
        >
          <p className="max-w-[34ch] text-[17px] leading-relaxed text-paper/70 lg:text-xl">
            Ogni mese ti diciamo quanti clienti sono arrivati e quanto ti è costato ognuno.
            Se un numero non porta clienti, non lo contiamo.
          </p>
          <a
            href="#contatti"
            className="group inline-flex min-h-12 items-center gap-3 self-start text-lg font-semibold text-giallo underline decoration-giallo/40 underline-offset-[6px] transition-colors hover:decoration-giallo lg:self-auto"
            data-track="click_cta"
            data-track-posizione="approccio"
          >
            Scopri dove perdi clienti oggi
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
              →
            </span>
          </a>
        </div>
      </Container>
    </section>
  );
}
