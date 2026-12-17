"use client";

import { useRef } from "react";
import { Container } from "@/components/ui/Container";
import { deferSetup, gsap, useGSAP, MEDIA, enterAt } from "@/lib/gsap";

/** I tre riquadri crema, uguali alla grafica "Portiamo clienti, non like". */
const PROVE = [
  { grande: "4 anni", piccolo: "di esperienza" },
  { grande: "Gratis", piccolo: "videochiamata iniziale", href: "#videochiamata" },
  { grande: "Google & Meta", piccolo: "partner certificati" },
];

/** Strisce verticali a destra (in basso su telefono): i colori delle grafiche. */
const STRISCE = ["bg-arancio", "bg-lime", "bg-rosa", "bg-sole"];

/** Poster blu: "Portiamo clienti, non like." con la linea che sale mentre scorri. */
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
            gsap.fromTo(
              q("[data-riga] > span"),
              { yPercent: 105 },
              {
                yPercent: 0,
                duration: 0.9,
                stagger: 0.12,
                ease: "power4.out",
                scrollTrigger: enterAt(root, "top 70%"),
              },
            );
            gsap.fromTo(
              q("[data-prova]"),
              { scale: 0.6, rotate: -6, opacity: 0 },
              {
                scale: 1,
                rotate: 0,
                opacity: 1,
                duration: 0.6,
                stagger: 0.12,
                ease: "back.out(1.8)",
                scrollTrigger: enterAt(q("[data-prove]")[0], "top 85%"),
              },
            );
            gsap.fromTo(
              q("[data-striscia]"),
              { scaleY: 0 },
              {
                scaleY: 1,
                duration: 0.8,
                stagger: 0.08,
                ease: "power3.out",
                scrollTrigger: enterAt(root, "top 75%"),
              },
            );

            // La linea del grafico si disegna seguendo lo scroll, la punta compare alla fine
            const linea = root.querySelector<SVGPathElement>("[data-linea]");
            if (linea) {
              const len = linea.getTotalLength();
              gsap
                .timeline({
                  scrollTrigger: {
                    trigger: root,
                    start: "top 75%",
                    end: "bottom 75%",
                    scrub: 0.6,
                  },
                })
                .fromTo(
                  linea,
                  { strokeDasharray: len, strokeDashoffset: len },
                  { strokeDashoffset: 0, ease: "none", duration: 1 },
                )
                .fromTo(q("[data-punta]"), { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.92);
            }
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
      className="relative isolate overflow-hidden bg-elettrico text-crema"
      data-section="approccio"
      aria-labelledby="impact-title"
    >
      {/* Linea a gradini con la freccia: sale da sinistra in basso verso destra in alto */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          data-linea
          d="M 60 1010 L 330 690 L 560 690 L 905 300"
          stroke="currentColor"
          strokeWidth="4"
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="miter"
        />
        <path
          data-punta
          d="M 838 318 L 905 300 L 892 368"
          stroke="currentColor"
          strokeWidth="4"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Strisce: in verticale a destra da 1024px, in basso su telefono */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 flex h-5 flex-col lg:inset-y-0 lg:left-auto lg:right-0 lg:h-auto lg:w-[22vw] lg:max-w-[440px] lg:flex-row"
      >
        {STRISCE.map((c) => (
          <span
            key={c}
            data-striscia
            className={`${c} block flex-1 origin-bottom`}
          />
        ))}
      </div>

      <Container className="pb-24 pt-20 lg:min-h-[100svh] lg:pb-28 lg:pt-28">
        <h2
          id="impact-title"
          className="font-display text-[19vw] leading-[0.92] lg:max-w-[70vw] lg:text-[clamp(5rem,9.2vw,10rem)]"
        >
          <span className="block overflow-hidden pb-[0.04em]" data-riga>
            <span className="block">Portiamo clienti,</span>
          </span>
          <span className="block overflow-hidden pb-[0.04em]" data-riga>
            <span className="block">non like.</span>
          </span>
        </h2>

        <p className="mt-5 font-display text-[clamp(1rem,0.7rem+1.4vw,2rem)] leading-none">
          Apex Media · Performance agency · Alessandria
        </p>

        <ul
          role="list"
          className="mt-14 grid grid-cols-3 gap-2.5 sm:gap-4 lg:mt-20 lg:w-[min(62vw,860px)] lg:ml-auto lg:mr-[calc(min(22vw,440px)-4vw)]"
          data-prove
        >
          {PROVE.map((p) => {
            const dentro = (
              <>
                <span className="font-display text-[clamp(1.6rem,0.8rem+4vw,4.5rem)] leading-[0.9]">
                  {p.grande}
                </span>
                <span className="mt-3 text-[10px] font-semibold uppercase leading-tight tracking-wide sm:text-[12px] lg:text-[14px]">
                  {p.piccolo}
                </span>
              </>
            );
            const classi =
              "flex h-full min-h-[132px] flex-col items-center justify-center bg-crema px-2 py-5 text-center text-ink sm:min-h-[170px] lg:min-h-[230px]";
            return (
              <li key={p.grande} data-prova>
                {p.href ? (
                  <a
                    href={p.href}
                    className={`${classi} transition-transform hover:-rotate-2`}
                    data-track="click_cta"
                    data-track-posizione="approccio"
                    data-preselect="Non lo so ancora"
                  >
                    {dentro}
                  </a>
                ) : (
                  <div className={classi}>{dentro}</div>
                )}
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
