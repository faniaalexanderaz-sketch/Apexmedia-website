import Link from "next/link";
import { CoperchioCartone } from "@/components/Cartone";

export default function NonTrovata() {
  return (
    <section data-tinta="pesca" className="bg-[var(--color-pesca)]">
      <div className="contenitore grid min-h-[72vh] items-center gap-8 py-14 md:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="occhiello">Errore 404</p>
          <h1 className="titolo titolo-l mt-2 max-w-[16ch]">Questa pagina è andata in consegna da un&apos;altra parte.</h1>
          <p className="mt-4 max-w-[44ch] text-[var(--color-nero-2)]">Il link è sbagliato o la pagina non esiste più. Le pizze invece sono tutte dove le hai lasciate.</p>
          <div className="mt-7 flex flex-wrap gap-2">
            <Link href="/" className="btn btn-nero">
              Torna alla home
            </Link>
            <Link href="/componi" className="btn btn-crema">
              Componi una pizza
            </Link>
          </div>
        </div>
        <CoperchioCartone nome="Indirizzo sbagliato" className="mx-auto w-[min(320px,80vw)] rotate-6" />
      </div>
    </section>
  );
}
