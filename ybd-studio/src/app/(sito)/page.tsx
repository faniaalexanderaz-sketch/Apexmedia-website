import Link from "next/link";
import Apertura from "@/components/Apertura";
import Fiducia from "@/components/Fiducia";
import Calcolatore from "@/components/Calcolatore";
import Prezzi from "@/components/Prezzi";
import Domande from "@/components/Domande";
import BottoneCheckout from "@/components/BottoneCheckout";
import { DomandeLd, Offerte } from "@/components/DatiStrutturati";
import Montaggio from "@/components/montaggio/Montaggio";
import Monitor from "@/components/montaggio/Monitor";
import Lavori from "@/components/montaggio/Lavori";
import Coda from "@/components/montaggio/Coda";
import Nodi from "@/components/montaggio/Nodi";
import Effetti from "@/components/montaggio/Effetti";
import { GARANZIA, postiFondatori } from "@/lib/offerta";

/** Intestazione di sezione: etichetta tecnica + titolo che entra "tagliato". */
function Testa({ codice, titolo, sotto, chiara = false }: { codice: string; titolo: string; sotto?: string; chiara?: boolean }) {
  return (
    <div className="mb-10 grid gap-4 md:grid-cols-[180px_1fr] md:gap-8">
      <p className={`etichetta pt-3 ${chiara ? "text-grafite" : "text-lime"}`}>{codice}</p>
      <div>
        <h2 data-taglio className="titolo max-w-[18ch] text-[clamp(38px,5.4vw,76px)]">
          {titolo}
        </h2>
        {sotto ? <p className={`mt-5 max-w-[54ch] text-[18px] md:text-[19px] ${chiara ? "text-grafite" : "text-fumo"}`}>{sotto}</p> : null}
      </div>
    </div>
  );
}

