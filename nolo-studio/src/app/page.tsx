import Barre from "@/components/Barre";
import Movimento from "@/components/Movimento";
import { ModuloPigro } from "@/components/Pigri";
import DatiStrutturati from "@/components/DatiStrutturati";
import Titolo from "@/components/Titolo";
import { ANTICIPO } from "@/lib/offerta";
import Hero from "@/components/sezioni/Hero";
import Pacchetti from "@/components/sezioni/Pacchetti";
import { Chi, Chiusura, ComeFunziona, Confronto, Domande, Lavori, PiePagina, Problema } from "@/components/sezioni/Sezioni";

export default function Home() {
  return (
    <>
      <Barre />
      <main id="contenuto">
        <Hero />
        <Problema />
        <section id="pacchetti" className="sezione overflow-hidden" aria-labelledby="pacchetti-t">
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
        <Confronto />
        <Chi />
        <Domande />
        <Chiusura />
      </main>
      <PiePagina />
      <ModuloPigro />
      <Movimento />
      <DatiStrutturati />
    </>
  );
}
