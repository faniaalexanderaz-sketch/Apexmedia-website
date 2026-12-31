"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { contaPezzi } from "@/lib/carrello";
import { useIdratato, useTondo } from "@/lib/store";
import { IcoCartone } from "./Icone";
import { Logo } from "./Logo";
import { StatoForno } from "./StatoForno";

const VOCI = [
  { href: "/#menu", label: "Menu", telefono: true },
  { href: "/componi", label: "Componi", telefono: true },
  { href: "/fedelta", label: "Tessera", telefono: false },
  { href: "/#dove", label: "Orari", telefono: false },
];

export function Header() {
  const percorso = usePathname();
  const pronto = useIdratato((s) => s.pronto);
  const righe = useTondo((s) => s.righe);
  const apri = useTondo((s) => s.apriCassetto);
  const n = pronto ? contaPezzi(righe) : 0;

  return (
    <header className="sticky top-0 z-40 bg-[var(--color-giallo)] text-[var(--color-nero)]">
      <a href="#contenuto" className="salta">
        Vai al contenuto
      </a>
      <div className="contenitore flex h-[60px] items-center gap-2 md:gap-6">
        <Link href="/" className="inline-flex min-h-11 items-center text-[1.75rem] md:text-[2rem]" aria-label="Tondo, torna alla home">
          <Logo />
        </Link>

        <nav aria-label="Principale" className="ml-auto md:ml-2">
          <ul className="flex items-center">
            {VOCI.map((v) => {
              const attiva = v.href === percorso;
              return (
                <li key={v.href} className={v.telefono ? "" : "hidden md:block"}>
                  <Link
                    href={v.href}
                    aria-current={attiva ? "page" : undefined}
                    className={`inline-flex min-h-11 items-center px-2.5 font-bold underline-offset-[6px] hover:underline md:px-3.5 ${attiva ? "underline decoration-[3px]" : "decoration-2"}`}
                  >
                    {v.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-4 md:ml-auto">
          <span className="hidden lg:inline-flex">
            <StatoForno />
          </span>
          <button
            type="button"
            onClick={() => apri(true)}
            className="inline-flex h-11 items-center gap-2 rounded-[4px] bg-[var(--color-nero)] pr-1.5 pl-3 font-bold text-[var(--color-carta)] transition-transform active:translate-y-0.5"
            aria-label={n ? `Apri il cartone, ${n} ${n === 1 ? "prodotto" : "prodotti"}` : "Apri il cartone, è vuoto"}
          >
            <IcoCartone size={22} />
            <span className="hidden md:inline">Cartone</span>
            <span
              className={`prezzo grid h-8 min-w-8 place-items-center rounded-[3px] px-1.5 text-[0.95rem] ${n ? "bg-[var(--color-giallo)] text-[var(--color-nero)]" : "bg-white/15"}`}
              aria-hidden="true"
            >
              {n}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
