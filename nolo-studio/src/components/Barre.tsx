"use client";

import { useEffect, useRef, useState } from "react";
import { BottonePrenota, Freccia, apriPrenota } from "./Prenota";
import { BottoneWhatsApp } from "./WhatsApp";
import { POSTI_LIBERI, POSTI_TOTALI, mancano, testoPosti } from "@/lib/posti";
import { traccia } from "@/lib/traccia";

const VOCI = [
  { href: "#calcolatore", t: "Calcola la rata" },
  { href: "#pacchetti", t: "Pacchetti" },
  { href: "#come-funziona", t: "Come funziona" },
  { href: "#lavori", t: "Lavori" },
  { href: "#inclusi", t: "Cosa è incluso" },
  { href: "#confronto", t: "Confronto" },
  { href: "#chi", t: "Chi c'è dietro" },
  { href: "#domande", t: "Domande" },
];

/** Tempo che manca alla fine del mese (ora italiana), aggiornato ogni secondo. null prima del caricamento. */
export function useMancano() {
  const [t, setT] = useState<ReturnType<typeof mancano> | null>(null);
  useEffect(() => {
    const aggiorna = () => setT(mancano());
    aggiorna();
    const id = setInterval(aggiorna, 1000);
    return () => clearInterval(id);
  }, []);
  return t;
}

const z = (n: number) => String(n).padStart(2, "0");

/** "chiude tra 20g 08:14:09": vero, conta fino alla fine del mese. Prima del caricamento non mostra numeri. */
export function Scadenza({ prefisso = "chiude tra " }: { prefisso?: string }) {
  const t = useMancano();
  return (
    <span suppressHydrationWarning className="tabular-nums">
      {prefisso}
      {t ? `${t.giorni}g ${z(t.ore)}:${z(t.minuti)}:${z(t.secondi)}` : "fine mese"}
    </span>
  );
}

/** Conto alla rovescia grande, a caselle (chiusura). */
export function ContoGrande({ className = "" }: { className?: string }) {
  const t = useMancano();
  const caselle: [number | undefined, string][] = [
    [t?.giorni, "giorni"],
    [t?.ore, "ore"],
    [t?.minuti, "minuti"],
    [t?.secondi, "secondi"],
  ];
  return (
    <div className={`flex justify-center gap-2 md:gap-4 ${className}`} role="timer" aria-label="Tempo che manca alla fine del mese">
      {caselle.map(([v, e]) => (
        <div key={e} className="riquadro min-w-[72px] px-3 py-3 text-center md:min-w-[110px] md:py-5">
          <span className="titolo largo block text-[clamp(30px,8vw,64px)] leading-none tabular-nums" suppressHydrationWarning>
            {v == null ? "--" : z(v)}
          </span>
          <span className="mt-2 block text-[10px] font-bold uppercase tracking-[0.2em] text-cenere md:text-[12px]">{e}</span>
        </div>
      ))}
    </div>
  );
}

/** Posti del mese come pallini: pieni = presi, vuoti = liberi. */
export function PallinoPosti({ className = "" }: { className?: string }) {
  const presi = POSTI_TOTALI - POSTI_LIBERI;
  return (
    <div className={`flex items-center justify-center gap-2.5 ${className}`} role="img" aria-label={testoPosti()}>
      {Array.from({ length: POSTI_TOTALI }, (_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={`h-4 w-4 rounded-full md:h-5 md:w-5 ${
            i < presi ? "bg-white/25" : "border-2 border-rosso shadow-[0_0_14px_rgb(226_59_51/0.7)] motion-safe:animate-[respiro_2.4s_ease-in-out_infinite]"
          }`}
        />
      ))}
    </div>
  );
}

export function Posti({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <span className="puntino flex-none" aria-hidden="true" />
      <span className="leading-tight">
        <span className="block text-[13px] font-bold md:text-[14px]">{testoPosti()}</span>
        <span className="block text-[11px] text-cenere md:text-[12px]">
          <Scadenza />
        </span>
      </span>
    </span>
  );
}

