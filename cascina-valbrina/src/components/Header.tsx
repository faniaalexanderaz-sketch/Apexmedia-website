"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { List, ShoppingBagOpen, X } from "@phosphor-icons/react";
import { Logo } from "./Logo";
import { useIdratato, useNegozio } from "@/lib/store";
import { bottiglieTotali } from "@/lib/carrello";
import { CANTINA } from "@data/cantina";

const VOCI = [
  { href: "/#vini", nome: "I sei vini" },
  { href: "/shop#cassa", nome: "Cassa da 6" },
  { href: "/visita", nome: "Degustazioni" },
  { href: "/#vigne", nome: "Le vigne" },
  { href: "/wine-club", nome: "Wine club" },
];

export function Header() {
  const path = usePathname();
  const home = path === "/";
  const [inCima, setInCima] = useState(home);
  const [menu, setMenu] = useState(false);
  const righe = useNegozio((s) => s.righe);
  const apri = useNegozio((s) => s.apriCarrello);
  const pronto = useIdratato((s) => s.pronto);
  const n = pronto ? bottiglieTotali(righe) : 0;
  const bottoneMenu = useRef<HTMLButtonElement>(null);

  // in home, finché il nome grande è sullo schermo, la testata è trasparente e non lo ripete
  useEffect(() => {
    if (!home) {
      setInCima(false);
      return;
    }
    const su = () => setInCima(window.scrollY < 80);
    su();
    window.addEventListener("scroll", su, { passive: true });
    return () => window.removeEventListener("scroll", su);
  }, [home]);

  useEffect(() => {
    if (!menu) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false);
        bottoneMenu.current?.focus();
      }
    };
    document.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = "";
    };
  }, [menu]);

  useEffect(() => setMenu(false), [path]);

  const trasparente = inCima && !menu;

  return (
    <header className="testata" data-in-cima={trasparente ? "si" : "no"}>
      <a href="#contenuto" className="salta">
        Vai al contenuto
      </a>
      <div className="contenitore flex h-[var(--header)] items-center justify-between gap-4">
        <Link href="/" className="no-underline" aria-label="Cascina Valbrina, torna all'inizio">
          {trasparente ? (
            <span className="num text-[0.875rem] font-medium tracking-[0.04em]">
              {CANTINA.comune} · dal {CANTINA.dal}
            </span>
          ) : (
            <Logo />
          )}
        </Link>

        <nav aria-label="Principale" className="hidden lg:block">
          <ul className="flex items-center gap-8 text-[0.9375rem] font-medium">
            {VOCI.map((v) => (
              <li key={v.href}>
                <Link href={v.href} className="inline-flex min-h-11 items-center no-underline hover:underline hover:underline-offset-[0.4em]" aria-current={path === v.href ? "page" : undefined}>
                  {v.nome}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            id="icona-carrello"
            onClick={() => apri(true)}
            className="relative inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2 border border-inchiostro bg-carta px-2.5 text-[0.9375rem] font-semibold"
            aria-label={n ? `Carrello, ${n} ${n === 1 ? "bottiglia" : "bottiglie"}` : "Carrello, vuoto"}
          >
            <ShoppingBagOpen size={22} weight="light" aria-hidden />
            {n > 0 && (
              <span className="num" aria-hidden>
                {n}
              </span>
            )}
          </button>
          <button
            ref={bottoneMenu}
            type="button"
            onClick={() => setMenu((v) => !v)}
            className="inline-grid h-11 w-11 cursor-pointer place-items-center border border-inchiostro bg-carta lg:hidden"
            aria-expanded={menu}
            aria-controls="menu-mobile"
            aria-label={menu ? "Chiudi il menu" : "Apri il menu"}
          >
            {menu ? <X size={22} weight="light" aria-hidden /> : <List size={22} weight="light" aria-hidden />}
          </button>
        </div>
      </div>

      {menu && (
        <nav id="menu-mobile" aria-label="Menu" className="fixed inset-x-0 top-[var(--header)] bottom-0 overflow-y-auto bg-carta px-[var(--margine)] pt-4 pb-12 lg:hidden">
          <ul className="border-t border-inchiostro">
            {VOCI.map((v) => (
              <li key={v.href} className="border-b border-[var(--linea)]">
                <Link href={v.href} onClick={() => setMenu(false)} className="titolo t-l flex min-h-[4.25rem] items-center no-underline">
                  {v.nome}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/shop" onClick={() => setMenu(false)} className="btn btn-rosso mt-8 w-full">
            Compra il vino
          </Link>
          <p className="matita mt-5">Spedizione in 2–3 giorni, gratis da 90 €. Cantina aperta dal martedì alla domenica.</p>
        </nav>
      )}
    </header>
  );
}
