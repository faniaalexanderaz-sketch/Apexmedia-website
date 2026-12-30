import Link from "next/link";
import { LOCALE } from "@/data/locale";
import { Logo } from "./Logo";

const LINK = [
  ["/#menu", "Menu"],
  ["/componi", "Componi la tua"],
  ["/ordini", "I miei ordini"],
  ["/fedelta", "Tessera"],
];

export function Footer() {
  return (
    <footer className="su-scuro bg-[var(--color-nero)] text-[var(--color-carta)]">
      <div className="contenitore grid gap-8 py-12 md:grid-cols-[1.3fr_1fr_1fr] md:py-14">
        <div>
          <p className="text-[3.2rem] md:text-[4.4rem]">
            <Logo chiaro />
          </p>
          <p className="mt-4 max-w-[34ch] text-[#d9d4c8]">
            Pizza d&apos;asporto e a domicilio, impasto a 72 ore. Da martedì a domenica dalle 18:30.
          </p>
        </div>
        <nav aria-label="Piè di pagina">
          <ul>
            {LINK.map(([h, t]) => (
              <li key={h}>
                <Link href={h} className="inline-flex min-h-11 items-center font-bold underline-offset-4 hover:underline">
                  {t}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="leading-relaxed">
          {LOCALE.indirizzo}
          <br />
          {LOCALE.cap} {LOCALE.citta}
          <br />
          <a href={LOCALE.telefonoHref} className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">
            {LOCALE.telefono}
          </a>
        </p>
      </div>
      <div className="border-t border-white/20">
        <p className="contenitore py-5 pb-24 text-[0.9rem] text-[#d9d4c8] md:pb-6 md:pl-44">
          <strong className="text-[var(--color-carta)]">Demo realizzata da Apex Media. Attività non reale:</strong> nomi, prezzi, indirizzo e telefono sono inventati, gli ordini non
          arrivano a nessuno.
        </p>
      </div>
    </footer>
  );
}
