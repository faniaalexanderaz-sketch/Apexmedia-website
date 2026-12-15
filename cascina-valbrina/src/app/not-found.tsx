import Link from "next/link";
import { VINI } from "@data/vini";
import { Bottiglia } from "@/components/Bottiglia";

export default function NonTrovata() {
  const v = VINI[1];
  return (
    <section className="contenitore grid min-h-[86svh] items-center gap-10 pt-[calc(var(--header)+3rem)] pb-16 md:grid-cols-[auto_1fr]">
      <div className="relative mx-auto w-28 md:w-36" aria-hidden>
        <Bottiglia vino={v} id="vuota" className="h-auto w-full opacity-40" />
        <span className="absolute inset-x-0 top-[40%] -rotate-12 text-center font-[family-name:var(--f-titolo)] text-[1.1rem] italic text-rosso">vuota</span>
      </div>
      <div className="max-w-[36rem]">
        <p className="occhiello text-rosso">Errore 404</p>
        <h1 className="titolo t-xl mt-5">
          Questa bottiglia <span className="corsivo">è finita.</span>
        </h1>
        <p className="lead mt-5">La pagina che cerchi non c&apos;è, o non c&apos;è più. Le altre sono ancora tutte in cantina.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/shop" className="btn btn-rosso">
            Vedi i vini
          </Link>
          <Link href="/" className="btn btn-linea">
            Torna alla cascina
          </Link>
        </div>
      </div>
    </section>
  );
}
