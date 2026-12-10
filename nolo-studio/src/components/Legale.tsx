import Link from "next/link";
import Logo from "./Logo";
import { PiePagina } from "./sezioni/Sezioni";

export default function Legale({ titolo, aggiornato, children }: { titolo: string; aggiornato: string; children: React.ReactNode }) {
  return (
    <>
      <header className="wrap flex h-[var(--barra)] items-center">
        <Link href="/" aria-label="Nolo Studio, torna alla home">
          <Logo className="w-[110px]" id="argento-legale" />
        </Link>
      </header>
      <main id="contenuto" className="wrap max-w-[780px] pb-24 pt-10 md:pt-16">
        <p className="etichetta sinistra">Bozza</p>
        <h1 className="titolo mt-4 text-[clamp(44px,9vw,80px)]">{titolo}</h1>
        <p className="mt-4 text-cenere">Ultimo aggiornamento: {aggiornato}</p>
        <div className="legale mt-10 flex flex-col gap-5 text-[17px] leading-relaxed text-white/85">{children}</div>
      </main>
      <PiePagina />
    </>
  );
}
