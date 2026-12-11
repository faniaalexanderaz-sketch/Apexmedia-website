import type { Metadata } from "next";
import { getCatalogo } from "@/lib/catalog";
import { euro } from "@/lib/format";
import { urlProdotto } from "@/lib/url";
import { Testata } from "@/components/pagina/Pagina";
import { ProductRender } from "@/components/product/ProductRender";
import { LeadForm } from "@/components/forms/LeadForm";
import { Link } from "@/components/motion/TransitionLink";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Riserva: tartufo bianco d'Alba, caviale albino e lotti rari su allocazione",
  description: "Lotti rari assegnati su richiesta: tartufo bianco d'Alba in stagione, caviale Oro Bianco, Beluga in grande formato. Il Concierge conferma lotto e quotazione del giorno.",
  alternates: { canonical: "/riserva" },
};

const PASSI = [
  { n: "01", t: "Ci dici cosa cerchi", d: "Prodotto, quantità e data. Anche per un evento o un regalo." },
  { n: "02", t: "Ti confermiamo il lotto", d: "Entro un giorno lavorativo: disponibilità reale, origine e quotazione del giorno." },
  { n: "03", t: "Paghi solo se confermi", d: "Link di pagamento sicuro e consegna refrigerata nella data scelta." },
];

export default async function Pagina() {
  const riserva = (await getCatalogo()).filter((p) => p.riserva);
  return (
    <>
      <Testata atmo="#2A2010" voci={[{ nome: "Riserva", href: "/riserva" }]} etichetta="Riserva" titolo={<>Ciò che non si <em>trova</em>. Si assegna.</>} testo="Pochi pezzi l'anno, mai a scaffale. Non vendiamo ciò che non possiamo garantire: ogni lotto è confermato a voce dal Concierge." />
      <div className="wrap grid gap-14 pb-24 lg:grid-cols-12">
        <ul className="grid gap-5 sm:grid-cols-2 lg:col-span-7 lg:grid-cols-2">
          {riserva.map((p) => (
            <li key={p.slug} data-rivela className="group relative rounded-2xl border border-aurum/25 bg-noir/40 p-6">
              <div className="aspect-[4/5] w-full overflow-hidden rounded-xl">
                <ProductRender visual={p.visual} etichetta={p.visual.kind === "tin" ? p.nome : undefined} className="h-full w-full transition-transform duration-700 group-hover:scale-[1.04]" titolo={p.nome} sizes="(min-width:768px) 30vw, 90vw" />
              </div>
              <p className="etichetta mt-4 text-aurum">{p.sottotitolo}</p>
              <h2 className="mt-2 font-display text-3xl">
                <Link href={urlProdotto(p)} className="after:absolute after:inset-0">
                  {p.nome}
                </Link>
              </h2>
              <p className="mt-2 text-[14px] text-fumo">
                {p.quotazioneKg ? `Quotazione indicativa ${euro(p.quotazioneKg)}/kg` : p.modalita === "concierge" ? "Su allocazione, prezzo su richiesta" : `Da ${euro(p.varianti[0].prezzo)} · ${p.varianti[0].label}`}
              </p>
            </li>
          ))}
          <li data-rivela className="rounded-2xl border border-filetto p-6 sm:col-span-2">
            <p className="etichetta text-aurum">Grandi formati</p>
            <p className="mt-2 font-display text-3xl">Beluga e Oscietra da 500 g e 1 kg</p>
            <p className="mt-2 text-[15px] text-avorio/80">Per eventi, yacht e cene private. Latta unica, stesso lotto, codice CITES dedicato.</p>
          </li>
        </ul>
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-filetto bg-velluto p-6 md:p-8 lg:sticky lg:top-[calc(var(--header-h)+24px)]">
            <p className="etichetta text-aurum">Richiesta al Concierge</p>
            <p className="mt-2 mb-6 font-display text-3xl">Risposta entro un giorno lavorativo.</p>
            <LeadForm tipo="concierge" interesse="Riserva" />
            <ol className="mt-8 space-y-4 border-t border-filetto pt-6">
              {PASSI.map((p) => (
                <li key={p.n} className="flex gap-4">
                  <span className="font-display text-xl text-aurum">{p.n}</span>
                  <div>
                    <p className="text-[15px] font-medium">{p.t}</p>
                    <p className="text-[13px] text-fumo">{p.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </>
  );
}
