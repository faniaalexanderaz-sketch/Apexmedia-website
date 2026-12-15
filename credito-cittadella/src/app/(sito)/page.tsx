import Link from "next/link";
import { BANCA } from "@data/filiale";
import { CosaDeviFare } from "@/components/home/CosaDeviFare";
import { Hero } from "@/components/home/Hero";
import { Oggi } from "@/components/home/Oggi";
import { ProdottiHome } from "@/components/home/Prodotti";
import { DatiStrutturati } from "@/components/DatiStrutturati";
import { Intro } from "@/components/guscio/Intro";
import { Separatore } from "@/components/segno/Pianta";

export default function Home() {
  return (
    <>
      <Intro />
      <Hero />
      <Oggi />
      <CosaDeviFare />
      <ProdottiHome />

      <div className="contenitore mt-24 md:mt-32">
        <Separatore />
      </div>

      <section aria-labelledby="titolo-visita" className="contenitore griglia mt-20 gap-y-12 md:mt-28">
        <div className="col-span-12 md:col-span-5" data-rivela>
          <p className="occhiello">Prima di venire</p>
          <h2 id="titolo-visita" className="titolo-2 mt-3">
            Una filiale comoda per tutti
          </h2>
          <p className="introduzione mt-6">
            Entrata senza gradini dal portico, sportello ribassato, bagno accessibile. I cani guida sono i benvenuti.
          </p>
          <Link href="/filiale" className="link mt-8 inline-block text-[1.0625rem]">
            Scopri la filiale e i consulenti
          </Link>
        </div>
        <div className="col-span-12 grid gap-px self-start overflow-hidden rounded-[6px] border border-pietra bg-pietra sm:grid-cols-2 md:col-span-6 md:col-start-7">
          <div className="bg-carta p-7" data-rivela>
            <p className="occhiello">Dove siamo</p>
            <p className="mt-3 text-[1.125rem] text-notte">
              {BANCA.indirizzo}
              <br />
              {BANCA.cap} {BANCA.citta}
            </p>
            <Link href="/contatti" className="link mt-4 inline-block">
              Mappa e orari completi
            </Link>
          </div>
          <div className="bg-carta p-7" data-rivela>
            <p className="occhiello text-mattone">Carta persa o rubata?</p>
            <p className="mt-3 text-[1.125rem] text-notte">Bloccala subito, 24 ore su 24:</p>
            <p className="cifre mt-1 font-serif text-[1.7rem] text-notte">{BANCA.bloccoCarte}</p>
            <p className="text-[0.9rem] text-muto">Numero dimostrativo.</p>
          </div>
        </div>
      </section>
      <DatiStrutturati />
    </>
  );
}
