import Barre from "@/components/Barre";
import Movimento from "@/components/Movimento";
import { ModuloPigro, PremiumPigro } from "@/components/Pigri";
import DatiStrutturati from "@/components/DatiStrutturati";
import Titolo from "@/components/Titolo";
import { ANTICIPO, CALCOLATORE } from "@/lib/offerta";
import Hero from "@/components/sezioni/Hero";
import Scritta from "@/components/effetti/Scritta";
import Calcolatore from "@/components/sezioni/Calcolatore";
import Problema from "@/components/sezioni/Problema";
import Pacchetti from "@/components/sezioni/Pacchetti";
import ComeFunziona from "@/components/sezioni/ComeFunziona";
import Lavori from "@/components/sezioni/Lavori";
import Inclusi from "@/components/sezioni/Inclusi";
import Confronto from "@/components/sezioni/Confronto";
import Domande from "@/components/sezioni/Domande";
import { Chi, Chiusura, PiePagina } from "@/components/sezioni/Sezioni";

export default function Home() {
  return (
    <>
      <Barre />
      <main id="contenuto">
        <Hero />
        <Scritta />
        <section id="calcolatore" className="sezione sezione-calda" aria-labelledby="calcolatore-t">
          <div className="bagliore right-[-20%] top-[10%] h-[500px] w-[500px] opacity-35" />
          <div className="wrap relative">
            <div className="flex flex-col items-center text-center">
              <p className="etichetta">{CALCOLATORE.occhiello}</p>
              <Titolo id="calcolatore-t" righe={CALCOLATORE.titolo} className="mt-5 text-[clamp(48px,12vw,120px)]" />
              <p className="mt-5 max-w-[36ch] text-[19px] text-cenere" data-sale>
                {CALCOLATORE.sotto}
              </p>
            </div>
            <div className="mt-12">
              <Calcolatore />
            </div>
          </div>
        </section>
        <Problema />
        <section id="pacchetti" className="sezione pigra overflow-hidden" aria-labelledby="pacchetti-t">
          <div className="bagliore left-1/2 top-[30%] h-[600px] w-[900px] max-w-[140vw] -translate-x-1/2 opacity-40" />
          <div className="wrap relative flex flex-col items-center text-center">
            <p className="etichetta">I 3 pacchetti</p>
            <Titolo
              id="pacchetti-t"
              righe={[{ t: "Scegli." }, { t: `Parti con ${ANTICIPO} €.`, rosso: `${ANTICIPO} €`, larga: true }, { t: "Paga piano.", corsivo: true }]}
              className="mt-5 text-[clamp(44px,11vw,112px)]"
            />
          </div>
          <div className="relative mt-12">
            <Pacchetti />
          </div>
        </section>
        <ComeFunziona />
        <Lavori />
        <Inclusi />
        <Confronto />
        <Chi />
        <Domande />
        <Chiusura />
      </main>
      <PiePagina />
      <ModuloPigro />
      <PremiumPigro />
      <Movimento />
      <DatiStrutturati />
    </>
  );
}
