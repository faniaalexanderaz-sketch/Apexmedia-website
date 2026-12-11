import type { Metadata } from "next";
import { getProdottiCategoria } from "@/lib/catalog";
import { toCard } from "@/lib/catalog/card";
import { Testata } from "@/components/pagina/Pagina";
import { LeadForm } from "@/components/forms/LeadForm";
import { ProductCard } from "@/components/product/ProductCard";
import { IconaRegalo } from "@/components/ui/Icone";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Regali aziendali di lusso: cofanetti gourmet su misura",
  description: "Cofanetti con caviale, jamón ibérico ed eccellenze italiane per clienti, partner e team. Consegna refrigerata a ogni destinatario, biglietto personalizzato, fattura all'azienda. Proposta entro 24 ore.",
  alternates: { canonical: "/regali-aziendali" },
};

const VANTAGGI = [
  "Cofanetti su misura da 10 pezzi, con il tuo biglietto",
  "Consegna a ogni destinatario nella data che scegli",
  "Catena del freddo garantita fino alla porta",
  "Fattura all'azienda, un solo referente",
];

const PER_CHI = [
  { t: "Clienti e partner", d: "Il regalo di fine anno o di chiusura contratto." },
  { t: "Eventi e lanci", d: "Caviale e jamón al taglio per cene, inaugurazioni, presentazioni." },
  { t: "Ristoranti e hotel", d: "Forniture continuative di caviale, ibérico e formaggi stagionati." },
  { t: "Yacht e ville", d: "Consegne refrigerate in porto o in villa, su appuntamento." },
];

const FAQ = [
  { d: "Qual è il numero minimo?", r: "I cofanetti su misura partono da 10 pezzi. Sotto i 10 puoi ordinare i cofanetti della boutique e scegliere un destinatario diverso per ognuno." },
  { d: "Potete consegnare a indirizzi diversi?", r: "Sì. Ci mandi l'elenco dei destinatari e organizziamo ogni consegna nella data scelta, con il fresco solo da martedì a giovedì." },
  { d: "Entro quando ordinare per Natale?", r: "Per scegliere composizione e biglietto con calma, consigliamo di scriverci almeno tre settimane prima della data di consegna." },
  { d: "Come funziona il pagamento?", r: "Proposta scritta con preventivo, fattura intestata all'azienda, pagamento con bonifico o carta." },
];

export default async function Pagina() {
  const cofanetti = (await getProdottiCategoria("cofanetti")).map((p) => toCard(p));
  return (
    <>
      <Testata atmo="#1c1810" voci={[{ nome: "Regali aziendali", href: "/regali-aziendali" }]} etichetta="Regali aziendali" titolo={<>Il regalo che i tuoi clienti <em>ricorderanno</em>.</>} />
      <section className="wrap grid gap-14 pb-20 lg:grid-cols-12" aria-label="Richiedi una proposta">
        <div className="lg:col-span-5">
          <ul className="space-y-4 text-[16px] text-avorio/85">
            {VANTAGGI.map((x) => (
              <li key={x} className="flex gap-3">
                <IconaRegalo className="mt-0.5 h-5 w-5 shrink-0 text-aurum" />
                {x}
              </li>
            ))}
          </ul>
          <dl className="mt-12 grid gap-6 sm:grid-cols-2">
            {PER_CHI.map((x) => (
              <div key={x.t} className="border-t border-filetto pt-4">
                <dt className="etichetta text-perla">{x.t}</dt>
                <dd className="mt-2 text-[14px] text-fumo">{x.d}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div id="proposta" className="rounded-2xl border border-filetto bg-velluto p-6 md:p-10 lg:col-span-7">
          <p className="etichetta text-aurum">Risposta entro 24 ore</p>
          <p className="mt-2 mb-8 font-display text-3xl">Cinque campi. Al resto pensiamo noi.</p>
          <LeadForm tipo="aziendale" />
        </div>
      </section>
      <section className="wrap pb-20" aria-labelledby="cofanetti-titolo">
        <p className="etichetta text-aurum">Punto di partenza</p>
        <h2 id="cofanetti-titolo" className="titolo mt-3 text-[clamp(2.2rem,4vw,3.6rem)]">
          I cofanetti della Maison
        </h2>
        <p className="mt-3 max-w-xl text-[15px] text-fumo">Ogni cofanetto si può adattare: composizione, formato, biglietto e confezione.</p>
        <ul className="mt-10 grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-5">
          {cofanetti.map((p) => (
            <li key={p.slug}>
              <ProductCard p={p} />
            </li>
          ))}
        </ul>
      </section>
      <section className="wrap max-w-3xl pb-24" aria-labelledby="faq-b2b">
        <h2 id="faq-b2b" className="titolo text-4xl">
          Domande frequenti
        </h2>
        <div className="mt-6 divide-y divide-filetto border-y border-filetto">
          {FAQ.map((f) => (
            <details key={f.d} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[17px]">
                {f.d}
                <span aria-hidden="true" className="text-aurum transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-[15px] text-avorio/80">{f.r}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
