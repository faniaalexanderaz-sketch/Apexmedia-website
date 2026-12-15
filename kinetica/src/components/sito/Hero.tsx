import Image from "next/image";
import { LineeCinetiche } from "@/components/ui/LineeCinetiche";
import { Icona } from "@/components/ui/Icona";
import { Righe } from "./Righe";

export function Hero() {
  return (
    <section className="su-cobalto relative isolate overflow-hidden bg-cobalto text-gesso" aria-labelledby="hero-titolo">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 px-4 pt-10 pb-14 sm:px-6 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:px-10 lg:pt-16 lg:pb-20">
        {/* Foto: composizione sfalsata a destra; il titolo ci passa sopra */}
        <div className="relative order-2 mt-10 lg:order-none lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:mt-28">
          <div className="relative ml-auto aspect-[5/6] w-[88%] overflow-hidden rounded-[var(--radius-s)] lg:w-[92%]">
            <Image
              src="/img/coach.webp"
              alt="Una trainer corregge la posizione di un allievo durante un piegamento"
              fill
              priority
              sizes="(min-width: 1024px) 46vw, 88vw"
              className="object-cover object-[58%_50%]"
              quality={70}
            />
          </div>
          <div className="absolute -bottom-8 left-0 aspect-[4/3] w-[48%] overflow-hidden rounded-[var(--radius-s)] border-[6px] border-cobalto lg:-left-[6%] lg:bottom-[-3rem] lg:w-[46%]" data-scia="-18">
            <Image src="/img/gruppo.webp" alt="Un piccolo gruppo si allena con i manubri in una sala luminosa" fill sizes="(min-width: 1024px) 22vw, 46vw" className="object-cover" quality={70} />
          </div>
        </div>

        <LineeCinetiche variante="hero" className="linee-hero absolute right-[-20%] top-[56%] w-[90%] lg:left-[47%] lg:right-auto lg:top-[60%] lg:w-[24%] lg:opacity-100" />

        <div className="relative z-10 lg:col-span-12 lg:col-start-1 lg:row-start-1">
          <p className="occhiello sale text-cipria">Functional training studio · Alessandria</p>
          <Righe
            as="h1"
            id="hero-titolo"
            subito
            ritardo={80}
            className="titolo mt-5 text-[clamp(1.6rem,8.6vw,2.1rem)] sm:text-[clamp(2.1rem,6.6vw,8.75rem)] [text-shadow:0_2px_24px_rgb(18_31_110/0.35)]"
            righe={[
              "Allenamento",
              "in piccoli gruppi.",
              <span key="c" className="text-cipria">
                Nessuno si allena
              </span>,
              <span key="d" className="text-cipria">
                da solo.
              </span>,
            ]}
          />
          </div>
        <div className="sale relative z-10 mt-8 max-w-[34rem] lg:col-span-5 lg:row-start-2 lg:mt-12 lg:self-start" style={{ animationDelay: "420ms" }}>
            <p className="text-[1.12rem] leading-relaxed text-gesso/90">
              Corsi da 30 a 60 minuti con al massimo 12 persone e un trainer che ti corregge esercizio per esercizio. In via Dante, a due passi da piazza
              Garibaldi.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
              <a href="#prova" className="btn btn-azione h-14 px-7 text-[1.02rem]">
                Prenota la prova gratuita <Icona nome="freccia" size={18} />
              </a>
              <a href="#orari" className="inline-flex min-h-[44px] items-center font-semibold underline decoration-2 underline-offset-[6px] hover:decoration-cipria">
                Guarda gli orari
              </a>
            </div>
            <p className="mt-5 text-[0.95rem] text-cipria">Prima volta? Ti seguiamo noi per tutta la lezione.</p>
        </div>
      </div>

      <div className="border-t border-gesso/20">
        <ul className="mx-auto flex max-w-[1440px] flex-wrap gap-x-10 gap-y-2 px-4 py-4 text-[0.92rem] sm:px-6 lg:px-10">
          <li>
            <span className="num font-semibold">12</span> persone al massimo per corso
          </li>
          <li>
            Lun–ven <span className="num">7–21</span> · sab <span className="num">9–13</span>
          </li>
          <li>Tre trainer, sempre gli stessi</li>
          <li>Prima lezione gratuita, senza iscrizione</li>
        </ul>
      </div>
    </section>
  );
}
