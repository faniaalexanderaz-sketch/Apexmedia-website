import Link from "next/link";
import { Pianta } from "@/components/segno/Pianta";
import { Logo } from "@/components/segno/Logo";

export default function NonTrovata() {
  return (
    <main id="contenuto" className="relative min-h-[100dvh] overflow-hidden">
      <div className="contenitore py-6">
        <Link href="/" aria-label="Credito Cittadella: pagina iniziale">
          <Logo />
        </Link>
      </div>
      <Pianta className="pointer-events-none absolute top-1/2 right-[-10rem] h-[42rem] w-[42rem] -translate-y-1/2 text-ottone opacity-40" />
      <section className="contenitore relative py-20 md:py-28">
        <p className="occhiello">Errore 404</p>
        <h1 className="display mt-5 max-w-[14ch]">Questo sportello è chiuso</h1>
        <p className="introduzione mt-6">La pagina che cerchi non c&apos;è o è stata spostata. Da qui puoi fare tutto il resto.</p>
        <ul className="mt-10 flex flex-wrap gap-4">
          <li>
            <Link href="/" className="btn btn-primario">
              Torna alla pagina iniziale
            </Link>
          </li>
          <li>
            <Link href="/prenota" className="btn btn-secondario">
              Prenota un appuntamento
            </Link>
          </li>
        </ul>
      </section>
    </main>
  );
}
