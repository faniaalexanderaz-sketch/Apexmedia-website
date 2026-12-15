import type { Metadata } from "next";
import Link from "next/link";
import { UNDER35 } from "@data/prodotti";
import { TestataProdotto } from "@/components/prodotti/TestataProdotto";
import { Illustrativo } from "@/components/prodotti/Illustrativo";
import { Prenotami } from "@/components/prodotti/Prenotami";
import { FinoAQuando, RisparmioUnder35 } from "@/components/prodotti/Under35";
import { Separatore } from "@/components/segno/Pianta";

export const metadata: Metadata = {
  title: "Conto Under 35 a 0 €: tutti i vantaggi",
  description: "Canone a 0 € fino a 35 anni, carta inclusa, bonifici istantanei e prelievi gratis. In più sconto sul mutuo, prestito studio, cauzione dell'affitto a tasso zero. Sito dimostrativo.",
};

export default function ContoUnder35() {
  return (
    <>
      <TestataProdotto
        tinta="rosso"
        percorso={[
          { href: "/conti", nome: "Conti" },
          { href: "/conti/under-35", nome: "Conto Under 35" },
        ]}
        occhiello="Dai 18 ai 35 anni"
        titolo={
          <>
            Conto Under 35.
            <br />
            <em className="text-ottone-chiaro">Zero euro, davvero.</em>
          </>
        }
        sotto="Niente canone, carta inclusa, bonifici e prelievi gratis. E quando arriva il momento della prima casa, dello studio o dell'affitto, hai già le agevolazioni pronte."
      >
        <div className="text-center lg:text-right">
          <p className="font-serif leading-[0.8] text-white" style={{ fontSize: "clamp(8rem,22vw,16rem)", fontVariationSettings: '"opsz" 60', fontWeight: 400 }} aria-hidden>
            0<span className="text-ottone-chiaro">€</span>
          </p>
          <p className="mt-3 text-[1.125rem] text-white/90">di canone, ogni mese, fino ai 36 anni</p>
          <div className="mt-6">
            <Prenotami motivo="conto" nota="Vorrei aprire il Conto Under 35." className="btn btn-ottone">
              Apri il conto in filiale
            </Prenotami>
          </div>
        </div>
      </TestataProdotto>

      <div className="contenitore mt-10">
        <Illustrativo />
      </div>

      <section className="contenitore griglia mt-16 gap-y-10" aria-labelledby="t-incluso">
        <div className="col-span-12 md:col-span-4">
          <h2 id="t-incluso" className="titolo-2">
            Cosa c&apos;è dentro
          </h2>
          <p className="mt-4 text-muto">Tutto quello che serve ogni giorno, senza pagare niente.</p>
        </div>
        <dl className="col-span-12 grid gap-x-10 sm:grid-cols-2 md:col-span-8">
          {UNDER35.incluso.map((v) => (
            <div key={v.titolo} className="border-t border-pietra-2 py-5">
              <dt className="flex items-center gap-3 font-semibold text-notte">
                <span aria-hidden className="grid h-6 w-6 place-items-center rounded-full bg-salvia/15 text-[0.8rem] text-salvia-testo">
                  ✓
                </span>
                {v.titolo}
              </dt>
              <dd className="mt-1 pl-9 text-muto">{v.testo}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="contenitore mt-20" aria-labelledby="t-risparmi">
        <h2 id="t-risparmi" className="titolo-2">
          Quanto risparmi in un anno?
        </h2>
        <div className="mt-8">
          <RisparmioUnder35 />
        </div>
      </section>

      <div className="contenitore mt-24">
        <Separatore />
      </div>

      <section className="contenitore mt-20" aria-labelledby="t-agev-u35">
        <div className="griglia items-end gap-y-4">
          <div className="col-span-12 md:col-span-7">
            <p className="occhiello">Le agevolazioni Under 35</p>
            <h2 id="t-agev-u35" className="titolo-2 mt-3">
              Il conto è solo l&apos;inizio
            </h2>
          </div>
          <p className="col-span-12 text-muto md:col-span-5 md:text-right">Prima casa, studio, affitto, primo stipendio: ogni passo ha il suo sconto.</p>
        </div>
        <ol className="mt-10 grid gap-px overflow-hidden rounded-[6px] border border-pietra bg-pietra md:grid-cols-2 lg:grid-cols-3">
          {UNDER35.agevolazioni.map((a, i) => (
            <li key={a.titolo} className={`flex flex-col p-7 ${["bg-sole", "bg-pesca", "bg-cielo"][i % 3]} ${i === 0 ? "lg:col-span-2" : ""} ${i === 5 ? "lg:col-span-3" : ""}`}>
              <p className="cifre font-serif text-[2.6rem] leading-none text-ottone-testo" style={{ fontVariationSettings: '"opsz" 60' }}>
                {a.cifra}
              </p>
              <h3 className="mt-4 font-serif text-[1.45rem] text-notte" style={{ fontWeight: 500 }}>
                {a.titolo}
              </h3>
              <p className="mt-2 flex-1 text-muto">{a.testo}</p>
              <Link href={a.href} className="link mt-5 self-start">
                {a.azione} →
              </Link>
            </li>
          ))}
        </ol>
        <p className="mt-6">
          <Link href="/agevolazioni" className="link">
            Vedi anche le agevolazioni per famiglie, pensionati e imprese
          </Link>
        </p>
      </section>

      <section className="contenitore griglia mt-24 gap-y-10" aria-labelledby="t-fino">
        <div className="col-span-12 md:col-span-5">
          <h2 id="t-fino" className="titolo-2">
            Fino a quando è gratis?
          </h2>
          <p className="mt-4 text-muto">Fino al giorno prima del tuo 36° compleanno. Poi ti avvisiamo con due mesi di anticipo.</p>
        </div>
        <div className="col-span-12 md:col-span-7">
          <FinoAQuando />
        </div>
      </section>

      <section className="contenitore griglia mt-24 gap-y-8" aria-labelledby="t-domande-u35">
        <h2 id="t-domande-u35" className="titolo-2 col-span-12 md:col-span-4">
          Domande che ci fanno spesso
        </h2>
        <div className="col-span-12 border-b border-pietra-2 md:col-span-8">
          {UNDER35.domande.map((q) => (
            <details key={q.d} className="group border-t border-pietra-2 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-[1.3rem] text-notte">
                {q.d}
                <span aria-hidden className="text-ottone transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-2xl text-[1.0625rem] text-muto">{q.r}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="contenitore mt-24" aria-labelledby="t-apri-u35">
        <div className="foglio griglia gap-y-6 p-7 md:p-10">
          <div className="col-span-12 md:col-span-8">
            <h2 id="t-apri-u35" className="titolo-2">
              Lo apri in mezz&apos;ora
            </h2>
            <p className="mt-3 text-muto">Porta un documento d&apos;identità, il codice fiscale e il telefono. Esci con il conto attivo e la carta in mano.</p>
          </div>
          <div className="col-span-12 self-center md:col-span-4 md:text-right">
            <Prenotami motivo="conto" nota="Vorrei aprire il Conto Under 35.">
              Prenota l&apos;appuntamento
            </Prenotami>
          </div>
        </div>
      </section>
    </>
  );
}
