"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { List, ShoppingBagOpen, X } from "@phosphor-icons/react";
import { Logo } from "./Logo";
import { useIdratato, useNegozio } from "@/lib/store";
import { bottiglieTotali } from "@/lib/carrello";

const VOCI = [
  { href: "/#origini", nome: "Origini" },
  { href: "/#vigneti", nome: "Vigneti" },
  { href: "/#vini", nome: "Vini" },
  { href: "/visita", nome: "Visita la cantina" },
  { href: "/shop", nome: "Shop" },
];

export function Header() {
  const path = usePathname();
  const suFoto = path === "/";
  const [scuro, setScuro] = useState(suFoto);
  const [menu, setMenu] = useState(false);
  const righe = useNegozio((s) => s.righe);
  const apri = useNegozio((s) => s.apriCarrello);
  const pronto = useIdratato((s) => s.pronto);
  const n = pronto ? bottiglieTotali(righe) : 0;
  const bottoneMenu = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!suFoto) {
      setScuro(false);
      return;
    }
    const su = () => setScuro(window.scrollY < window.innerHeight * 0.82);
    su();
    window.addEventListener("scroll", su, { passive: true });
    return () => window.removeEventListener("scroll", su);
  }, [suFoto]);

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

  const sopraFoto = scuro && !menu;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,color,border-color] duration-300 ${
        sopraFoto ? "su-scuro border-b border-transparent text-carta" : "border-b border-[var(--linea)] bg-carta/95 text-inchiostro backdrop-blur-[2px]"
      }`}
    >
      <a href="#contenuto" className="salta">
        Vai al contenuto
      </a>
      <div className="contenitore flex h-[var(--header)] items-center justify-between gap-4">
        <Link href="/" className="rounded-sm no-underline" aria-label="Cascina Valbrina, torna all'inizio">
          <Logo />
        </Link>

        <nav aria-label="Principale" className="hidden lg:block">
          <ul className="flex items-center gap-7 text-[0.9375rem]">
            {VOCI.map((v) => (
              <li key={v.href}>
                <Link
                  href={v.href}
                  className="link py-3"
                  style={{ textDecorationColor: "transparent" }}
                  aria-current={path === v.href ? "page" : undefined}
                >
                  {v.nome}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/visita" className={`btn btn-piccolo hidden sm:inline-flex ${sopraFoto ? "btn-carta" : "btn-rosso"}`}>
            Prenota una degustazione
          </Link>
          <button
            type="button"
            id="icona-carrello"
            onClick={() => apri(true)}
            className={`btn-icona relative ${sopraFoto ? "border-carta/50 hover:bg-carta/10" : ""}`}
            aria-label={n ? `Carrello, ${n} ${n === 1 ? "bottiglia" : "bottiglie"}` : "Carrello, vuoto"}
          >
            <ShoppingBagOpen size={22} weight="light" aria-hidden />
            {n > 0 && (
              <span className="num absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-rosso px-1 text-[0.6875rem] font-semibold text-carta" aria-hidden>
                {n}
              </span>
            )}
          </button>
          <button
            ref={bottoneMenu}
            type="button"
            onClick={() => setMenu((v) => !v)}
            className={`btn-icona lg:hidden ${sopraFoto ? "border-carta/50 hover:bg-carta/10" : ""}`}
            aria-expanded={menu}
            aria-controls="menu-mobile"
            aria-label={menu ? "Chiudi il menu" : "Apri il menu"}
          >
            {menu ? <X size={22} weight="light" aria-hidden /> : <List size={22} weight="light" aria-hidden />}
          </button>
        </div>
      </div>

      {menu && (
        <nav id="menu-mobile" aria-label="Menu" className="fixed inset-x-0 top-[var(--header)] bottom-0 overflow-y-auto bg-carta px-[var(--margine)] pt-6 pb-12 lg:hidden">
          <ul className="divide-y divide-[var(--linea)] border-y border-[var(--linea)]">
            {VOCI.map((v) => (
              <li key={v.href}>
                <Link href={v.href} onClick={() => setMenu(false)} className="titolo t-m flex min-h-16 items-center no-underline">
                  {v.nome}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/wine-club" onClick={() => setMenu(false)} className="titolo t-m flex min-h-16 items-center no-underline">
                Wine club
              </Link>
            </li>
          </ul>
          <Link href="/visita" onClick={() => setMenu(false)} className="btn btn-rosso mt-8 w-full">
            Prenota una degustazione
          </Link>
          <p className="matita mt-6">Aperti dal martedì alla domenica.</p>
        </nav>
      )}
    </header>
  );
}
