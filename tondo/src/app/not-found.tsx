import Link from "next/link";
import { CoperchioCartone } from "@/components/Cartone";

export default function NonTrovata() {
  return (
    <section className="taglia bg-[var(--color-giallo)]">
      <div className="contenitore grid min-h-[calc(100dvh-60px)] items-center gap-8 py-14 md:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="prezzo">Errore 404</p>
          <h1 className="titolo titolo-l mt-2 max-w-[14ch]">Questa pagina è stata consegnata altrove</h1>
          <p className="mt-4 max-w-[44ch] text-[var(--color-nero-2)]">Il link è sbagliato o la pagina non esiste più. Le pizze invece sono tutte dove le hai lasciate.</p>
          <div className="mt-7 flex flex-wrap gap-2">
            <Link href="/" className="btn btn-nero">
              Torna alla home
            </Link>
            <Link href="/componi" className="btn btn-chiaro">
              Componi una pizza
            </Link>
          </div>
        </div>
        <CoperchioCartone nome="Indirizzo sbagliato" className="-mr-10 ml-auto w-[min(440px,92vw)] rotate-6" />
      </div>
    </section>
  );
}
