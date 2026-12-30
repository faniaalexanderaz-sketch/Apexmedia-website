import Link from "next/link";
import Logo from "./Logo";
import StatoApertura from "./StatoApertura";

const VOCI = [
  { href: "/#listino", testo: "Listino" },
  { href: "/#segui", testo: "Segui la tua auto" },
  { href: "/#metodo", testo: "Come lavoriamo" },
  { href: "/#dove", testo: "Orari e mappa" },
];

/** Una sola barra in alto. `sigla`: logo ridotto alle iniziali (in home il nome è già il titolo). `cta`: mostra il tasto del preventivo (in home sta nell'apertura, qui resta di contorno). */
export default function Header({ cta = true, sigla = false }: { cta?: boolean; sigla?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--filo)] bg-cemento">
      <div className="flex h-[var(--header)] items-center gap-4 px-[var(--margine)]">
        <Logo sigla={sigla} />
        <nav aria-label="Principale" className="ml-auto hidden xl:block">
          <ul className="flex items-center">
            {VOCI.map((v) => (
              <li key={v.href}>
                <Link href={v.href} className="flex min-h-11 items-center whitespace-nowrap px-3 text-[15px] font-semibold underline-offset-4 hover:underline">
                  {v.testo}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto whitespace-nowrap xl:ml-2">
          <StatoApertura />
        </div>
        {cta ? (
          <Link href="/preventivo" className="btn btn-linea btn-piccolo hidden whitespace-nowrap sm:inline-flex">
            Preventivo in 1 minuto
          </Link>
        ) : null}
      </div>
    </header>
  );
}
