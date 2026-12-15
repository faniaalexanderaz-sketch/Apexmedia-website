import Link from "next/link";
import { LOCALE } from "@/data/locale";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer data-tinta="nero" className="su-scuro bg-[var(--color-nero)] text-[var(--color-crema)]">
      <div className="contenitore grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="text-[3.4rem] md:text-[4.6rem]">
            <Logo grande />
          </p>
          <p className="mt-3 max-w-[36ch] text-[#D8D2C8]">Pizza contemporanea, impasto a 72 ore. Asporto e consegna ad Alessandria, da martedì a domenica.</p>
        </div>
        <nav aria-label="Piè di pagina">
          <p className="occhiello mb-3 text-[#D8D2C8]">Ordina</p>
          <ul className="space-y-1">
            {[
              ["/componi", "Componi la tua"],
              ["/#menu", "Menu"],
              ["/ordini", "I miei ordini"],
              ["/fedelta", "Tessera fedeltà"],
            ].map(([h, t]) => (
              <li key={h}>
                <Link href={h} className="inline-flex min-h-12 min-w-12 items-center hover:underline">
                  {t}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="occhiello mb-3 text-[#D8D2C8]">Tondo</p>
          <p>
            {LOCALE.indirizzo}
            <br />
            {LOCALE.cap} {LOCALE.citta}
            <br />
            <a href={LOCALE.telefonoHref} className="inline-flex min-h-12 items-center underline underline-offset-4">
              {LOCALE.telefono}
            </a>
          </p>
        </div>
      </div>
      <div className="border-t border-white/15">
        <p className="contenitore py-5 pb-24 text-[0.9rem] text-[#D8D2C8] md:pb-5 md:pl-24">
          <strong className="text-[var(--color-crema)]">Demo realizzata da Apex Media. Attività non reale:</strong> nomi, prezzi, indirizzo e telefono sono inventati, gli ordini non arrivano a nessuno.
        </p>
      </div>
    </footer>
  );
}
