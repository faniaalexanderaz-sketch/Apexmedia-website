import Link from "next/link";
import Logo from "./Logo";
import StatoApertura from "./StatoApertura";
import IndicatoreTav from "./IndicatoreTav";

const VOCI = [
  { href: "/#listino", testo: "Listino" },
  { href: "/#metodo", testo: "Come lavoriamo" },
  { href: "/#info", testo: "Orari" },
  { href: "/stato", testo: "Segui la tua auto" },
];

export default function Header({ tav = false, cta = true }: { tav?: boolean; cta?: boolean }) {
  return (
    <header id="testata" data-tav="01" className="sticky top-0 z-40 border-b-[1.5px] border-nero bg-carta">
      <div className="flex h-16 items-center gap-3 px-[var(--margine)]">
        <Logo />
        <div className="hidden md:block">
          <StatoApertura compatto />
        </div>
        <nav aria-label="Principale" className="ml-auto hidden lg:block">
          <ul className="flex items-center">
            {VOCI.map((v) => (
              <li key={v.href}>
                <Link href={v.href} className="t-etichetta flex min-h-11 items-center px-3 !text-[14px] underline-offset-4 hover:underline">
                  {v.testo}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {tav ? <IndicatoreTav /> : null}
        {cta ? (
          <Link href="/preventivo" className="btn btn-giallo btn-piccolo ml-auto whitespace-nowrap lg:ml-2">
            <span className="sm:hidden">Preventivo</span>
            <span className="hidden sm:inline">Preventivo in 1 minuto</span>
          </Link>
        ) : (
          <span className="ml-auto lg:hidden" />
        )}
      </div>
      <div className="flex items-center gap-2 border-t border-[var(--filo)] px-[var(--margine)] py-1.5 md:hidden">
        <StatoApertura />
      </div>
    </header>
  );
}
