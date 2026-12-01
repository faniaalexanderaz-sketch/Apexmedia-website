"use client";

import { useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { PORTFOLIO, SETTORI, type Lavoro } from "@/lib/portfolio";
import { STILI } from "@/lib/offerta";
import { timecode } from "./Montaggio";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const PX_SECONDO = 7; // larghezza di un secondo sulla traccia
const SPAZIO = 10;

const COLORE_SETTORE: Record<string, string> = {
  ristoranti: "#FF5A4E",
  beauty: "#B9A8FF",
  negozi: "#D4FF3A",
  tech: "#F6F1E7",
};

/** Forma d'onda finta ma stabile (stessi valori a ogni caricamento). */
function onda(seme: number, n: number) {
  let x = seme * 9301 + 49297;
  return Array.from({ length: n }, () => {
    x = (x * 9301 + 49297) % 233280;
    return 0.25 + (x / 233280) * 0.75;
  });
}

// posizione di ogni clip sulla traccia (in px e in secondi): dati fissi
const CLIP = PORTFOLIO.reduce<{ l: Lavoro; i: number; x: number; w: number; t: number }[]>((acc, l, i) => {
  const prec = acc[i - 1];
  const x = prec ? prec.x + prec.w + SPAZIO : 0;
  const t = prec ? prec.t + prec.l.durata : 0;
  acc.push({ l, i, x, w: l.durata * PX_SECONDO, t });
  return acc;
}, []);

export default function Timeline({ onApri }: { onApri: (l: Lavoro) => void }) {
  const radice = useRef<HTMLDivElement>(null);
  const traccia = useRef<HTMLDivElement>(null);
  const finestra = useRef<HTMLDivElement>(null);
  const tc = useRef<HTMLSpanElement>(null);
  const [attivo, setAttivo] = useState(0);
  const attivoRif = useRef(0);

  const clip = CLIP;
  const larghezza = clip[clip.length - 1].x + clip[clip.length - 1].w;
  const durataTot = clip.reduce((a, c) => a + c.l.durata, 0);

  // quale clip è sotto il cursore, dato lo spostamento della traccia
  const aggiorna = (posizione: number) => {
    const c = clip.findIndex((k) => posizione >= k.x - SPAZIO / 2 && posizione < k.x + k.w + SPAZIO / 2);
    const idx = c === -1 ? (posizione < 0 ? 0 : clip.length - 1) : c;
    const k = clip[idx];
    const secondi = k.t + Math.max(0, Math.min(k.w, posizione - k.x)) / PX_SECONDO;
    if (tc.current) tc.current.textContent = timecode(secondi);
    if (idx !== attivoRif.current) {
      attivoRif.current = idx;
      setAttivo(idx);
    }
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // computer: la sezione si ferma e la sequenza scorre sotto il cursore
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const f = finestra.current!;
        const meta = () => f.clientWidth / 2;
        gsap.fromTo(
          traccia.current,
          { x: () => meta() },
          {
            x: () => meta() - larghezza,
            ease: "none",
            scrollTrigger: {
              trigger: radice.current,
              start: "top top+=64",
              end: () => `+=${larghezza * 1.1}`,
              pin: true,
              scrub: 0.4,
              invalidateOnRefresh: true,
              onUpdate: (st) => aggiorna(st.progress * larghezza),
            },
          },
        );
      });
      // telefono o movimento ridotto: si scorre la traccia col dito, il cursore resta al centro
      mm.add("(max-width: 1023px), (prefers-reduced-motion: reduce)", () => {
        const f = finestra.current!;
        gsap.set(traccia.current, { x: 0 });
        const su = () => aggiorna(f.scrollLeft);
        f.addEventListener("scroll", su, { passive: true });
        su();
        return () => f.removeEventListener("scroll", su);
      });
    },
    { scope: radice, dependencies: [] },
  );

  const k = clip[attivo];
  const stile = STILI.find((s) => s.slug === k.l.stile);
  const settore = SETTORI.find((s) => s.id === k.l.settore);

  // gruppi della traccia V2: un'etichetta per ogni settore consecutivo
  const gruppi = useMemo(() => {
    const g: { settore: string; x: number; w: number }[] = [];
    clip.forEach((c) => {
      const ult = g[g.length - 1];
      if (ult && ult.settore === c.l.settore) ult.w = c.x + c.w - ult.x;
      else g.push({ settore: c.l.settore, x: c.x, w: c.w });
    });
    return g;
  }, [clip]);

  return (
    <div ref={radice} className="pannello">
      <div className="pannello-testa">
        <span className="pallini" aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <span className="etichetta text-panna/80">Timeline</span>
        <span className="etichetta text-fumo">Sequenza 01 · {PORTFOLIO.length} clip · {timecode(durataTot)}</span>
        <span className="etichetta ml-auto hidden text-fumo md:inline">Scorri per far avanzare il cursore</span>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[250px_minmax(0,1fr)]">
        {/* monitor sorgente: la clip sotto il cursore */}
        <div className="flex flex-col gap-3 border-b border-panna/10 p-4 lg:border-b-0 lg:border-r">
          <div className="flex gap-4 lg:flex-col">
            <button
              type="button"
              onClick={() => onApri(k.l)}
              className="group relative aspect-[9/16] w-[118px] shrink-0 overflow-hidden bg-ink lg:w-full"
              aria-label={`Guarda il video intero: ${k.l.titolo}`}
            >
              <video
                key={k.l.slug}
                src={`/portfolio/${k.l.slug}-anteprima.mp4`}
                poster={`/portfolio/${k.l.slug}.jpg`}
                muted
                loop
                playsInline
                autoPlay
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <span className="absolute inset-x-2 bottom-2 inline-flex items-center justify-center gap-2 bg-ink/85 py-2 text-[13px] font-semibold text-panna">
                <span className="h-0 w-0 border-y-[5px] border-l-[8px] border-y-transparent border-l-lime" aria-hidden />
                Guarda con audio
              </span>
            </button>
            <div className="min-w-0">
              <p className="etichetta text-lime">Sorgente</p>
              <p className="mt-2 font-display text-[22px] font-bold leading-tight tracking-tight">{k.l.titolo}</p>
              <dl className="mono mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[12px] text-fumo">
                <dt>SETTORE</dt>
                <dd className="text-panna/90">{settore?.nome}</dd>
                <dt>STILE</dt>
                <dd className="text-panna/90">{stile?.nome}</dd>
                <dt>IN</dt>
                <dd className="text-panna/90">{timecode(k.t)}</dd>
                <dt>DURATA</dt>
                <dd className="text-panna/90">{timecode(k.l.durata)}</dd>
              </dl>
            </div>
          </div>
        </div>

        {/* la sequenza */}
        <div className="relative min-w-0">
          <div className="flex items-center gap-3 border-b border-panna/10 px-4 py-2">
            <span className="etichetta text-fumo">Posizione</span>
            <span ref={tc} className="mono text-[14px] tabular-nums text-lime">
              00:00:00:00
            </span>
          </div>
          <div
            ref={finestra}
            className="relative overflow-x-auto overscroll-x-contain [scrollbar-width:none] lg:overflow-hidden [&::-webkit-scrollbar]:hidden"
          >
            <div
              ref={traccia}
              className="relative py-3 pl-[50%] pr-[50%] lg:pl-0 lg:pr-0"
              style={{ width: `calc(${larghezza}px + 100%)` }}
            >
              <div className="righello mb-2" style={{ width: larghezza }} />
              {/* V2: settori */}
              <Riga nome="V2">
                {gruppi.map((g, i) => (
                  <div
                    key={i}
                    className="etichetta absolute top-0 flex h-full items-center truncate px-2 text-ink"
                    style={{ left: g.x, width: g.w, background: COLORE_SETTORE[g.settore] }}
                  >
                    {SETTORI.find((s) => s.id === g.settore)?.nome}
                  </div>
                ))}
              </Riga>
              {/* V1: le clip, con la striscia di fotogrammi */}
              <Riga nome="V1" alta>
                {clip.map((c) => (
                  <button
                    key={c.l.slug}
                    type="button"
                    onClick={() => onApri(c.l)}
                    className={`absolute top-0 h-full overflow-hidden text-left outline-offset-2 transition-[filter] duration-200 ${
                      c.i === attivo ? "ring-2 ring-lime" : "brightness-[0.6] hover:brightness-90"
                    }`}
                    style={{
                      left: c.x,
                      width: c.w,
                      backgroundImage: `url(/portfolio/${c.l.slug}.jpg)`,
                      backgroundSize: "auto 100%",
                      backgroundRepeat: "repeat-x",
                    }}
                    aria-label={`Clip: ${c.l.titolo}`}
                  >
                    <span className="mono absolute left-0 top-0 bg-ink/85 px-1.5 py-0.5 text-[11px] text-panna">
                      {c.l.slug}.mp4
                    </span>
                  </button>
                ))}
              </Riga>
              {/* T1: titoli con i keyframe */}
              <Riga nome="T1">
                {clip.map((c) => (
                  <div key={c.l.slug} className="absolute top-0 h-full" style={{ left: c.x, width: c.w }}>
                    {[0.08, 0.35, 0.7].map((p) => (
                      <span
                        key={p}
                        className={`absolute top-1/2 h-2.5 w-2.5 -translate-y-1/2 rotate-45 ${c.i === attivo ? "bg-lime" : "bg-panna/35"}`}
                        style={{ left: `${p * 100}%` }}
                        aria-hidden
                      />
                    ))}
                    <span className="mono absolute left-[12%] top-1/2 -translate-y-1/2 truncate pr-2 text-[11px] text-panna/60" style={{ maxWidth: "85%" }}>
                      {c.l.titolo}
                    </span>
                  </div>
                ))}
              </Riga>
              {/* A1: audio */}
              <Riga nome="A1">
                {clip.map((c) => (
                  <div key={c.l.slug} className="absolute top-0 flex h-full items-center gap-[2px] overflow-hidden bg-lilla/10 px-1" style={{ left: c.x, width: c.w }}>
                    {onda(c.i + 3, Math.floor(c.w / 5)).map((h, j) => (
                      <span key={j} className="w-[3px] shrink-0 bg-lilla/70" style={{ height: `${h * 80}%` }} aria-hidden />
                    ))}
                  </div>
                ))}
              </Riga>
            </div>
          </div>
          {/* nomi delle tracce, fermi a sinistra */}
          <div className="pointer-events-none absolute left-0 top-[37px] z-10 flex w-9 flex-col border-r border-panna/10 bg-ink-2 pt-3" aria-hidden>
            <span className="mb-2 h-[22px]" />
            {[
              ["V2", "h-[26px]"],
              ["V1", "h-[150px] lg:h-[230px]"],
              ["T1", "h-[26px]"],
              ["A1", "h-[26px]"],
            ].map(([n, h]) => (
              <span key={n} className={`etichetta mb-1.5 flex items-center justify-center text-fumo ${h}`}>
                {n}
              </span>
            ))}
          </div>
          {/* il cursore, fermo al centro */}
          <div className="testina left-1/2 top-[42px]" aria-hidden />
        </div>
      </div>
    </div>
  );
}

function Riga({ nome, alta = false, children }: { nome: string; alta?: boolean; children: React.ReactNode }) {
  return (
    <div className={`relative mb-1.5 ${alta ? "h-[150px] lg:h-[230px]" : "h-[26px]"}`} data-traccia={nome}>
      {children}
    </div>
  );
}
