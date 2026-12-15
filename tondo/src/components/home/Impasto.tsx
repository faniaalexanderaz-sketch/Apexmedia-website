"use client";

import { useEffect, useRef } from "react";

const FASI = [
  {
    ora: "Ora 0",
    titolo: "Farina, acqua, sale. E quasi niente lievito.",
    testo: "Tipo 1 macinata a pietra, acqua fredda, lievito allo 0,1%. Impastiamo piano, senza scaldare la massa.",
  },
  {
    ora: "Ore 1–66",
    titolo: "Riposo al freddo, a 4 °C.",
    testo: "Il lievito lavora lento e scioglie gli zuccheri. Il risultato si sente dopo: pizza leggera, niente sete di notte.",
  },
  {
    ora: "Ore 66–72",
    titolo: "Panetti, poi 90 secondi di forno.",
    testo: "Panetti da 260 grammi, sei ore a temperatura ambiente. Si stende a mano e va in forno a 430 °C.",
  },
];

function Disegno({ fase }: { fase: number }) {
  if (fase === 0)
    return (
      <svg viewBox="0 0 300 220" className="w-full" aria-hidden="true">
        <ellipse cx="150" cy="190" rx="130" ry="18" fill="#1F2E94" />
        <path d="M30 185 C60 90 110 60 150 60 C190 60 240 90 270 185Z" fill="#FFF6E9" />
        <ellipse cx="150" cy="92" rx="44" ry="14" fill="#F7B7A3" />
        <ellipse cx="150" cy="92" rx="30" ry="8" fill="#A9C7F5" />
        <circle cx="90" cy="150" r="3" fill="#E8CFA8" />
        <circle cx="200" cy="135" r="3" fill="#E8CFA8" />
        <circle cx="120" cy="120" r="2.5" fill="#E8CFA8" />
        <circle cx="230" cy="165" r="2.5" fill="#E8CFA8" />
      </svg>
    );
  if (fase === 1)
    return (
      <svg viewBox="0 0 300 220" className="w-full" aria-hidden="true">
        <rect x="40" y="70" width="220" height="130" rx="26" fill="#A8C66C" />
        <path d="M58 120 C70 40 230 40 242 120 Z" fill="#FFF6E9" />
        <rect x="40" y="110" width="220" height="90" rx="22" fill="#A8C66C" />
        <circle cx="110" cy="85" r="7" fill="#F6E7CF" />
        <circle cx="160" cy="72" r="5" fill="#F6E7CF" />
        <circle cx="195" cy="92" r="8" fill="#F6E7CF" />
        <text x="150" y="165" textAnchor="middle" fontFamily="var(--f-unbounded)" fontWeight="800" fontSize="30" fill="#1A1A1A">
          4 °C
        </text>
      </svg>
    );
  return (
    <svg viewBox="0 0 300 220" className="w-full" aria-hidden="true">
      <rect x="20" y="150" width="260" height="40" rx="12" fill="#E5482F" />
      {[70, 150, 230].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="150" rx="40" ry="10" fill="#B8321C" />
          <path d={`M${x - 40} 150 C${x - 40} 98 ${x + 40} 98 ${x + 40} 150Z`} fill="#FFF6E9" />
          <ellipse cx={x - 12} cy="122" rx="10" ry="5" fill="#FFFFFF" opacity="0.7" />
        </g>
      ))}
    </svg>
  );
}

