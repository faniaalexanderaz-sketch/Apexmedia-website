"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { contaPezzi } from "@/lib/carrello";
import { useIdratato, useTondo } from "@/lib/store";
import { IcoCartone } from "./Icone";
import { Logo } from "./Logo";
import { StatoForno } from "./StatoForno";

const VOCI = [
  { href: "/#menu", label: "Menu" },
  { href: "/componi", label: "Componi" },
  { href: "/fedelta", label: "Fedeltà" },
  { href: "/#dove", label: "Dove siamo" },
];

/** Colore dell'header = colore della sezione sotto di lui (cambia allo scroll). */
const TINTE: Record<string, { fondo: string; scuro: boolean }> = {
  pesca: { fondo: "var(--color-pesca)", scuro: false },
  pistacchio: { fondo: "var(--color-pistacchio)", scuro: false },
  crema: { fondo: "var(--color-crema)", scuro: false },
  blu: { fondo: "var(--color-oltremare)", scuro: true },
  pomodoro: { fondo: "var(--color-crema)", scuro: false },
  nero: { fondo: "var(--color-nero)", scuro: true },
};

function useTintaSezione(percorso: string) {
  const [tinta, setTinta] = useState("crema");
  useEffect(() => {
    const sezioni = Array.from(document.querySelectorAll<HTMLElement>("[data-tinta]"));
    if (!sezioni.length) {
      setTinta("crema");
      return;
    }
    const io = new IntersectionObserver(
      (voci) => {
        for (const v of voci) if (v.isIntersecting) setTinta((v.target as HTMLElement).dataset.tinta ?? "crema");
      },
      { rootMargin: "-40px 0px -92% 0px" },
    );
    sezioni.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [percorso]);
  return TINTE[tinta] ?? TINTE.crema;
}

export function Header() {
  const percorso = usePathname();
  const pronto = useIdratato((s) => s.pronto);
  const righe = useTondo((s) => s.righe);
  const apri = useTondo((s) => s.apriCassetto);
  const n = pronto ? contaPezzi(righe) : 0;
  const t = useTintaSezione(percorso);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-300 ${t.scuro ? "su-scuro text-[var(--color-crema)]" : "text-[var(--color-nero)]"}`}
      style={{ background: t.fondo }}
    >
      <a href="#contenuto" className="salta">
        Vai al contenuto
      </a>
      <div className="contenitore flex min-h-[68px] items-center gap-3 py-2 md:gap-6">
        <Link href="/" className="inline-flex min-h-12 items-center rounded-full text-[1.7rem] md:text-[2rem]" aria-label="Tondo, torna alla home">
          <Logo />
        </Link>

        <nav aria-label="Principale" className="hidden flex-1 lg:block">
          <ul className="flex items-center gap-1">
            {VOCI.map((v) => {
              const attiva = v.href === percorso;
              return (
                <li key={v.href}>
                  <Link
                    href={v.href}
                    aria-current={attiva ? "page" : undefined}
                    className={`inline-flex min-h-12 items-center rounded-full px-4 font-semibold transition-colors hover:bg-black/10 ${attiva ? "underline decoration-2 underline-offset-[6px]" : ""}`}
                  >
                    {v.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 md:gap-3">
          <span className="hidden sm:inline-flex">
            <StatoForno />
          </span>
          <span className="sm:hidden">
            <StatoForno compatto />
          </span>
          <button
            type="button"
            onClick={() => apri(true)}
            className="relative inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--color-nero)] px-4 font-semibold text-[var(--color-crema)] ring-2 ring-[var(--color-nero)] transition-transform active:scale-95"
            aria-label={n ? `Apri il carrello, ${n} ${n === 1 ? "prodotto" : "prodotti"}` : "Apri il carrello, è vuoto"}
          >
            <IcoCartone size={22} />
            <span className="hidden md:inline">Carrello</span>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={n}
                initial={{ scale: 1.8, y: -6 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 600, damping: 15 }}
                className={`grid h-7 min-w-7 place-items-center rounded-full px-1.5 font-[family-name:var(--font-titolo)] text-[0.8rem] font-bold ${n ? "bg-[var(--color-pistacchio)] text-[var(--color-nero)]" : "bg-white/20"}`}
                aria-hidden="true"
              >
                {n}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>
      <nav aria-label="Principale, mobile" className="lg:hidden">
        <ul className="contenitore senza-barra -mt-1 flex gap-1 overflow-x-auto pb-2">
          {VOCI.map((v) => (
            <li key={v.href}>
              <Link
                href={v.href}
                aria-current={v.href === percorso ? "page" : undefined}
                className={`inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-3.5 text-[0.95rem] font-semibold ring-2 ${t.scuro ? "ring-white/40" : "ring-black/15"} ${v.href === percorso ? "bg-[var(--color-nero)] text-[var(--color-crema)] ring-[var(--color-nero)]" : ""}`}
              >
                {v.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
