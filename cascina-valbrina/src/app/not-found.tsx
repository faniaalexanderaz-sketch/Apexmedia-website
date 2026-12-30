import Link from "next/link";
import { vinoDa } from "@data/vini";
import { Bottiglia } from "@/components/Bottiglia";

export default function NonTrovata() {
  const v = vinoDa("barbera-d-asti")!;
  return (
    <section className="contenitore grid min-h-[86svh] items-center gap-10 pt-[calc(var(--header)+3rem)] pb-16 md:grid-cols-[auto_1fr] md:gap-16">
      <div className="mx-auto h-72 -rotate-[14deg] opacity-50 md:h-[26rem]" aria-hidden>
        <Bottiglia vino={v} etichetta={false} decorativa subito />
      </div>
      <div className="max-w-[36rem]">
        <h1 className="titolo t-xl">Questa bottiglia è finita</h1>
        <p className="lead mt-5">Errore 404: la pagina che cerchi non c&apos;è, o non c&apos;è più. Le altre bottiglie sono ancora tutte in cantina.</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link href="/shop" className="btn btn-rosso no-underline">
            Vedi i sei vini
          </Link>
          <Link href="/" className="link inline-flex min-h-11 items-center font-medium">
            Torna all&apos;inizio
          </Link>
        </div>
      </div>
    </section>
  );
}
