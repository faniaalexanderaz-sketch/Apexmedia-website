"use client";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { apriChiudi } from "@/components/ui/fisarmonica";

/** Le domande arrivano già filtrate dal server: solo quelle visibili e con una risposta */
export function Faq({ sopra, titolo, voci }: { sopra: string; titolo: string; voci: { id: string; domanda: string; risposta: string }[] }) {
  if (!voci.length) return null;
  return (
    <section id="domande" className="sezione" aria-labelledby="titolo-faq">
      <div className="contenitore griglia gap-y-10">
        <SectionHeading id="titolo-faq" sopra={sopra} titolo={titolo} className="col-span-12 lg:col-span-4" />

        <div className="col-span-12 lg:col-span-7 lg:col-start-6">
          {voci.map((f) => (
            <details key={f.id} className="faq-voce">
              <summary onClick={(e) => apriChiudi(e)}>
                <h3 className="titolo-voce">{f.domanda}</h3>
                <span className="faq-segno" aria-hidden="true" />
              </summary>
              <div className="faq-risposta">
                <p className="misura pb-8 text-[color:var(--testo-2)]">{f.risposta}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
