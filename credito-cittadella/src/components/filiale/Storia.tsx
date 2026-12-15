"use client";

import { useEffect, useRef, useState } from "react";
import { STORIA } from "@data/storia";
import { ScrollTrigger } from "@/lib/gsap";
import { movimentoRidotto } from "@/lib/preferenze";
import { Pianta } from "../segno/Pianta";
import { Tabellone } from "../Tabellone";

/** Tre tappe: a sinistra l'anno resta fermo (pinnato) e cambia a tabellone mentre scorri. */
export function Storia() {
  const [attiva, setAttiva] = useState(0);
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const tappe = ref.current.querySelectorAll<HTMLElement>("[data-tappa]");
    const st = [...tappe].map((el, i) =>
      ScrollTrigger.create({ trigger: el, start: "top 55%", end: "bottom 55%", onToggle: (s) => s.isActive && setAttiva(i) }),
    );
    return () => st.forEach((s) => s.kill());
  }, []);

  const ridotto = typeof window !== "undefined" && movimentoRidotto();

  return (
    <section aria-labelledby="titolo-storia" className="contenitore griglia mt-24 gap-y-10 md:mt-32">
      <div className="col-span-12 md:col-span-5">
        <div className="md:sticky md:top-[calc(var(--h-banner)+var(--h-header)+3rem)]">
          <p className="occhiello">La storia del palazzo</p>
          <h2 id="titolo-storia" className="titolo-2 mt-3">
            Tre date, una stessa porta
          </h2>
          <div className="relative mt-10 hidden aspect-square max-w-[22rem] md:block" aria-hidden="true">
            <Pianta className="absolute inset-0 h-full w-full text-ottone transition-transform duration-700" spessore={0.9} />
            <div className="absolute inset-0 grid place-items-center">
              <Tabellone valore={STORIA[attiva].anno} componi={!ridotto} className="text-[3.4rem]" />
            </div>
          </div>
        </div>
      </div>
      <ol ref={ref} className="col-span-12 md:col-span-6 md:col-start-7">
        {STORIA.map((s, i) => (
          <li key={s.anno} data-tappa className={`border-t border-pietra-2 py-12 transition-opacity duration-500 md:min-h-[70vh] md:py-16 ${i === attiva || ridotto ? "opacity-100" : "md:opacity-40"}`}>
            <p className="cifre font-serif text-[2.6rem] leading-none text-ottone-testo">{s.anno}</p>
            <h3 className="titolo-3 mt-4 text-[1.75rem]">{s.titolo}</h3>
            <p className="mt-4 max-w-[34rem] text-[1.125rem] leading-relaxed">{s.testo}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
