import type { Metadata } from "next";
import Link from "next/link";
import { Icona } from "@/components/ui/Icona";
import { LineeCinetiche } from "@/components/ui/LineeCinetiche";
import { Logo } from "@/components/ui/Logo";

export const metadata: Metadata = { title: "Accesso dimostrativo", robots: { index: false, follow: false } };

export default function Accesso() {
  return (
    <main className="su-cobalto relative grid min-h-dvh overflow-hidden bg-cobalto text-gesso">
      <LineeCinetiche variante="hero" className="linee-hero absolute -right-[20%] bottom-[-10%] w-[90%] opacity-70 lg:w-[55%]" />
      <div className="relative mx-auto flex w-full max-w-[1100px] flex-col px-5 py-8 sm:px-8">
        <Link href="/" className="text-[1.4rem]" aria-label="Torna al sito di Kinetica">
          <Logo tono="chiaro" />
        </Link>
        <div className="my-auto py-12">
          <p className="inline-flex items-center gap-2 rounded-full bg-gesso/15 px-3 py-1.5 text-[0.85rem] font-semibold">
            <span className="h-2 w-2 rounded-full bg-arancio" aria-hidden="true" /> Accesso dimostrativo
          </p>
          <h1 className="titolo mt-6 text-[clamp(2.2rem,6vw,5rem)]">Da che parte vuoi guardare?</h1>
          <p className="mt-4 max-w-[38rem] text-[1.1rem] text-gesso/85">
            Nessuna password: i dati sono finti e restano nel tuo browser. Quello che fai da una parte si vede subito dall&apos;altra.
          </p>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <Link href="/area" className="group flex min-h-[180px] flex-col justify-between rounded-[var(--radius-l)] bg-gesso p-6 text-grafite transition-transform hover:-translate-y-1">
              <span className="flex items-center justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-cobalto text-gesso">
                  <Icona nome="utente" size={24} />
                </span>
                <Icona nome="freccia" size={26} className="transition-transform group-hover:translate-x-1" />
              </span>
              <span>
                <span className="titolo-m block text-[1.7rem]">Entra come cliente (demo)</span>
                <span className="mt-1 block text-grafite-2">Prenoti i corsi, vedi l&apos;abbonamento e il QR per entrare. Fatta per il telefono.</span>
              </span>
            </Link>
            <Link href="/gestionale" className="group flex min-h-[180px] flex-col justify-between rounded-[var(--radius-l)] bg-cipria p-6 text-grafite transition-transform hover:-translate-y-1">
              <span className="flex items-center justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-grafite text-gesso">
                  <Icona nome="dashboard" size={24} />
                </span>
                <Icona nome="freccia" size={26} className="transition-transform group-hover:translate-x-1" />
              </span>
              <span>
                <span className="titolo-m block text-[1.7rem]">Entra come titolare (demo)</span>
                <span className="mt-1 block text-grafite-2">Contatti in arrivo, iscritti, calendario e incassi. Il gestionale dello studio.</span>
              </span>
            </Link>
          </div>
        </div>
        <p className="text-[0.88rem] text-gesso/75">Demo realizzata da Apex Media. Attività non reale.</p>
      </div>
    </main>
  );
}
