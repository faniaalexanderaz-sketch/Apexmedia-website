"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Logo from "./Logo";

const VOCI = [
  { href: "/portfolio", label: "Portfolio" },
  { href: "/stili", label: "Stili" },
  { href: "/prezzi", label: "Prezzi" },
  { href: "/#come-funziona", label: "Come funziona" },
  { href: "/#domande", label: "Domande" },
];

export default function Intestazione() {
  const [menu, setMenu] = useState(false);
  const [scorso, setScorso] = useState(false);

  useEffect(() => {
    const su = () => setScorso(window.scrollY > 12);
    su();
    window.addEventListener("scroll", su, { passive: true });
    return () => window.removeEventListener("scroll", su);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [menu]);

  return (
    <>
    <header
      className={`sticky top-0 z-50 transition-[background-color,box-shadow] duration-200 ${
        menu
          ? "bg-ink"
          : scorso
            ? "bg-ink/92 shadow-[0_1px_0_rgb(246_241_231/0.08)] backdrop-blur-md"
            : "bg-transparent"
      }`}
    >
      <div className="wrap flex h-[68px] items-center justify-between gap-4">
        <Link href="/" className="marchio-hover text-[26px] text-panna" aria-label="YBD Studio, torna alla home">
          <Logo />
        </Link>

        <nav aria-label="Principale" className="hidden items-center gap-7 text-[15px] font-medium lg:flex">
          {VOCI.map((v) => (
            <Link key={v.href} href={v.href} className="link py-2 text-panna/85 hover:text-panna">
              {v.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/accedi" className="link hidden px-3 py-2 text-[15px] font-medium text-panna/85 hover:text-panna sm:inline">
            Accedi
          </Link>
          <Link href="/prova" className="btn btn-lime hidden !min-h-11 !px-5 !text-[15px] sm:inline-flex">
            Prova a 49 €
          </Link>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full border border-panna/20 lg:hidden"
            aria-expanded={menu}
            aria-controls="menu-mobile"
            aria-label={menu ? "Chiudi il menu" : "Apri il menu"}
            onClick={() => setMenu((m) => !m)}
          >
            <span className="relative block h-3 w-5" aria-hidden="true">
              <span
                className={`absolute left-0 h-[2px] w-5 bg-panna transition-transform duration-200 ${menu ? "top-[5px] rotate-45" : "top-0"}`}
              />
              <span
                className={`absolute left-0 h-[2px] w-5 bg-panna transition-transform duration-200 ${menu ? "top-[5px] -rotate-45" : "top-[10px]"}`}
              />
            </span>
          </button>
        </div>
      </div>
    </header>

      {/* Il pannello sta fuori dalla barra: la sfocatura della barra lo confinerebbe nei suoi 68px */}
      <div
        id="menu-mobile"
        hidden={!menu}
        className="fixed inset-0 z-40 overflow-y-auto bg-ink/97 px-4 pb-[max(24px,env(safe-area-inset-bottom))] pt-[92px] backdrop-blur-xl lg:hidden"
      >
        <nav aria-label="Menu" className="flex h-full flex-col">
          {[...VOCI, { href: "/accedi", label: "Accedi" }].map((v) => (
            <Link
              key={v.href}
              href={v.href}
              onClick={() => setMenu(false)}
              className="titolo border-b border-panna/10 py-4 text-[36px]"
            >
              {v.label}
            </Link>
          ))}
          <span className="block min-h-8 flex-1" aria-hidden="true" />
          <Link href="/prova" onClick={() => setMenu(false)} className="btn btn-lime w-full shrink-0">
            Prova il primo video a 49 € <span className="freccia" aria-hidden>→</span>
          </Link>
        </nav>
      </div>
    </>
  );
}
