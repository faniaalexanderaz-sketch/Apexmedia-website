"use client";
// Il viaggio del prodotto in 3 passi animati: il filetto d'oro si disegna e accende ogni tappa.
import { useRef } from "react";
import { gsap, riduciMovimento, useGSAP } from "@/lib/gsap";
import { IconaFurgone, IconaProvenienza, IconaTermometro } from "../ui/Icone";

const PASSI = [
  { icona: IconaProvenienza, titolo: "Selezione all'origine", testo: "Assaggiamo ogni lotto da allevatori e cantine. Su ogni latta: specie, origine e codice CITES.", dato: "1 lotto · 1 codice" },
  { icona: IconaTermometro, titolo: "Imballo isotermico", testo: "Box isotermico con siberini o ghiaccio secco: 0–4 °C per il fresco, −18 °C per il surgelato, dal magazzino alla porta.", dato: "0–4 °C" },
  { icona: IconaFurgone, titolo: "Consegna in 24/48 h", testo: "Scegli tu la data. Il fresco parte dal lunedì al mercoledì: mai fermo in un deposito nel weekend.", dato: "Lun–Mer" },
];

export function RitoConsegna() {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const linea = ref.current!.querySelector("[data-linea]");
      const passi = ref.current!.querySelectorAll("[data-passo]");
      if (riduciMovimento()) {
        gsap.set(linea, { scaleX: 1, scaleY: 1 });
        return;
      }
      const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: "top 75%", end: "bottom 55%", scrub: 0.8 } });
      tl.fromTo(linea, { scaleX: 0, scaleY: 0 }, { scaleX: 1, scaleY: 1, ease: "none", duration: 3 }, 0);
      passi.forEach((p, i) => {
        tl.fromTo(p, { opacity: 0.25 }, { opacity: 1, duration: 0.6 }, i * 1.1);
        tl.fromTo(p.querySelector("[data-anello]"), { scale: 0.6, borderColor: "rgba(201,162,75,.2)" }, { scale: 1, borderColor: "rgba(201,162,75,1)", duration: 0.6, ease: "back.out(2)" }, i * 1.1);
      });
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className="relative mt-16">
      <div data-linea aria-hidden="true" className="absolute top-8 bottom-8 left-8 w-px origin-top bg-gradient-to-b from-aurum via-perla to-aurum md:top-8 md:right-[16%] md:bottom-auto md:left-[16%] md:h-px md:w-auto md:origin-left md:bg-gradient-to-r" />
      <ol className="relative grid gap-12 md:grid-cols-3 md:gap-8">
        {PASSI.map(({ icona: Icona, titolo, testo, dato }, i) => (
          <li key={titolo} data-passo className="relative flex gap-6 md:flex-col md:items-center md:text-center">
            <span data-anello className="relative z-10 grid h-16 w-16 shrink-0 place-items-center rounded-full border bg-noir">
              <Icona className="h-7 w-7 text-perla" />
            </span>
            <div>
              <p className="etichetta text-cenere">Passo {i + 1}</p>
              <h3 className="mt-2 font-display text-[30px] leading-tight">{titolo}</h3>
              <p className="mt-3 max-w-xs text-[15px] text-avorio/75 md:mx-auto">{testo}</p>
              <p className="mt-4 font-display text-2xl text-perla italic">{dato}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
