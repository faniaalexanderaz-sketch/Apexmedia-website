"use client";

import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { MenuIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { navLinks, site } from "@/data/site";

/** Menu fisso in alto: alto in cima alla pagina, compatto mentre scorri. */
export function Nav() {
  const [open, setOpen] = useState(false);
  const [compatto, setCompatto] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const leggi = () => setCompatto(window.scrollY > 40);
    leggi();
    window.addEventListener("scroll", leggi, { passive: true });
    return () => window.removeEventListener("scroll", leggi);
  }, []);

  // Menu del telefono: la pagina sotto sta ferma, Tab resta dentro, Esc chiude e torna al bottone
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    html.style.overflow = "hidden";
    const toggle = toggleRef.current;
    const voci = () => [toggle, ...(panelRef.current?.querySelectorAll<HTMLElement>("a[href]") ?? [])].filter(Boolean) as HTMLElement[];
    voci()[1]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle?.focus();
      }
      if (e.key !== "Tab") return;
      const v = voci();
      const [prima, ultima] = [v[0], v[v.length - 1]];
      if (document.activeElement === (e.shiftKey ? prima : ultima)) {
        e.preventDefault();
        (e.shiftKey ? ultima : prima).focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const chiudi = () => setOpen(false);
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 bg-carta transition-shadow duration-200 data-compatto:shadow-[0_1.5px_0_var(--ink)]" data-nav data-compatto={compatto || open || undefined}>
        <div className={`mx-auto flex w-full max-w-[1480px] items-center justify-between gap-4 px-5 transition-[height] duration-200 sm:px-8 lg:px-12 ${compatto ? "h-[60px]" : "h-[var(--nav-alta)]"}`}>
          <Logo />
          <div className="flex items-center gap-9">
            <nav aria-label="Sezioni del sito" className="hidden lg:block">
              <ul className="flex items-center gap-8">
                {navLinks.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="inline-flex min-h-11 items-center text-[17px] font-semibold decoration-2 underline-offset-[7px] hover:underline">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <Button href="/#videochiamata" size="sm" className="hidden! sm:inline-flex!" data-track="click_cta" data-track-posizione="nav">
              Prenota la videochiamata
            </Button>
            <button
              ref={toggleRef}
              type="button"
              className="-mr-3 inline-flex size-12 items-center justify-center lg:hidden"
              aria-expanded={open}
              aria-controls="menu-mobile"
              aria-label={open ? "Chiudi il menu" : "Apri il menu"}
              onClick={() => setOpen((v) => !v)}
            >
              <MenuIcon open={open} />
            </button>
          </div>
        </div>
      </header>
      <div
        ref={panelRef}
        id="menu-mobile"
        hidden={!open}
        className={`fixed inset-x-0 bottom-0 z-40 flex flex-col overflow-y-auto bg-carta px-5 pb-8 pt-4 sm:px-8 lg:hidden ${compatto ? "top-[60px]" : "top-[var(--nav-alta)]"}`}
      >
        <nav aria-label="Sezioni del sito">
          <ul>
            {navLinks.map((l) => (
              <li key={l.href} className="border-b-[1.5px] border-ink">
                <a href={l.href} onClick={chiudi} className="h-display block py-4 text-[46px]">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-auto grid gap-3 pt-8">
          <Button href="/#videochiamata" size="lg" onClick={chiudi} data-track="click_cta" data-track-posizione="menu">
            Prenota la videochiamata
          </Button>
          <a href={site.whatsappUrl} className="inline-flex min-h-12 items-center justify-center gap-2 text-[17px] font-semibold" data-scelta-contatto data-track="click_cta" data-track-posizione="menu">
            <WhatsAppIcon /> {site.whatsappDisplay}
          </a>
        </div>
      </div>
    </>
  );
}
