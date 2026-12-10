"use client";

import { useEffect, useState } from "react";
import { BottonePrenota, Freccia, apriPrenota } from "./Prenota";
import { BottoneWhatsApp } from "./WhatsApp";
import { mancano, testoPosti } from "@/lib/posti";
import { traccia } from "@/lib/traccia";

const VOCI = [
  { href: "#pacchetti", t: "Pacchetti" },
  { href: "#come-funziona", t: "Come funziona" },
  { href: "#lavori", t: "Lavori" },
  { href: "#confronto", t: "Confronto" },
  { href: "#chi", t: "Chi c'è dietro" },
  { href: "#domande", t: "Domande" },
];

/** "chiude tra 21g 08h": vero, conta fino alla fine del mese (ora italiana). Prima del caricamento non mostra numeri. */
export function Scadenza({ prefisso = "chiude tra " }: { prefisso?: string }) {
  const [t, setT] = useState<ReturnType<typeof mancano> | null>(null);
  useEffect(() => {
    const aggiorna = () => setT(mancano());
    aggiorna();
    const id = setInterval(aggiorna, 30_000);
    return () => clearInterval(id);
  }, []);
  const z = (n: number) => String(n).padStart(2, "0");
  return (
    <span suppressHydrationWarning>
      {prefisso}
      {t ? (t.giorni > 0 ? `${t.giorni}g ${z(t.ore)}h` : `${z(t.ore)}h ${z(t.minuti)}m`) : "fine mese"}
    </span>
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

  useEffect(() => {
    const cta = document.getElementById("cta-hero");
    const fine = document.getElementById("chiusura");
    let oltre = false;
    let inFondo = false;
    const aggiorna = () => setSotto(oltre && !inFondo);
    const os = new IntersectionObserver(([e]) => {
      oltre = !e.isIntersecting && e.boundingClientRect.top < 0;
      aggiorna();
    });
    const of = new IntersectionObserver(([e]) => {
      inFondo = e.isIntersecting;
      aggiorna();
    });
    if (cta) os.observe(cta);
    if (fine) of.observe(fine);
    const scroll = () => setScorso(window.scrollY > 12);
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
                className="btn btn-rosso btn-piccolo max-[359px]:px-3"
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
              <li key={v.href} className="border-b border-white/8">
                <a
                  href={v.href}
                  onClick={() => setMenu(false)}
                  className="titolo flex items-center justify-between py-4 text-[clamp(38px,10vw,72px)]"
                >
                  <span>{v.t}</span>
                  <span className="font-sans text-[13px] font-bold tracking-[0.2em] text-rosso">0{i + 1}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="wrap relative mt-auto flex flex-col gap-3 py-8">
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
