"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "@phosphor-icons/react";

/** "Demo · Apex Media": piccolo, in basso a sinistra, sopra l'eventuale barra dell'area clienti. */
export function BadgeApex() {
  const [aperto, setAperto] = useState(false);
  const bottone = useRef<HTMLButtonElement>(null);
  const [coperto, setCoperto] = useState(false);

  // Il badge si fa da parte quando passa sopra un bottone della pagina: le azioni restano sempre libere.
  useEffect(() => {
    let raf = 0;
    const controlla = () => {
      raf = 0;
      const b = bottone.current;
      if (!b) return;
      const r = b.getBoundingClientRect();
      const sopra = [...document.querySelectorAll<HTMLElement>("main .btn, main a, main button, main input, main [role=switch]")].some((el) => {
        if (b.contains(el)) return false;
        const q = el.getBoundingClientRect();
        return q.width > 0 && q.right > r.left - 4 && q.left < r.right + 4 && q.bottom > r.top - 4 && q.top < r.bottom + 4;
      });
      setCoperto(sopra);
    };
    const pianifica = () => {
      if (!raf) raf = requestAnimationFrame(controlla);
    };
    pianifica();
    window.addEventListener("scroll", pianifica, { passive: true });
    window.addEventListener("resize", pianifica);
    const t = window.setInterval(pianifica, 1000);
    return () => {
      window.removeEventListener("scroll", pianifica);
      window.removeEventListener("resize", pianifica);
      window.clearInterval(t);
      cancelAnimationFrame(raf);
    };
  }, []);
  useEffect(() => {
    if (!aperto) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAperto(false);
        bottone.current?.focus();
      }
    };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [aperto]);

  return (
    <div className={`no-stampa fixed left-3 z-[65] transition-opacity duration-200 md:left-5 ${coperto && !aperto ? "pointer-events-none opacity-0 focus-within:pointer-events-auto focus-within:opacity-100" : ""}`} style={{ bottom: "calc(var(--barra-basso, 0px) + var(--sicuro-basso) + 12px)" }}>
      {aperto && (
        <div
          id="pannello-apex"
          role="region"
          aria-label="Apex Media"
          className="su-notte absolute bottom-12 left-0 w-[min(330px,calc(100vw-24px))] rounded-[6px] border border-ottone bg-notte p-5 text-avorio shadow-[0_18px_40px_-18px_rgb(18_38_63/0.6)]"
        >
          <button type="button" onClick={() => setAperto(false)} aria-label="Chiudi" className="absolute top-2 right-2 grid h-10 w-10 place-items-center rounded-full hover:bg-notte-2">
            <X size={18} weight="light" aria-hidden />
          </button>
          <p className="occhiello">Demo · Apex Media</p>
          <p className="mt-2 pr-6 font-serif text-[1.25rem] leading-snug" style={{ fontVariationSettings: '"opsz" 30' }}>
            Prenotazioni, coda digitale e calcolatori: servizi veri, design su misura.
          </p>
          <a href="https://infoapex.eu" target="_blank" rel="noopener" className="btn btn-ottone btn-piccolo mt-4 w-full">
            Scopri Apex Media su infoapex.eu
          </a>
        </div>
      )}
      <button
        ref={bottone}
        type="button"
        onClick={() => setAperto((v) => !v)}
        aria-expanded={aperto}
        aria-controls="pannello-apex"
        className="inline-flex h-9 items-center gap-2 rounded-full border border-ottone bg-notte px-3.5 text-[0.8125rem] font-semibold text-avorio shadow-[0_6px_18px_-8px_rgb(18_38_63/0.7)]"
      >
        <span aria-hidden className="h-1.5 w-1.5 rotate-45 bg-ottone" />
        Demo · Apex Media
      </button>
    </div>
  );
}
