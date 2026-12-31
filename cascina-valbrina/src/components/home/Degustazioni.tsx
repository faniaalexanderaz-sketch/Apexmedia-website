import Image from "next/image";
import Link from "next/link";
import { CAPIENZA_TURNO, ESPERIENZE } from "@data/esperienze";
import { euro } from "@/lib/soldi";

const ore = (m: number) => (m < 120 ? `${m} minuti` : `${m / 60} ore`);

/** Le tre visite su verde vigna: una foto della cantina e tre righe con durata, turni e prezzo. */
export function Degustazioni() {
  return (
    <section id="degustazioni" aria-labelledby="degustazioni-titolo" className="su-scuro bg-vigna text-carta">
      <div className="contenitore sezione grid gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <h2 id="degustazioni-titolo" className="titolo t-xl">
            Si assaggia in cantina
          </h2>
          <p className="mt-5 max-w-[29rem] text-[1.0625rem] leading-normal text-carta/90 lg:text-[1.1875rem]">
            Turni di {CAPIENZA_TURNO} persone al massimo, con Lucia o con suo padre Pietro. Dal martedì alla domenica, in italiano o in inglese.
          </p>
          <Link href="/visita" className="btn btn-carta mt-7 no-underline">
            Prenota una degustazione
          </Link>
          <figure className="mt-10 max-lg:-mx-[var(--margine)]">
            <div className="foto aspect-[16/10]">
              <Image src="/foto/cantina.jpg" alt="Botti e bottiglie nella cantina in pietra, sotto la casa" fill sizes="(min-width: 1024px) 40vw, 100vw" quality={70} />
            </div>
            <figcaption className="mt-2 text-[0.875rem] text-carta/80 max-lg:px-[var(--margine)]">L&apos;infernot, scavato a mano nella pietra da cantoni: 13 °C tutto l&apos;anno.</figcaption>
          </figure>
        </div>

        <ul className="border-t border-carta lg:col-span-6 lg:col-start-7 lg:self-end">
          {ESPERIENZE.map((e) => (
            <li key={e.slug} className="border-b border-carta/45">
              <Link href={`/visita?esperienza=${e.slug}`} className="group grid grid-cols-[1fr_auto] gap-x-5 gap-y-2 py-6 no-underline">
                <h3 className="titolo t-m">{e.nome}</h3>
                <p className="num row-span-2 text-right text-[1.625rem] leading-none font-medium whitespace-nowrap">
                  {euro(e.prezzo, false)}
                  <span className="mt-1 block text-[0.8125rem] font-normal text-carta/80">a persona</span>
                </p>
                <p className="num text-[0.9375rem] text-carta/80">
                  {ore(e.durata)} · {e.turni.length > 1 ? "turni alle" : "alle"} {e.turni.join(", ")}
                </p>
                <ul className="col-span-2 mt-1 space-y-1 text-[0.9375rem] text-carta/90">
                  {e.cosa.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
                <p className="col-span-2 text-[0.875rem] text-tufo">{e.nota}</p>
                <span className="link col-span-2 mt-1 text-[0.9375rem] font-medium">Scegli la data</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
