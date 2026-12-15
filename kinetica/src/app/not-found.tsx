import Link from "next/link";
import { LineeCinetiche } from "@/components/ui/LineeCinetiche";
import { Logo } from "@/components/ui/Logo";

export default function NonTrovata() {
  return (
    <main className="su-cobalto relative grid min-h-dvh overflow-hidden bg-cobalto text-gesso">
      <LineeCinetiche variante="hero" className="linee-hero absolute -right-[15%] bottom-[-10%] w-[80%] opacity-80 lg:w-[50%]" />
      <div className="relative mx-auto flex w-full max-w-[1200px] flex-col px-5 py-8 sm:px-8">
        <Link href="/" className="text-[1.4rem]" aria-label="Kinetica, torna al sito">
          <Logo tono="chiaro" />
        </Link>
        <div className="my-auto py-16">
          <p className="num text-[1rem] font-semibold text-cipria">Errore 404</p>
          <h1 className="titolo mt-4 max-w-[14ch] text-[clamp(2.4rem,7vw,6.5rem)]">Questa pagina ha saltato l&apos;allenamento.</h1>
          <p className="mt-6 max-w-[34rem] text-[1.1rem] text-gesso/85">L&apos;indirizzo non esiste o è stato spostato. Gli orari, i prezzi e la prova gratuita sono tutti al loro posto.</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link href="/" className="btn btn-azione h-14 px-7">
              Torna al sito
            </Link>
            <Link href="/#orari" className="font-semibold underline decoration-2 underline-offset-[6px]">
              Guarda gli orari
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
