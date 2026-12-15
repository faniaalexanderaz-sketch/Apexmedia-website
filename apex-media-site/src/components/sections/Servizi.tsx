"use client";

import { useRef, type ComponentType } from "react";
import { Container } from "@/components/ui/Container";
import {
  DisegnoAnalisi,
  DisegnoApp,
  DisegnoCampagne,
  DisegnoFunnel,
  DisegnoSiti,
  DisegnoSocial,
} from "@/components/ui/Disegni";
import { deferSetup, gsap, useGSAP, MEDIA, ScrollTrigger } from "@/lib/gsap";
import type { ServiceOption } from "@/data/contact";

type Poster = {
  id: string;
  righe: string[];
  sotto: string;
  /** Classi di sfondo e colori del testo: blocchi pieni, come le grafiche */
  fondo: string;
  titolo: string;
  colSotto: string;
  prezzo?: string;
  Disegno: ComponentType<{ className?: string }>;
  preselect: ServiceOption;
};

/** I sei servizi, uno per riquadro. Poche parole: il titolo dice cosa, la riga sotto dice perché. */
const POSTER: Poster[] = [
  {
    id: "campagne",
    righe: ["Campagne", "pubblicitarie"],
    sotto: "Meta · Google · TikTok",
    fondo: "bg-prato",
    titolo: "text-ink",
    colSotto: "text-ink",
    prezzo: "300€",
    Disegno: DisegnoCampagne,
    preselect: "Pubblicità",
  },
  {
    id: "siti",
    righe: ["Siti web", "E-commerce", "Landing page"],
    sotto: "Visite che diventano contatti",
    fondo: "bg-lime",
    titolo: "text-ink",
    colSotto: "text-elettrico",
    prezzo: "300€",
    Disegno: DisegnoSiti,
    preselect: "Sito web",
  },
  {
    id: "app",
    righe: ["App", "su misura"],
    sotto: "Clienti, prenotazioni, vendite",
    fondo: "bg-sole",
    titolo: "text-ink",
    colSotto: "text-elettrico",
    Disegno: DisegnoApp,
    preselect: "Sito web",
  },
  {
    id: "funnel",
    righe: ["Funnel di", "acquisizione"],
    sotto: "Da sconosciuti a clienti",
    fondo: "bg-arancio",
    titolo: "text-ink",
    colSotto: "text-ink",
    Disegno: DisegnoFunnel,
    preselect: "Pubblicità",
  },
  {
    id: "social",
    righe: ["Social", "e video"],
    sotto: "Contenuti che portano richieste",
    fondo: "bg-rosa",
    titolo: "text-crema",
    colSotto: "text-ink",
    Disegno: DisegnoSocial,
    preselect: "Social media",
  },
  {
    id: "analisi",
    righe: ["Analisi", "gratuita"],
    sotto: "Scopri cosa ti fa perdere clienti",
    fondo: "bg-elettrico",
    titolo: "text-crema",
    colSotto: "text-sole",
    Disegno: DisegnoAnalisi,
    preselect: "Non lo so ancora",
  },
];

/** Bollino arancione con l’angolo che si stacca, come nelle grafiche. */
function Bollino({ prezzo }: { prezzo: string }) {
  return (
    <span
      className="bollino absolute left-[6cqw] top-[6cqw] grid aspect-square w-[27cqw] min-w-[96px] max-w-[150px] -rotate-[9deg] place-content-center rounded-full border-[3px] border-ink bg-arancio text-center text-ink"
      data-bollino
    >
      <span className="font-display text-[clamp(11px,3.4cqw,17px)] leading-none">A partire da</span>
      <span className="font-display text-[clamp(30px,9.5cqw,56px)] leading-[0.95]">{prezzo}</span>
    </span>
  );
}

/** "Cosa facciamo": sei riquadri a tutta larghezza, ognuno una grafica. Tutto il riquadro porta al modulo. */
export function Servizi({ numero = "02" }: { numero?: string }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    (_, contextSafe) =>
      deferSetup(
        contextSafe,
        () => {
          const root = ref.current;
          if (!root) return;
          const mm = gsap.matchMedia();
          mm.add([MEDIA.desktop, MEDIA.mobile], () => {
            const cards = gsap.utils.toArray<HTMLElement>("[data-poster]", root);
            gsap.set(cards, { opacity: 0, y: 60 });
            ScrollTrigger.batch(cards, {
              start: "top 88%",
              once: true,
              onEnter: (els) => {
                gsap.to(els, { opacity: 1, y: 0, duration: 0.8, stagger: 0.12, ease: "power3.out" });
                els.forEach((el, i) => {
                  const svg = el.querySelector("[data-disegno]");
                  const bollino = el.querySelector("[data-bollino]");
                  if (svg)
                    gsap.fromTo(
                      svg,
                      { scale: 0.85, rotate: -4 },
                      { scale: 1, rotate: 0, duration: 0.9, delay: 0.1 + i * 0.12, ease: "back.out(1.6)" },
                    );
                  if (bollino)
                    gsap.fromTo(
                      bollino,
                      { scale: 0, rotate: -60 },
                      { scale: 1, rotate: -9, duration: 0.7, delay: 0.45 + i * 0.12, ease: "back.out(2)" },
                    );
                });
              },
            });
          });
        },
        90,
      ),
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      id="servizi"
      className="bg-crema text-ink"
      data-section="servizi"
      aria-labelledby="servizi-title"
    >
      <Container className="flex flex-col gap-4 pb-10 pt-20 lg:flex-row lg:items-end lg:justify-between lg:pb-14 lg:pt-28">
        <h2 id="servizi-title" className="font-display text-[17vw] leading-[0.9] lg:text-[clamp(5rem,9vw,9.5rem)]">
          <span className="mb-3 block font-mono text-[12px] normal-case tracking-[0.12em] text-ink/60">
            {numero} · Servizi
          </span>
          Cosa facciamo
        </h2>
        <p className="max-w-[30ch] text-[17px] leading-snug text-ink/75 lg:text-right lg:text-xl">
          Sei servizi, un solo obiettivo: più clienti per la tua attività.
        </p>
      </Container>

      <ul role="list" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
        {POSTER.map((p) => (
          <li key={p.id} data-poster>
            <a
              href="#contatti"
              data-preselect={p.preselect}
              data-track="click_cta"
              data-track-posizione={`servizi-${p.id}`}
              className={`poster group relative block aspect-[4/5] overflow-hidden ${p.fondo} [container-type:inline-size]`}
            >
              <span className="block" data-disegno>
                <p.Disegno className="absolute right-[4cqw] top-[5cqw] w-[66cqw] transition-transform duration-500 group-hover:-translate-y-2 group-hover:rotate-2" />
              </span>

              <span className="absolute inset-x-[7cqw] bottom-[7cqw] block">
                <span className={`block font-display text-[12.5cqw] leading-[0.9] ${p.titolo}`}>
                  {p.righe.map((r) => (
                    <span key={r} className="block">
                      {r}
                    </span>
                  ))}
                </span>
                <span className={`mt-[2.5cqw] block max-w-[62cqw] font-display text-[5.6cqw] leading-[1.05] ${p.colSotto}`}>
                  {p.sotto}
                  <span aria-hidden="true" className="ml-2 inline-block transition-transform group-hover:translate-x-1.5">
                    →
                  </span>
                </span>
              </span>

              {p.prezzo ? <Bollino prezzo={p.prezzo} /> : null}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