export default function Home() {
  const posti = postiFondatori();
  return (
    <Montaggio>
      <Apertura />
      <Offerte />
      <DomandeLd />
      {/* la barra del tempo fissa copre il fondo del footer: si lascia spazio */}
      <style>{`footer{padding-bottom:110px!important}@media(min-width:1024px){footer{padding-bottom:84px!important}}`}</style>

      {/* 00 · APERTURA */}
      <section id="inizio" data-capitolo="Inizio" className="griglia relative -mt-[68px] pt-[68px]">
        <div className="wrap grid min-h-[calc(100svh-68px)] grid-cols-[minmax(0,1fr)] items-center gap-10 py-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-14">
          <div>
            <p data-taglio="subito" className="etichetta inline-flex items-center gap-3 text-lime">
              <span className="rec lampeggia" aria-hidden /> Video animati in abbonamento
            </p>
            <h1 className="titolo mt-6 text-[clamp(46px,7vw,104px)]">
              <span data-taglio="subito" data-ritardo="0.05" className="block">
                Video che fermano
              </span>
              <span data-taglio="subito" data-ritardo="0.15" className="block">
                il pollice.
              </span>
              <span data-taglio="subito" data-ritardo="0.25" className="block text-lime">
                48 ore. Prezzo fisso.
              </span>
            </h1>
            <p className="mt-7 max-w-[46ch] text-[18px] text-fumo md:text-[20px]">
              Reels, TikTok, Shorts e annunci per negozi, locali, app e professionisti. Mandi la richiesta, il video arriva
              montato in 48 ore. Revisioni illimitate, un canone al mese.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/prova" className="btn btn-lime !min-h-14 !px-7 !text-[17px]">
                Prova il primo video a 49 € <span className="freccia" aria-hidden>→</span>
              </Link>
              <Link href="/prezzi" className="btn btn-linea !min-h-14 !px-7 !text-[17px]">
                Guarda i prezzi
              </Link>
            </div>
            <Fiducia className="mt-9 text-panna/90" />
          </div>
          <div className="mx-auto w-full max-w-[460px] lg:max-w-none">
            <Monitor />
          </div>
        </div>
      </section>

      {/* 01 · LAVORI: la timeline */}
      <section id="lavori" data-capitolo="Lavori" className="sezione">
        <div className="wrap">
          <Testa
            codice="01 · Sequenza"
            titolo="I nostri video, montati in fila."
            sotto="Ristoranti, parrucchieri, negozi, app. Ogni clip è un lavoro vero: tocca e guardalo intero, con l'audio."
          />
        </div>
        <div className="mx-auto w-[min(1480px,100%-32px)] md:w-[min(1480px,100%-64px)]">
          <Lavori />
        </div>
        <div className="wrap mt-6">
          <Link href="/portfolio" className="link font-semibold text-lime">
            Tutto il portfolio, diviso per settore
          </Link>
        </div>
      </section>

      {/* 02 · CONFRONTO */}
      <section id="confronto" data-capitolo="Confronto" className="sezione">
        <div className="wrap">
          <Testa
            codice="02 · Render"
            titolo="Un videomaker costa 400-800 € a video. E ci mette settimane."
            sotto="Con YBD Studio paghi un canone fisso e i video arrivano ogni settimana. Scorri e guarda chi finisce prima."
          />
          <Coda />
        </div>
      </section>

      {/* 03 · COME FUNZIONA */}
      <section id="come-funziona" data-capitolo="Come funziona" className="sezione scroll-mt-16">
        <div className="wrap">
          <Testa codice="03 · Flusso" titolo="Tre passi, dal modulo al video finito." />
          <Nodi />
          <div className="mt-10">
            <Link href="/prova" className="btn btn-lime">
              Prova il primo video a 49 € <span className="freccia" aria-hidden>→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 04 · STILI */}
      <section id="stili" data-capitolo="Stili" className="sezione">
        <div className="wrap">
          <Testa
            codice="04 · Effetti"
            titolo="Dodici stili. Uno per ogni annuncio."
            sotto="Cerca il tuo settore o il tuo obiettivo e guarda lo stile che ti consigliamo."
          />
          <Effetti />
        </div>
      </section>

      {/* 05 · CALCOLO */}
      <section id="calcolo" data-capitolo="Risparmio" className="chiara sezione">
        <div className="wrap">
          <Testa codice="05 · Calcolo" titolo="Quanto risparmi rispetto a un videomaker." chiara />
          <Calcolatore />
        </div>
      </section>

      {/* 06 · PREZZI */}
      <section id="prezzi" data-capitolo="Prezzi" className="sezione scroll-mt-16">
        <div className="wrap">
          <Testa
            codice="06 · Esporta"
            titolo="Prezzi chiari, video ogni settimana."
            sotto="Paghi al mese, metti in pausa o disdici quando vuoi. Ai primi 20 clienti il prezzo resta bloccato per sempre."
          />
          <Prezzi posti={posti} />
          <p className="mono mt-8 flex items-start gap-3 text-[14px]">
            <span className="mt-0.5 text-lime" aria-hidden>
              ■
            </span>
            <span>
              <span className="text-lime">GARANZIA</span> {GARANZIA}
            </span>
          </p>
        </div>
      </section>

      {/* 07 · DOMANDE */}
      <section id="domande" data-capitolo="Domande" className="sezione scroll-mt-16 !pt-0">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <p className="etichetta text-lime">07 · Marcatori</p>
            <h2 data-taglio className="titolo mt-4 max-w-[12ch] text-[clamp(38px,5.4vw,76px)]">
              Le domande di chi ci prova.
            </h2>
          </div>
          <Domande />
        </div>
      </section>

      {/* 08 · EXPORT */}
      <section id="fine" data-capitolo="Fine" className="border-t border-panna/10">
        <div className="wrap flex min-h-[78svh] flex-col justify-center py-20">
          <p className="etichetta text-lime">08 · Pronto per l&apos;esportazione</p>
          <h2 data-taglio className="titolo mt-5 max-w-[14ch] text-[clamp(48px,8vw,124px)]">
            Il primo video te lo montiamo a 49 €.
          </h2>
          <p className="mt-6 max-w-[48ch] text-[19px] text-fumo">
            15 secondi nello stile che scegli, consegnato in 48 ore. Se ti abboni entro 14 giorni i 49 € te li scaliamo.
          </p>
          <div className="mt-9">
            <BottoneCheckout piano="prova" className="btn btn-lime !min-h-14 !px-7 !text-[17px]">
              Prova il primo video a 49 € <span className="freccia" aria-hidden>→</span>
            </BottoneCheckout>
          </div>
        </div>
      </section>
    </Montaggio>
  );
}