/** "L'impasto": sezione pinnata, 72 ore in tre fasi. Senza movimento: tre blocchi uno sotto l'altro. */
export function Impasto() {
  const radice = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = radice.current;
    if (!el) return;
    let annulla: (() => void) | undefined;
    let vivo = true;
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (!vivo) return;
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();
      mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
        el.classList.add("impasto-animato");
        const ore = el.querySelector<HTMLElement>("[data-ore]");
        const lancetta = el.querySelector("[data-lancetta]");
        const fasi = gsap.utils.toArray<HTMLElement>("[data-fase]", el);
        const disegni = gsap.utils.toArray<HTMLElement>("[data-disegno]", el);
        gsap.set([...fasi.slice(1), ...disegni.slice(1)], { autoAlpha: 0, y: 40 });
        const stato = { h: 0 };
        if (ore) ore.textContent = "0";
        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: { trigger: el.querySelector("[data-palco]"), start: "top top", end: "+=1800", pin: true, scrub: 0.6 },
        });
        tl.to(stato, { h: 72, duration: 3, ease: "none", onUpdate: () => ore && (ore.textContent = String(Math.round(stato.h))) }, 0)
          .to(lancetta, { rotate: 360 * 3, duration: 3, ease: "none" }, 0)
          .to([fasi[0], disegni[0]], { autoAlpha: 0, y: -40, duration: 0.35 }, 0.8)
          .to([fasi[1], disegni[1]], { autoAlpha: 1, y: 0, duration: 0.35 }, 1)
          .to([fasi[1], disegni[1]], { autoAlpha: 0, y: -40, duration: 0.35 }, 1.9)
          .to([fasi[2], disegni[2]], { autoAlpha: 1, y: 0, duration: 0.35 }, 2.1);
        return () => {
          el.classList.remove("impasto-animato");
          if (ore) ore.textContent = "72";
        };
      });
      annulla = () => mm.revert();
    })();
    return () => {
      vivo = false;
      annulla?.();
    };
  }, []);

  return (
    <section ref={radice} data-tinta="blu" id="impasto" className="su-scuro relative bg-[var(--color-oltremare)] text-[var(--color-crema)]" aria-labelledby="impasto-titolo">
      <div data-palco className="contenitore grid items-center gap-10 py-20 md:py-28 lg:min-h-[100dvh] lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="occhiello text-[#DCE0FA]">L&apos;impasto</p>
          <h2 id="impasto-titolo" className="titolo titolo-l mt-2">
            Tre giorni prima che tu abbia fame.
          </h2>
          <div className="mt-8 flex items-center gap-6">
            <div className="relative grid h-[150px] w-[150px] flex-none [--ro:75px] md:[--ro:95px] place-items-center rounded-full bg-[var(--color-crema)] text-[var(--color-nero)] md:h-[190px] md:w-[190px]">
              {Array.from({ length: 12 }, (_, i) => (
                <span key={i} className="absolute top-2 left-1/2 h-3 w-1 -translate-x-1/2 rounded-full bg-[var(--color-nero)]" style={{ transformOrigin: "50% calc(var(--ro) - 8px)", rotate: `${i * 30}deg` }} aria-hidden="true" />
              ))}
              <span data-lancetta className="absolute top-1/2 left-1/2 h-[42%] w-1.5 -translate-x-1/2 -translate-y-full origin-bottom rounded-full bg-[var(--color-pomodoro)]" aria-hidden="true" />
              <span className="relative z-10 rounded-full bg-[var(--color-crema)] px-2 text-center">
                <span data-ore className="titolo block text-[2.6rem] md:text-[3.2rem]">
                  72
                </span>
                <span className="occhiello block">ore</span>
              </span>
            </div>
            <p className="max-w-[24ch] text-[1.05rem]">Per questo la pizza che ordini stasera l&apos;abbiamo impastata venerdì.</p>
          </div>
        </div>

        <ol className="impasto-fasi grid gap-12">
          {FASI.map((f, i) => (
            <li key={f.ora} className="impasto-fase grid items-center gap-6 md:grid-cols-[1fr_1fr]">
              <div data-disegno className="mx-auto w-full max-w-[320px]">
                <Disegno fase={i} />
              </div>
              <div data-fase>
                <p className="adesivo h-[84px] w-[84px] bg-[var(--color-pesca)] p-2 text-[0.78rem] text-[var(--color-nero)]" style={{ ["--r" as string]: i % 2 ? "6deg" : "-6deg" }}>
                  {f.ora}
                </p>
                <h3 className="titolo titolo-m mt-4">{f.titolo}</h3>
                <p className="mt-2 max-w-[38ch] text-[1.05rem] text-[#E8EBFC]">{f.testo}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
