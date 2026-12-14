"use client";

import { FAQ } from "@/config/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Valore } from "@/components/ui/Segnaposto";
import { apriChiudi } from "@/components/ui/fisarmonica";

export function Faq() {
  return (
    <section className="sezione" aria-labelledby="titolo-faq">
      <div className="contenitore griglia gap-y-10">
        <SectionHeading id="titolo-faq" sopra="Domande frequenti" titolo="Prima di chiamare" className="col-span-12 lg:col-span-4" />

        <div className="col-span-12 lg:col-span-7 lg:col-start-6">
          {FAQ.map((f) => (
            <details key={f.domanda} className="faq-voce">
              <summary onClick={(e) => apriChiudi(e)}>
                <h3 className="titolo-voce">{f.domanda}</h3>
                <span className="faq-segno" aria-hidden="true" />
              </summary>
              <div className="faq-risposta">
                <p className="misura pb-8 text-[color:var(--testo-2)]">
                  <Valore v={f.risposta} />
                </p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
