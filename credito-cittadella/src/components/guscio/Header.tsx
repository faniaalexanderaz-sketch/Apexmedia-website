"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { List, X } from "@phosphor-icons/react";
import { NAV } from "@data/navigazione";
import { Logo } from "../segno/Logo";
import { Leggibilita } from "./Leggibilita";
import { StatoLive } from "./StatoLive";

export function Header() {
  const path = usePathname();
  const [aperto, setAperto] = useState(false);
  const bottone = useRef<HTMLButtonElement>(null);
  const pannello = useRef<HTMLDivElement>(null);
  const servizio = useRef<HTMLDivElement>(null);

  // altezza della riga di servizio: serve alla transizione Flip verso la testata dei flussi
  useEffect(() => {
    const el = servizio.current;
    if (!el) return;
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty("--h-servizio", `${el.offsetHeight}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => setAperto(false), [path]);
  useEffect(() => {
    if (!aperto) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAperto(false);
        bottone.current?.focus();
      }
    };
    document.addEventListener("keydown", esc);
    pannello.current?.querySelector<HTMLElement>("a,button")?.focus();
    return () => document.removeEventListener("keydown", esc);
  }, [aperto]);

  const attivo = (h: string) => path === h || path.startsWith(`${h}/`);

  return (
    <>
      {/* riga di servizio: stato e leggibilità (scorre via) */}
      <div ref={servizio} className="no-stampa border-b border-pietra bg-carta">
        <div className="contenitore flex min-h-11 items-center justify-between gap-4 py-1.5 text-[0.9375rem]">
          <StatoLive className="text-grafite" />
          <div className="hidden items-center gap-6 lg:flex">
            <Leggibilita compatto />
            <Link href="/area-clienti" className="link text-[0.9375rem]">
              Area clienti <span className="font-normal text-muto">(demo)</span>
            </Link>
          </div>
        </div>
      </div>

      <header className="no-stampa sticky z-[60] border-b border-pietra bg-avorio/95 backdrop-blur-[2px]" style={{ top: "var(--h-banner)" }}>
        <div className="contenitore flex h-[var(--h-header)] items-center justify-between gap-3 sm:gap-6">
          <Link href="/" className="shrink-0 rounded-sm" aria-label="Credito Cittadella, Filiale di Alessandria Centro: pagina iniziale">
            <Logo />
          </Link>

          <nav aria-label="Principale" className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={attivo(n.href) ? "page" : undefined}
                    className="relative block px-3 py-2 text-[1rem] font-medium text-notte after:absolute after:inset-x-3 after:bottom-1 after:h-[1.5px] after:origin-left after:scale-x-0 after:bg-ottone after:transition-transform after:duration-300 hover:after:scale-x-100 aria-[current=page]:after:scale-x-100 aria-[current=page]:font-semibold"
                  >
                    {n.nome}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/prenota" className="btn btn-primario btn-piccolo hidden sm:inline-flex">
              Prenota
            </Link>
            <button
              ref={bottone}
              type="button"
              className="btn btn-secondario btn-piccolo xl:hidden"
              aria-expanded={aperto}
              aria-controls="menu-mobile"
              onClick={() => setAperto((v) => !v)}
            >
              {aperto ? <X size={20} weight="light" aria-hidden /> : <List size={20} weight="light" aria-hidden />}
              <span className="max-[359px]:sr-only">Menu</span>
            </button>
          </div>
        </div>

        <div
          id="menu-mobile"
          ref={pannello}
          hidden={!aperto}
          className="max-h-[calc(100dvh-var(--h-banner)-var(--h-header))] overflow-y-auto border-t border-pietra bg-avorio xl:hidden"
        >
          <nav aria-label="Menu" className="contenitore py-4">
            <ul>
              {[{ href: "/", nome: "Pagina iniziale" }, ...NAV, { href: "/area-clienti", nome: "Area clienti (demo)" }].map((n) => (
                <li key={n.href} className="border-b border-pietra">
                  <Link
                    href={n.href}
                    aria-current={path === n.href ? "page" : undefined}
                    className="flex items-center justify-between py-4 font-serif text-[1.5rem] text-notte aria-[current=page]:text-ottone-testo"
                    style={{ fontVariationSettings: '"opsz" 32' }}
                  >
                    {n.nome}
                    <span aria-hidden className="text-ottone">→</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 space-y-3 pb-4">
              <p className="occhiello">Leggibilità</p>
              <Leggibilita />
            </div>
          </nav>
        </div>
      </header>
    </>
  );
}
