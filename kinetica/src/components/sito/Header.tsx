"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CORSI } from "@/data/catalogo";
import { prossimaLezione } from "@/lib/repo";
import { useDati } from "@/components/ui/Avvio";
import { Icona } from "@/components/ui/Icona";
import { Logo } from "@/components/ui/Logo";
import { giornoSettimana, NOMI_GIORNI, oggi, piuGiorni } from "@/lib/date";

const VOCI = [
  { href: "#corsi", label: "Corsi" },
  { href: "#orari", label: "Orari" },
  { href: "#prezzi", label: "Prezzi" },
  { href: "#trainer", label: "Trainer" },
];

function BadgeLive() {
  const dati = useDati();
  const [ora, setOra] = useState<Date | null>(null);
  useEffect(() => {
    setOra(new Date());
    const t = setInterval(() => setOra(new Date()), 60000);
    return () => clearInterval(t);
  }, []);
  if (!dati || !ora) return <span className="hidden h-9 w-[300px] xl:block" aria-hidden="true" />;
  const l = prossimaLezione(dati, ora);
  if (!l) return null;
  const liberi = l.capienza - l.iscritti.length;
  const giorno = l.data === oggi() ? "" : l.data === piuGiorni(oggi(), 1) ? "domani " : `${NOMI_GIORNI[giornoSettimana(l.data)].toLowerCase()} `;
  return (
    <a href="#orari" className="hidden items-center gap-2 rounded-full border border-linea-forte px-3 py-1.5 text-[0.84rem] hover:border-grafite xl:inline-flex">
      <span className="punto-vivo" aria-hidden="true" />
      <span>
        Prossimo corso: <strong className="font-semibold">{CORSI[l.corso].nome}</strong> {giorno}alle <span className="num">{l.ora}</span> ·{" "}
        <span className="num">{liberi}</span> {liberi === 1 ? "posto" : "posti"}
      </span>
    </a>
  );
}

export function Header() {
  const [scorso, setScorso] = useState(false);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const f = () => setScorso(window.scrollY > 24);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  return (
    <header className={`sticky top-0 z-50 bg-gesso transition-shadow ${scorso ? "shadow-[0_1px_0_var(--color-linea)]" : ""}`}>
      <div className="mx-auto flex h-[68px] max-w-[1440px] items-center gap-1.5 px-2.5 min-[380px]:gap-2 min-[380px]:px-3 sm:gap-4 sm:px-6 lg:px-10">
        <Link href="/" className="shrink-0 text-[0.82rem] min-[380px]:text-[1.2rem] sm:text-[1.6rem]" aria-label="Kinetica, torna all'inizio">
          <Logo />
        </Link>
        <nav aria-label="Sezioni" className="ml-6 hidden md:block">
          <ul className="flex items-center gap-1">
            {VOCI.map((v) => (
              <li key={v.href}>
                <a href={v.href} className="rounded-full px-3 py-2 text-[0.95rem] font-medium hover:bg-grafite/5">
                  {v.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <BadgeLive />
          <Link href="/accesso" className="btn btn-quieto hidden sm:inline-flex">
            Accedi
          </Link>
          <a href="#prova" className="btn btn-azione px-2.5 text-[0.88rem] min-[380px]:px-4 min-[380px]:text-base sm:px-5">
            Prova gratuita
          </a>
          <button className="btn btn-quieto btn-tondo md:hidden" aria-expanded={menu} aria-controls="menu-mobile" onClick={() => setMenu((m) => !m)} aria-label={menu ? "Chiudi il menu" : "Apri il menu"}>
            <Icona nome={menu ? "chiudi" : "menu"} />
          </button>
        </div>
      </div>
      {menu && (
        <nav id="menu-mobile" aria-label="Sezioni" className="border-t border-linea bg-gesso px-4 pb-5 md:hidden">
          <ul className="py-2">
            {[...VOCI, { href: "/accesso", label: "Accedi all'area clienti" }].map((v) => (
              <li key={v.href}>
                <a href={v.href} onClick={() => setMenu(false)} className="flex min-h-[52px] items-center justify-between border-b border-linea text-[1.15rem] font-medium">
                  {v.label} <Icona nome="destra" size={18} />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
