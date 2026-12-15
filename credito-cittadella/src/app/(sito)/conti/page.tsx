import type { Metadata } from "next";
import Link from "next/link";
import { CONTI } from "@data/prodotti";
import { TestataProdotto } from "@/components/prodotti/TestataProdotto";
import { Illustrativo } from "@/components/prodotti/Illustrativo";

export const metadata: Metadata = {
  title: "Conti correnti a confronto",
  description: "Conto Under 35 a 0 €, Conto Cittadella, Conto Pensione e Conto Bottega per le attività: canoni e costi a confronto. Sito dimostrativo.",
};

const euro = (n: number) => `${n.toLocaleString("it-IT")} €`;

export default function PaginaConti() {
  const [primo, ...altri] = CONTI;
  return (
    <>
      <TestataProdotto
        percorso={[{ href: "/conti", nome: "Conti" }]}
        tinta="sole"
        occhiello="Conti correnti"
        titolo={
          <>
            Quattro conti.
            <br />
            <em className="text-ottone-testo">Ognuno con il suo perché.</em>
          </>
        }
        sotto="Il canone lo vedi subito, i costi voce per voce. Se non sai quale scegliere, in filiale te lo diciamo in dieci minuti."
      />

      <div className="contenitore mt-10">
        <Illustrativo />
      </div>

      {/* il conto in evidenza: grande, non una card fra tante */}
      <section id={primo.id} className="contenitore mt-12 scroll-mt-40" aria-labelledby={`t-${primo.id}`}>
        <div className="su-rosso griglia gap-y-8 overflow-hidden rounded-[6px] bg-rosso p-7 md:p-12">
          <div className="col-span-12 md:col-span-5">
            <p className="occhiello">{primo.perChi}</p>
            <h2 id={`t-${primo.id}`} className="titolo-2 mt-3 text-white">
              {primo.nome}
            </h2>
            <p className="mt-4 text-[1.125rem] text-white/90">{primo.riga}</p>
            <Link href={primo.href} className="btn btn-ottone mt-8">
              Tutti i vantaggi del Conto Under 35
            </Link>
          </div>
          <div className="col-span-12 md:col-span-6 md:col-start-7">
            <p className="font-serif leading-[0.85] text-white" style={{ fontSize: "clamp(6rem,16vw,12rem)", fontVariationSettings: '"opsz" 60', fontWeight: 400 }}>
              0 <span className="text-ottone-chiaro">€</span>
            </p>
            <p className="mt-2 text-white/90">{primo.canoneNota}</p>
            <dl className="mt-6 grid gap-x-8 gap-y-2 border-t border-white/30 pt-5 sm:grid-cols-2">
              {primo.voci.map((v) => (
                <div key={v.cosa} className="flex justify-between gap-3 border-b border-white/20 py-2">
                  <dt className="text-white/90">{v.cosa}</dt>
                  <dd className="font-semibold">{v.costo}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="contenitore mt-20" aria-labelledby="t-altri-conti">
        <h2 id="t-altri-conti" className="titolo-2">
          Gli altri conti
        </h2>
        <ul className="mt-8 border-b border-pietra-2">
          {altri.map((c) => (
            <li key={c.id} id={c.id} className="griglia scroll-mt-40 gap-y-5 border-t border-pietra-2 py-9">
              <div className="col-span-12 md:col-span-4">
                <p className="occhiello">{c.perChi}</p>
                <h3 className="mt-2 font-serif text-[1.9rem] leading-tight text-notte" style={{ fontWeight: 500 }}>
                  {c.nome}
                </h3>
                <p className="mt-2 text-muto">{c.riga}</p>
              </div>
              <div className="col-span-12 md:col-span-3">
                <p className="cifre font-serif text-[3rem] leading-none text-notte">
                  {euro(c.canone)}
                  <span className="font-sans text-[1rem] text-muto"> al mese</span>
                </p>
                <p className="mt-2 font-semibold text-salvia-testo">{c.canoneNota}</p>
              </div>
              <dl className="col-span-12 text-[1rem] md:col-span-5">
                {c.voci.map((v) => (
                  <div key={v.cosa} className="flex justify-between gap-4 border-b border-pietra py-2 last:border-0">
                    <dt className="text-muto">{v.cosa}</dt>
                    <dd className="text-right font-semibold text-notte">{v.costo}</dd>
                  </div>
                ))}
                <dd className="pt-4">
                  <Link href={c.href} className="link">
                    Aprilo in filiale →
                  </Link>
                </dd>
              </dl>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[0.95rem] text-muto">Su tutti i conti c&apos;è l&apos;imposta di bollo dello Stato, 34,20 € l&apos;anno, che non paghi se la giacenza media resta sotto i 5.000 €.</p>
      </section>
    </>
  );
}
