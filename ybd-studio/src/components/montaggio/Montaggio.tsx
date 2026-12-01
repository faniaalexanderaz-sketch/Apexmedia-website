"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, useGSAP);
ScrollTrigger.config({ ignoreMobileResize: true });

/** Durata "finta" della home in timecode: tutta la pagina è una sequenza di 1:30. */
const DURATA = 90;
const FPS = 25;

export function timecode(secondi: number) {
  const f = Math.floor((secondi % 1) * FPS);
  const s = Math.floor(secondi) % 60;
  const m = Math.floor(secondi / 60) % 60;
  const h = Math.floor(secondi / 3600);
  const d = (n: number) => String(n).padStart(2, "0");
  return `${d(h)}:${d(m)}:${d(s)}:${d(f)}`;
}

type Capitolo = { id: string; nome: string; inizio: number };

/**
 * La home come una sequenza in montaggio:
 * - lo scroll muove il cursore della barra del tempo in basso (con il timecode)
 * - gli elementi con data-taglio entrano tagliati dal cursore, come una clip
 * - Lenis per lo scroll morbido con la rotella, sullo stesso ticker di GSAP
 */
export default function Montaggio({ children }: { children: React.ReactNode }) {
  const radice = useRef<HTMLDivElement>(null);
  const cursore = useRef<HTMLDivElement>(null);
  const tc = useRef<HTMLSpanElement>(null);
  const tcTel = useRef<HTMLSpanElement>(null);
  const barraTel = useRef<HTMLDivElement>(null);
  const [capitoli, setCapitoli] = useState<Capitolo[]>([]);

  useGSAP(
    () => {
      const ridotto = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const tocco = matchMedia("(pointer: coarse)").matches;

      // scroll morbido solo con rotella/trackpad; al tocco resta quello nativo
      let lenis: Lenis | null = null;
      const passo = (t: number) => lenis?.raf(t * 1000);
      if (!ridotto && !tocco) {
        lenis = new Lenis({ autoRaf: false, lerp: 0.12 });
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(passo);
        gsap.ticker.lagSmoothing(0);
      }

      // capitoli: le sezioni con data-capitolo diventano marcatori sulla barra
      const sezioni = gsap.utils.toArray<HTMLElement>("[data-capitolo]");
      const calcola = () => {
        const tot = document.documentElement.scrollHeight - innerHeight;
        setCapitoli(
          sezioni.map((s) => ({
            id: s.id,
            nome: s.dataset.capitolo!,
            inizio: Math.min(1, Math.max(0, s.offsetTop / Math.max(1, tot))),
          })),
        );
      };
      calcola();
      ScrollTrigger.addEventListener("refresh", calcola);

      // cursore e timecode seguono lo scroll di tutta la pagina
      const xCursore = gsap.quickSetter(cursore.current, "left", "%");
      const scaleTel = gsap.quickSetter(barraTel.current, "scaleX");
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (st) => {
          xCursore(st.progress * 100);
          scaleTel(st.progress);
          const testo = timecode(st.progress * DURATA);
          if (tc.current) tc.current.textContent = testo;
          if (tcTel.current) tcTel.current.textContent = testo;
        },
      });

      if (ridotto) return () => ScrollTrigger.removeEventListener("refresh", calcola);

      // il "taglio": il cursore lime attraversa l'elemento e lo scopre
      gsap.utils.toArray<HTMLElement>("[data-taglio]").forEach((el) => {
        const barra = document.createElement("span");
        barra.className = "testina";
        barra.style.left = "0";
        barra.setAttribute("aria-hidden", "true");
        const wrap = document.createElement("span");
        wrap.style.cssText = "position:absolute;inset:0;pointer-events:none;overflow:visible";
        wrap.appendChild(barra);
        if (getComputedStyle(el).position === "static") el.style.position = "relative";
        el.appendChild(wrap);
        const subito = el.dataset.taglio === "subito";
        const tl = gsap.timeline({
          paused: !subito,
          delay: subito ? 0.15 + Number(el.dataset.ritardo ?? 0) : 0,
          defaults: { ease: "power3.inOut" },
          onComplete: () => wrap.remove(),
        });
        tl.fromTo(el, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.7 }, 0)
          .fromTo(barra, { left: "0%", opacity: 1 }, { left: "100%", duration: 0.7 }, 0)
          .to(barra, { opacity: 0, duration: 0.15 }, 0.7);
        if (!subito) {
          ScrollTrigger.create({ trigger: el, start: "top 86%", once: true, onEnter: () => tl.play() });
        }
      });

      return () => {
        ScrollTrigger.removeEventListener("refresh", calcola);
        gsap.ticker.remove(passo);
        lenis?.destroy();
      };
    },
    { scope: radice },
  );

  const vai = (id: string) => {
    const el = document.getElementById(id);
    if (el) gsap.to(window, { scrollTo: { y: el, offsetY: 60 }, duration: 1, ease: "power3.inOut" });
  };

  return (
    <div ref={radice} className="pb-[84px] lg:pb-[52px]">
      {children}

      {/* barra del tempo fissa (computer) */}
      <div className="fixed inset-x-0 bottom-0 z-40 hidden h-[52px] border-t border-panna/12 bg-ink/95 backdrop-blur lg:block">
        <div className="mx-auto flex h-full max-w-[1600px] items-center gap-5 px-5">
          <span className="etichetta shrink-0 text-fumo">YBD_HOME.seq</span>
          <span ref={tc} className="mono w-[104px] shrink-0 text-[14px] tabular-nums text-lime">
            00:00:00:00
          </span>
          <div className="relative h-full flex-1">
            <div className="righello absolute inset-x-0 top-[7px] opacity-60" />
            {capitoli.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => vai(c.id)}
                className="group absolute top-[8px] -translate-x-1/2 p-1"
                style={{ left: `${c.inizio * 100}%` }}
                aria-label={`Vai a: ${c.nome}`}
              >
                <span className="block h-3 w-3 rotate-45 bg-corallo transition-transform duration-150 group-hover:scale-125" />
                <span className="etichetta pointer-events-none absolute left-1/2 top-[22px] -translate-x-1/2 whitespace-nowrap text-panna/70 opacity-0 transition-opacity group-hover:opacity-100">
                  {c.nome}
                </span>
              </button>
            ))}
            <div ref={cursore} className="testina !top-[2px] !bottom-[6px]" style={{ left: "0%" }} />
          </div>
          <Link href="/prova" className="btn btn-lime !min-h-9 shrink-0 !px-4 !text-[14px]">
            Prova a 49 €
          </Link>
        </div>
      </div>

      {/* telefono: pulsante sempre in basso, con il timecode sopra */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-panna/12 bg-ink/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-2 backdrop-blur lg:hidden">
        <div className="mb-2 flex items-center gap-3">
          <span ref={tcTel} className="mono text-[12px] tabular-nums text-lime">
            00:00:00:00
          </span>
          <div className="relative h-[3px] flex-1 overflow-hidden bg-panna/12">
            <div ref={barraTel} className="absolute inset-0 origin-left scale-x-0 bg-lime" />
          </div>
        </div>
        <Link href="/prova" className="btn btn-lime w-full !min-h-12">
          Prova il primo video a 49 € <span className="freccia" aria-hidden>→</span>
        </Link>
      </div>
    </div>
  );
}