export default function Barre() {
  const [menu, setMenu] = useState(false);
  const [sotto, setSotto] = useState(false);
  const [scorso, setScorso] = useState(false);
  const [oltreHero, setOltreHero] = useState(false);
  const avanzamento = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cta = document.getElementById("cta-hero");
    const fine = document.getElementById("chiusura");
    let oltre = false;
    let inFondo = false;
    const aggiorna = () => setSotto(oltre && !inFondo);
    const os = new IntersectionObserver(([e]) => {
      oltre = !e.isIntersecting && e.boundingClientRect.top < 0;
      setOltreHero(oltre);
      aggiorna();
    });
    const of = new IntersectionObserver(([e]) => {
      inFondo = e.isIntersecting;
      aggiorna();
    });
    if (cta) os.observe(cta);
    if (fine) of.observe(fine);
    // Barra di avanzamento: solo transform, niente ridisegni
    let rAF = 0;
    const scroll = () => {
      setScorso(window.scrollY > 12);
      if (rAF) return;
      rAF = requestAnimationFrame(() => {
        rAF = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (avanzamento.current) avanzamento.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
      });
    };
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      os.disconnect();
      of.disconnect();
      window.removeEventListener("scroll", scroll);
    };
  }, []);

  useEffect(() => {
    if (!menu) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", esc);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", esc);
      document.documentElement.style.overflow = "";
    };
  }, [menu]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[80] transition-[background-color,border-color,backdrop-filter] duration-300 ${
          scorso || menu ? "border-b border-white/8 bg-notte/80 backdrop-blur-xl" : "border-b border-transparent"
        }`}
      >
        <div className="wrap flex h-[var(--barra)] items-center justify-between gap-3">
          <a href="#pacchetti" className="min-w-0">
            <Posti />
          </a>
          <div className="flex items-center gap-2">
            {(
              <button
                type="button"
                data-cursore="Prenota"
                className={`btn btn-piccolo max-[359px]:px-3 ${oltreHero ? "btn-rosso" : "btn-scuro !border-rosso/70"}`}
                onClick={() => {
                  traccia("ClickPrenota", { origine: "barra-alta" });
                  setMenu(false);
                  apriPrenota("barra-alta");
                }}
              >
                <span className="max-[379px]:hidden">Prenota il tuo sito</span>
                <span className="min-[380px]:hidden">Prenota</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setMenu((m) => !m)}
              aria-expanded={menu}
              aria-controls="menu"
              aria-label={menu ? "Chiudi il menu" : "Apri il menu"}
              className="grid h-[42px] w-[42px] flex-none place-items-center rounded-full border border-white/15 bg-white/[0.04]"
            >
              <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
                {menu ? (
                  <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                ) : (
                  <path d="M3 6h14M3 10h14M3 14h9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                )}
              </svg>
            </button>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-[-1px] h-[2px] overflow-hidden" aria-hidden="true">
          <div ref={avanzamento} className="h-full origin-left scale-x-0 bg-rosso shadow-[0_0_10px_#E23B33]" />
        </div>
      </header>

      {menu && (
        <nav
          id="menu"
          aria-label="Menu"
          className="fixed inset-0 z-[79] flex flex-col overflow-y-auto bg-notte/[0.98] pt-[calc(var(--barra)+24px)] motion-safe:animate-[entra_.35s_cubic-bezier(.22,1,.36,1)]"
        >
          <div className="bagliore right-[-120px] top-[20%] h-[380px] w-[380px] opacity-60" />
          <ul className="wrap relative flex flex-col">
            {VOCI.map((v, i) => (
              <li
                key={v.href}
                className="border-b border-white/8 motion-safe:animate-[vocemenu_.6s_cubic-bezier(.22,1,.36,1)_both]"
                style={{ animationDelay: `${80 + i * 55}ms` }}
              >
                <a
                  href={v.href}
                  onClick={() => setMenu(false)}
                  className="titolo flex items-center justify-between py-3.5 text-[clamp(36px,9.5vw,76px)] transition-colors hover:text-rosso"
                >
                  <span>{v.t}</span>
                  <span className="font-sans text-[13px] font-bold tracking-[0.2em] text-rosso">0{i + 1}</span>
                </a>
              </li>
            ))}
          </ul>
          <div
            className="wrap relative mt-auto flex flex-col gap-3 py-8 motion-safe:animate-[vocemenu_.6s_cubic-bezier(.22,1,.36,1)_both]"
            style={{ animationDelay: `${120 + VOCI.length * 55}ms` }}
          >
            <BottonePrenota origine="menu" className="w-full" />
            <BottoneWhatsApp origine="menu" className="w-full" />
          </div>
        </nav>
      )}

      {/* Barra in basso sul telefono: compare dopo il primo pulsante dell'hero */}
      <div
        className={`fixed inset-x-0 bottom-0 z-[78] border-t border-white/8 bg-notte/85 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl transition-transform duration-300 md:hidden ${
          sotto && !menu ? "translate-y-0" : "translate-y-[120%]"
        }`}
        aria-hidden={!sotto}
        inert={!sotto}
      >
        <div className="flex items-center gap-3">
          <BottonePrenota origine="barra-bassa" className="flex-1 !min-h-[54px]" />
          <BottoneWhatsApp origine="barra-bassa" tondo />
        </div>
      </div>
    </>
  );
}

export { Freccia };
