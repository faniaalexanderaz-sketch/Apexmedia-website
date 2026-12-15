"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowsOut } from "@phosphor-icons/react";
import { PARCELLE } from "@data/parcelle";
import { H, W, puntiDentro, type FormaParcella } from "@/lib/terreno";
import { Puntini, type Camera } from "@/lib/puntini";
import { caricaGsap, movimentoRidotto } from "@/lib/gsap";
import { usePreferenze } from "@/lib/store";
import { SchedaParcella } from "./SchedaParcella";

type Dati = {
  parcelle: FormaParcella[];
  cime: { nome: string; x: number; y: number; quota: number }[];
  cascina: [number, number];
};

const PANNELLO = 432; // larghezza della scheda su schermi larghi (px)

export function MappaParcelle({ dati }: { dati: Dati }) {
  const sezione = useRef<HTMLDivElement>(null);
  const cornice = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const terreno = useRef<SVGGElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const lista = useRef<HTMLUListElement>(null);
  const motore = useRef<Puntini | null>(null);
  const cam = useRef<Camera>({ tx: 0, ty: 0, k: 1 });
  const [scelta, setScelta] = useState<string | null>(null);
  const [caricato, setCaricato] = useState(false);
  const [largo, setLargo] = useState(false);
  const ridotto = usePreferenze((s) => s.ridotto);

  const forme = useMemo(() => Object.fromEntries(dati.parcelle.map((p) => [p.id, p])), [dati.parcelle]);
  const sceltaRef = useRef<string | null>(null);

  // insiemi di punti: tutte le parcelle (in proporzione all'area) o una sola
  const insiemi = useMemo(() => {
    const n = typeof window !== "undefined" && window.innerWidth < 768 ? 520 : 900;
    const aree = dati.parcelle.map((p) => p.box.w * p.box.h);
    const tot = aree.reduce((a, b) => a + b, 0);
    const tutte = dati.parcelle.flatMap((p, i) => puntiDentro(p.punti, Math.round((aree[i] / tot) * n), i + 3));
    const una = Object.fromEntries(dati.parcelle.map((p, i) => [p.id, puntiDentro(p.punti, n, 101 + i)]));
    return { tutte, una };
  }, [dati.parcelle]);

  /* ---------- camera ---------- */

  const vistaBase = useCallback((): Camera => {
    const c = cornice.current!;
    const fw = c.clientWidth;
    const fh = c.clientHeight;
    const k = Math.max(fw / W, fh / H);
    return { k, tx: (fw - W * k) / 2, ty: (fh - H * k) / 2 };
  }, []);

  const vistaParcella = useCallback(
    (id: string): Camera => {
      const c = cornice.current!;
      const f = forme[id];
      const base = vistaBase();
      const pannello = window.innerWidth >= 1024 ? PANNELLO : 0;
      const lw = c.clientWidth - pannello;
      const lh = c.clientHeight;
      const z = Math.min(3.2, Math.max(1.5, Math.min((lw * 0.5) / (f.box.w * base.k), (lh * 0.55) / (f.box.h * base.k))));
      const k = base.k * z;
      const cx = f.box.x + f.box.w / 2;
      const cy = f.box.y + f.box.h / 2;
      return { k, tx: lw / 2 - cx * k, ty: lh / 2 - cy * k };
    },
    [forme, vistaBase],
  );

  const applica = useCallback(() => {
    const { tx, ty, k } = cam.current;
    if (svg.current) svg.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${k})`;
    motore.current?.disegna(cam.current);
  }, []);

  /* ---------- montaggio: terreno, puntini, ridimensionamento ---------- */

  useEffect(() => {
    setLargo(window.innerWidth >= 1024);
    cam.current = vistaBase();
    applica();
    if (tela.current) {
      motore.current = new Puntini(tela.current, insiemi.tutte.length ? insiemi.tutte : [[0, 0]]);
      motore.current.dimensiona();
      motore.current.verso(insiemi.tutte);
      motore.current.avanza(1);
      applica();
    }
    const ridim = () => {
      setLargo(window.innerWidth >= 1024);
      motore.current?.dimensiona();
      cam.current = sceltaRef.current ? vistaParcella(sceltaRef.current) : vistaBase();
      applica();
    };
    const ro = new ResizeObserver(ridim);
    if (cornice.current) ro.observe(cornice.current);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // il terreno inciso arriva quando la mappa sta per entrare nello schermo
  useEffect(() => {
    const el = sezione.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (e) => {
        if (!e[0].isIntersecting) return;
        io.disconnect();
        fetch("/mappa/terreno.svg")
          .then((r) => r.text())
          .then((t) => {
            const doc = new DOMParser().parseFromString(t, "image/svg+xml");
            if (terreno.current) terreno.current.innerHTML = doc.documentElement.innerHTML;
            setCaricato(true);
          })
          .catch(() => setCaricato(true));
      },
      { rootMargin: "120% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // disegno allo scroll: le linee si incidono tratto per tratto, poi la camera scende
  useEffect(() => {
    if (!caricato || movimentoRidotto()) {
      if (motore.current) {
        motore.current.alfa = 1;
        applica();
      }
      return;
    }
    let vivo = true;
    let ctx: { revert: () => void } | undefined;
    caricaGsap().then(({ gsap }) => {
      if (!vivo || !sezione.current) return;
      ctx = gsap.context(() => {
        const m = motore.current;
        if (m) m.alfa = 0;
        applica();
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: ".palco",
            start: () => `top ${document.querySelector("header")?.offsetHeight ?? 68}px`,
            end: () => `+=${window.innerHeight * (window.innerWidth < 768 ? 0.7 : 1.1)}`,
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
          },
        });
        tl.fromTo(".livello", { drawSVG: "50% 50%" }, { drawSVG: "0% 100%", duration: 1, stagger: { each: 0.05, from: "end" }, ease: "none" }, 0)
          .fromTo(".tratteggio", { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.1, ease: "none" }, 0.15)
          .fromTo(".boschi, .rio, .strada, .strada-bordo", { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.7)
          .fromTo(".parcella-forma", { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.05 }, 0.9)
          .fromTo(".etichetta-mappa", { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.02 }, 1.1)
          .to(m ?? {}, { alfa: 1, duration: 0.5, onUpdate: applica }, 1.25)
          // la camera "scende" sulle colline: zoom morbido, solo transform
          .fromTo(".camera-scroll", { scale: 0.86, yPercent: -6 }, { scale: 1, yPercent: 0, duration: 1.7, ease: "power1.inOut" }, 0);
      }, sezione);
    });
    return () => {
      vivo = false;
      ctx?.revert();
    };
  }, [caricato, ridotto, applica]);

  /* ---------- scelta di una parcella ---------- */

  const vaiA = useCallback(
    async (id: string | null) => {
      sceltaRef.current = id;
      setScelta(id);
      const dest = id ? vistaParcella(id) : vistaBase();
      const punti = id ? insiemi.una[id] : insiemi.tutte;
      const m = motore.current;
      if (m) m.colore = id ? "94,26,36" : "28,23,20";
      if (movimentoRidotto()) {
        cam.current = dest;
        svg.current?.style.setProperty("--z", String(dest.k / vistaBase().k));
        m?.verso(punti);
        m?.avanza(1);
        applica();
        return;
      }
      const { gsap } = await caricaGsap();
      gsap.killTweensOf(cam.current);
      if (svg.current) {
        svg.current.style.willChange = "transform";
        svg.current.style.setProperty("--z", String(dest.k / vistaBase().k));
      }
      gsap.to(cam.current, {
        ...dest,
        duration: 1.25,
        ease: "power3.inOut",
        onUpdate: applica,
        onComplete: () => {
          if (svg.current) svg.current.style.willChange = "";
        },
      });
      if (m) {
        m.verso(punti);
        const stato = { t: 0 };
        gsap.killTweensOf(m);
        gsap.to(stato, {
          t: 1,
          duration: 1.5,
          ease: "none",
          onUpdate: () => {
            m.avanza(stato.t);
            m.disegna(cam.current);
          },
        });
      }
    },
    [applica, insiemi, vistaBase, vistaParcella],
  );

  // la lista sotto la mappa segue la scelta (su telefono)
  useEffect(() => {
    if (!scelta || !lista.current) return;
    const voce = lista.current.querySelector<HTMLElement>(`[data-id="${scelta}"]`);
    voce?.scrollIntoView({ behavior: movimentoRidotto() ? "auto" : "smooth", inline: "center", block: "nearest" });
  }, [scelta]);

  useEffect(() => {
    if (!scelta) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && vaiA(null);
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [scelta, vaiA]);

  const indice = scelta ? PARCELLE.findIndex((p) => p.id === scelta) : -1;
  const sposta = (d: number) => vaiA(PARCELLE[(indice + d + PARCELLE.length) % PARCELLE.length].id);

  return (
    <div ref={sezione}>
      <div className="palco relative h-[min(80svh,40rem)] overflow-hidden border-y border-[var(--linea)] bg-carta lg:h-[calc(100svh-var(--header))]">
        <div ref={cornice} className="camera-scroll absolute inset-0 origin-[50%_40%]">
          <svg
            ref={svg}
            viewBox={`0 0 ${W} ${H}`}
            width={W}
            height={H}
            className="mappa absolute top-0 left-0 h-auto max-w-none origin-top-left"
            role="group"
            aria-label="Mappa incisa delle colline di Cascina Valbrina con le otto parcelle"
          >
            <defs>
              {dati.parcelle.map((p) => (
                <clipPath key={p.id} id={`clip-${p.id}`}>
                  <path d={p.d} />
                </clipPath>
              ))}
            </defs>
            <g ref={terreno} className="terreno" aria-hidden />
            {dati.parcelle.map((p) => {
              const info = PARCELLE.find((x) => x.id === p.id)!;
              const attiva = scelta === p.id;
              return (
                <g
                  key={p.id}
                  className={`parcella ${attiva ? "attiva" : ""} ${scelta && !attiva ? "spenta" : ""}`}
                  role="button"
                  tabIndex={0}
                  aria-pressed={attiva}
                  aria-label={`${p.numero}. ${info.nome}: ${info.vitigno}, esposizione ${info.esposizione}, ${info.quota[0]}–${info.quota[1]} metri`}
                  onClick={() => vaiA(attiva ? null : p.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      vaiA(attiva ? null : p.id);
                    }
                  }}
                >
                  <g className="parcella-forma">
                    <path d={p.d} className="parcella-fondo" />
                    <path d={p.filari} clipPath={`url(#clip-${p.id})`} className="parcella-filari" />
                    <path d={p.d} className="parcella-bordo" />
                  </g>
                  <g className="etichetta-mappa" transform={`translate(${p.centro[0].toFixed(1)} ${p.centro[1].toFixed(1)})`} aria-hidden>
                    <g className="controscala">
                      <circle r="10" className="numero-fondo" />
                      <text y="4.2" textAnchor="middle" className="numero">
                        {p.numero}
                      </text>
                    </g>
                  </g>
                </g>
              );
            })}
            <g aria-hidden className="riferimenti">
              {dati.cime.map((c) => (
                <g key={c.nome} className="etichetta-mappa" transform={`translate(${c.x} ${c.y})`}>
                  <g className="controscala">
                  <path d="M0 -5L4.5 3H-4.5Z" className="cima" />
                  <text x="8" y="3" className="nome-luogo">
                    {c.nome}
                  </text>
                  <text x="8" y="15" className="quota-luogo">
                    {c.quota} m
                  </text>
                  </g>
                </g>
              ))}
              <g className="etichetta-mappa" transform={`translate(${dati.cascina[0]} ${dati.cascina[1]})`}>
                <g className="controscala">
                <rect x="-7" y="-5" width="14" height="10" className="casa" />
                <path d="M-8 -5L0 -11L8 -5" className="casa-tetto" />
                <text x="12" y="4" className="nome-luogo">
                  la cascina
                </text>
                </g>
              </g>
              <text className="etichetta-mappa nota-mappa" transform="translate(588 610) rotate(-6)">
                strada Valbrina, bianca
              </text>
              <text className="etichetta-mappa nota-mappa" transform="translate(800 382) rotate(42)">
                rio dei Merli
              </text>
            </g>
          </svg>
          <canvas ref={tela} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />
        </div>

        {/* rosa dei venti e scala, incise */}
        <div className="pointer-events-none absolute bottom-4 left-[var(--margine)] flex items-end gap-6 text-inchiostro max-lg:hidden" aria-hidden>
          <svg viewBox="0 0 40 52" className="h-14 w-11">
            <path d="M20 4L26 30L20 26L14 30Z" fill="currentColor" />
            <path d="M20 48L14 30L20 34L26 30Z" fill="none" stroke="currentColor" strokeWidth=".8" />
            <circle cx="20" cy="30" r="9" fill="none" stroke="currentColor" strokeWidth=".6" />
            <text x="20" y="3" textAnchor="middle" fontSize="7" fontFamily="var(--f-titolo)" fontStyle="italic" fill="currentColor" dy="-1">
              N
            </text>
          </svg>
          <div>
            <div className="flex h-1.5 w-28 border border-inchiostro">
              <span className="w-1/2 bg-inchiostro" />
            </div>
            <p className="num mt-1 flex w-28 justify-between font-[family-name:var(--f-titolo)] text-[0.75rem] italic">
              <span>0</span>
              <span>100</span>
              <span>200 m</span>
            </p>
          </div>
        </div>

        {!scelta && (
          <p className="matita pointer-events-none absolute right-[var(--margine)] bottom-5 max-w-[15rem] rotate-[-2deg] text-right max-lg:hidden">
            Tocca una parcella: si apre la sua scheda, con il vino che ne nasce.
          </p>
        )}

        {scelta && (
          <button type="button" onClick={() => vaiA(null)} className="btn btn-carta btn-piccolo absolute top-4 left-[var(--margine)] z-10 border border-inchiostro/40 shadow-sm">
            <ArrowsOut size={18} weight="light" aria-hidden /> Mappa intera
          </button>
        )}

        {/* scheda laterale (schermi larghi) */}
        {largo && (
          <aside
            className={`absolute inset-y-0 right-0 z-10 w-[432px] overflow-y-auto border-l border-[var(--linea-forte)] bg-carta transition-transform duration-700 ease-[var(--facile)] ${scelta ? "translate-x-0" : "translate-x-full"}`}
            aria-hidden={!scelta}
            aria-live="polite"
            data-lenis-prevent
            inert={!scelta}
          >
            {scelta && <SchedaParcella id={scelta} onPrecedente={() => sposta(-1)} onSuccessiva={() => sposta(1)} />}
          </aside>
        )}
      </div>

      {/* lista delle parcelle: legenda su schermi larghi, carosello sincronizzato su telefono */}
      <div className="contenitore">
        <ul ref={lista} className="lista-parcelle -mx-[var(--margine)] flex snap-x snap-mandatory gap-2 overflow-x-auto px-[var(--margine)] py-4 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-x-6 lg:gap-y-1 lg:overflow-visible lg:px-0 lg:py-6" aria-label="Le otto parcelle">
          {dati.parcelle.map((p) => {
            const info = PARCELLE.find((x) => x.id === p.id)!;
            const attiva = scelta === p.id;
            return (
              <li key={p.id} data-id={p.id} className="flex-none snap-center">
                <button
                  type="button"
                  onClick={() => vaiA(attiva ? null : p.id)}
                  aria-pressed={attiva}
                  className={`flex min-h-12 w-full items-center gap-3 rounded-full border px-4 py-2 text-left transition-colors lg:rounded-none lg:border-0 lg:border-b lg:px-0 ${
                    attiva ? "border-rosso bg-rosso text-carta lg:bg-transparent lg:text-rosso" : "border-[var(--linea-forte)] lg:border-[var(--linea)] hover:lg:text-rosso"
                  }`}
                >
                  <span className="num font-[family-name:var(--f-titolo)] italic">{p.numero}</span>
                  <span className="whitespace-nowrap">{info.nome}</span>
                  <span className="text-[0.8125rem] opacity-75 max-lg:hidden">{info.vitigno}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* scheda sotto la mappa (telefono e tablet) */}
      {!largo && scelta && (
        <div className="contenitore pb-6" aria-live="polite">
          <div className="cornice bg-carta-2/60">
            <SchedaParcella id={scelta} onPrecedente={() => sposta(-1)} onSuccessiva={() => sposta(1)} />
          </div>
        </div>
      )}
    </div>
  );
}
