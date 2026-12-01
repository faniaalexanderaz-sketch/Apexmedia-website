import Link from "next/link";
import Apertura from "@/components/Apertura";
import Muro from "@/components/Muro";
import Portfolio from "@/components/Portfolio";
import { Anteprima } from "@/components/VideoDemo";
import { PORTFOLIO } from "@/lib/portfolio";
import Fiducia from "@/components/Fiducia";
import VideoDemo from "@/components/VideoDemo";
import Calcolatore from "@/components/Calcolatore";
import Prezzi from "@/components/Prezzi";
import Domande from "@/components/Domande";
import BottoneCheckout from "@/components/BottoneCheckout";
import { DomandeLd, Offerte } from "@/components/DatiStrutturati";
import { GARANZIA, STILI, postiFondatori } from "@/lib/offerta";

const PASSI = [
  {
    n: "01",
    t: "Ti abboni",
    d: "Scegli il piano o parti dalla Prova a 49 €. Paghi con carta in un minuto, senza contratti.",
  },
  {
    n: "02",
    t: "Mandi la richiesta",
    d: "Un modulo di 2 minuti: obiettivo, stile, formato, il testo dell'offerta e il link al sito. Il logo lo carichi lì.",
  },
  {
    n: "03",
    t: "Ricevi il video in 48 ore",
    d: "Lo scarichi dalla tua area cliente. Vuoi cambiare qualcosa? Chiedi una modifica: le revisioni sono illimitate.",
  },
];

