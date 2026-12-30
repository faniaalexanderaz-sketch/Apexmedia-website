import type { Metadata } from "next";
import { Suspense } from "react";
import { Prenota } from "@/components/visita/Prenota";
import { Eventi } from "@/components/visita/Eventi";
import { DatiEsperienze } from "@/components/DatiStrutturati";
import { CAPIENZA_TURNO } from "@data/esperienze";

export const metadata: Metadata = {
  title: "Visita la cantina: degustazioni, passeggiate, pranzo in vigna",
  description: `Degustazione di 4 vini in cantina da 20 €, passeggiata tra le vigne con degustazione 35 €, pranzo in vigna da maggio a ottobre 65 €. Turni da ${CAPIENZA_TURNO} persone, si prenota online.`,
};

export default function Visita() {
  return (
    <>
      <DatiEsperienze />
      <section className="su-scuro bg-vigna text-carta">
        <div className="contenitore pt-[calc(var(--header)+2.5rem)] pb-12 lg:pt-[calc(var(--header)+4rem)] lg:pb-16">
          <h1 className="titolo t-xxl">Degustazioni</h1>
          <p className="mt-5 max-w-[36rem] text-[1.125rem] leading-normal text-carta/90">
            Si scende nell&apos;infernot e si assaggia in cortile.
{" "}
            Ti accompagna Lucia o suo padre Pietro. Gruppi di {CAPIENZA_TURNO} persone al massimo, scegli il giorno e il turno qui sotto.
          </p>
        </div>
      </section>

      <section id="prenota" className="contenitore scroll-mt-[var(--header)] py-16 md:py-24" aria-label="Prenota una visita">
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <Prenota />
        </Suspense>
      </section>

      <section id="eventi" className="scroll-mt-[var(--header)] border-t border-[var(--linea-forte)] bg-carta-2">
        <div className="contenitore grid gap-12 py-16 md:py-24 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="titolo t-l">Eventi privati e matrimoni</h2>
            <p className="lead mt-4">Il cortile e il prato del noce, solo per voi.</p>
            <p className="mt-5 max-w-[30rem]">
              Fino a 120 persone sedute sotto il portico e sul prato, 40 nella sala delle botti. Cucina di Ines o catering vostro, i nostri vini a prezzo di cantina.
              Da aprile a ottobre, un evento per fine settimana.
            </p>
            <p className="matita mt-4">Rispondiamo entro due giorni lavorativi con date libere e un preventivo.</p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <Eventi />
          </div>
        </div>
      </section>
    </>
  );
}