export default function Home() {
  const posti = postiFondatori();
  return (
    <>
      <Apertura />
      <Offerte />
      <DomandeLd />

      {/* 1. Apertura: cosa vendiamo, per chi, con i fatti */}
      <section className="relative -mt-[68px] overflow-hidden pt-[68px]">
        <div className="wrap grid min-h-[calc(100svh-68px)] items-center gap-10 py-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14 lg:py-0">
          <div>
            <p data-scatto="hero" className="occhiello text-lime">
              Video animati in abbonamento
            </p>
            <h1 data-scatto="hero" className="titolo mt-5 text-[clamp(48px,7.4vw,104px)]">
              Video che fermano il pollice.{" "}
              <span className="text-lime">In 48 ore, a prezzo fisso.</span>
            </h1>
            <p data-scatto="hero" className="mt-6 max-w-[46ch] text-[19px] text-fumo md:text-[21px]">
              Reels, TikTok, Shorts e annunci Meta e Google per negozi online, attività locali, app e professionisti.
              Dodici stili, revisioni illimitate, un canone al mese.
            </p>
            <div data-scatto="hero" className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/prova" className="btn btn-lime !min-h-14 !px-7 !text-[17px]">
                Prova il primo video a 49 € <span className="freccia" aria-hidden>→</span>
              </Link>
              <Link href="/prezzi" className="btn btn-linea !min-h-14 !px-7 !text-[17px]">
                Guarda i prezzi
              </Link>
            </div>
            <Fiducia className="mt-9 text-panna/90" />
          </div>

          <div data-scatto="hero" className="relative hidden h-[calc(100svh-68px)] lg:block" aria-label="Esempi di video">
            <Muro />
          </div>
        </div>

        {/* Sul telefono: tre video affiancati sotto il titolo */}
        <div className="wrap -mt-2 grid grid-cols-3 gap-3 pb-14 lg:hidden">
          {PORTFOLIO.slice(0, 3).map((l) => (
            <div key={l.slug} className="telefono !rounded-[18px]">
              <Anteprima src={`/portfolio/${l.slug}-anteprima.mp4`} poster={`/portfolio/${l.slug}.jpg`} titolo={l.titolo} />
            </div>
          ))}
        </div>
      </section>

      {/* 2. Problema e soluzione */}
      <section className="chiara sezione">
        <div className="wrap">
          <h2 data-scatto className="titolo max-w-[18ch] text-[clamp(40px,5.6vw,76px)]">
            Un videomaker costa 400-800 € a video. E ci mette settimane.
          </h2>
          <p data-scatto className="mt-6 max-w-[52ch] text-[19px] text-grafite">
            Con YBD Studio paghi un canone fisso e i video arrivano ogni settimana. Niente preventivi, niente
            riunioni, niente attese.
          </p>
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            <div data-scatto className="rounded-[28px] bg-panna-2 p-7 md:p-9">
              <p className="occhiello text-grafite">Videomaker o agenzia</p>
              <ul className="mt-6 flex flex-col gap-4 text-[18px]">
                {[
                  "400-800 € per ogni video",
                  "Preventivo, call, brief, attesa",
                  "2-4 settimane per vederlo",
                  "Le modifiche si pagano a parte",
                ].map((x) => (
                  <li key={x} className="flex gap-3">
                    <span aria-hidden className="mt-[9px] h-[2px] w-4 shrink-0 bg-corallo-scuro" />
                    {x}
                  </li>
                ))}
              </ul>
            </div>
            <div data-scatto className="rounded-[28px] bg-ink p-7 text-panna md:p-9">
              <p className="occhiello text-lime">YBD Studio</p>
              <ul className="mt-6 flex flex-col gap-4 text-[18px]">
                {[
                  "Da 290 € al mese, video compresi",
                  "Un modulo di 2 minuti e basta",
                  "Ogni video consegnato in 48 ore",
                  "Revisioni illimitate, incluse",
                ].map((x) => (
                  <li key={x} className="flex gap-3">
                    <span aria-hidden className="mt-[9px] h-[2px] w-4 shrink-0 bg-lime" />
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Come funziona */}
      <section id="come-funziona" className="sezione scroll-mt-16">
        <div className="wrap">
          <h2 data-scatto className="titolo max-w-[16ch] text-[clamp(40px,5.6vw,76px)]">
            Come funziona, in tre passi
          </h2>
          <ol className="mt-12 grid gap-4 md:grid-cols-3">
            {PASSI.map((p) => (
              <li key={p.n} data-scatto className="flex flex-col rounded-[28px] bg-ink-2 p-7 ring-1 ring-panna/10 md:p-8">
                <span className="titolo text-[64px] text-lime">{p.n}</span>
                <h3 className="titolo mt-8 text-[30px]">{p.t}</h3>
                <p className="mt-3 text-fumo">{p.d}</p>
              </li>
            ))}
          </ol>
          <div data-scatto className="mt-10">
            <Link href="/prova" className="btn btn-lime">
              Prova il primo video a 49 € <span className="freccia" aria-hidden>→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Portfolio per tipo di attività */}
      <section id="portfolio" className="sezione scroll-mt-16 !pt-0">
        <div className="wrap">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <h2 data-scatto className="titolo max-w-[16ch] text-[clamp(40px,5.6vw,76px)]">
              Guarda cosa facciamo per il tuo settore
            </h2>
            <Link data-scatto href="/portfolio" className="btn btn-linea self-start md:self-auto">
              Tutto il portfolio <span className="freccia" aria-hidden>→</span>
            </Link>
          </div>
          <div data-scatto className="mt-10">
            <Portfolio limite={8} />
          </div>
        </div>
      </section>

      {/* 5. Galleria degli stili */}
      <section className="chiara sezione">
        <div className="wrap">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <h2 data-scatto className="titolo max-w-[14ch] text-[clamp(40px,5.6vw,76px)]">
              Dodici stili, uno per ogni annuncio
            </h2>
            <Link data-scatto href="/stili" className="btn btn-linea self-start md:self-auto">
              Guarda tutti i 12 stili <span className="freccia" aria-hidden>→</span>
            </Link>
          </div>
          <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-6">
            {STILI.slice(0, 6).map((s) => (
              <li key={s.slug} data-scatto>
                <Link href={`/stili#${s.slug}`} className="scheda-link group block">
                  <VideoDemo slug={s.slug} titolo={s.nome} colore={s.colore} className="!rounded-[22px]" />
                  <h3 className="mt-4 font-display text-[20px] font-bold leading-tight tracking-tight">{s.nome}</h3>
                  <p className="mt-1 text-[15px] text-grafite">{s.marchio}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. Calcolatore */}
      <section className="chiara sezione !pt-0">
        <div className="wrap">
          <h2 data-scatto className="titolo max-w-[18ch] text-[clamp(40px,5.6vw,76px)]">
            Quanto risparmi rispetto a un videomaker
          </h2>
          <div data-scatto className="mt-12">
            <Calcolatore />
          </div>
        </div>
      </section>

      {/* 6. Prezzi */}
      <section id="prezzi" className="sezione scroll-mt-16">
        <div className="wrap">
          <h2 data-scatto className="titolo max-w-[16ch] text-[clamp(40px,5.6vw,76px)]">
            Prezzi chiari, video ogni settimana
          </h2>
          <p data-scatto className="mt-5 max-w-[56ch] text-[19px] text-fumo">
            Paghi al mese, metti in pausa o disdici quando vuoi. Ai primi 20 clienti il prezzo resta bloccato per sempre.
          </p>
          <div data-scatto className="mt-10">
            <Prezzi posti={posti} />
          </div>
          <p data-scatto className="mt-8 flex items-start gap-3 text-[17px]">
            <span className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-lime text-[13px] font-bold text-ink" aria-hidden>
              ✓
            </span>
            <span>
              <strong className="font-semibold">Garanzia.</strong> {GARANZIA}
            </span>
          </p>
        </div>
      </section>

      {/* 7. Domande */}
      <section id="domande" className="sezione scroll-mt-16 !pt-0">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <h2 data-scatto className="titolo max-w-[12ch] text-[clamp(40px,5.6vw,76px)]">
            Le domande di chi ci prova
          </h2>
          <div data-scatto>
            <Domande />
          </div>
        </div>
      </section>

      {/* 8. Chiusura */}
      <section className="bg-lime text-ink">
        <div className="wrap flex min-h-[70svh] flex-col items-start justify-center py-20">
          <h2 data-scatto className="titolo max-w-[14ch] text-[clamp(48px,8vw,120px)]">
            Il primo video te lo facciamo a 49 €.
          </h2>
          <p data-scatto className="mt-6 max-w-[46ch] text-[19px] text-ink/80">
            15 secondi nello stile che scegli, consegnato in 48 ore. Se ti abboni entro 14 giorni i 49 € te li scaliamo.
          </p>
          <div data-scatto className="mt-9">
            <BottoneCheckout piano="prova" className="btn btn-ink !min-h-14 !px-7 !text-[17px]">
              Prova il primo video a 49 € <span className="freccia" aria-hidden>→</span>
            </BottoneCheckout>
          </div>
        </div>
      </section>
    </>
  );
}
