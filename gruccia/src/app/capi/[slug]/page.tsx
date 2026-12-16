import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { COLLEZIONE, LABORATORI, trovaCapo } from "@data/collezione";
import { MAISON } from "@data/maison";
import { Scheda } from "@/components/scheda/Scheda";

export function generateStaticParams() {
  return COLLEZIONE.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = trovaCapo(slug);
  if (!c) return {};
  const descrizione = `${c.nome}, ${c.colore.toLowerCase()}. ${c.composizione}, ${c.grammatura}. Confezionato da ${LABORATORI[c.lab].nome} a ${LABORATORI[c.lab].citta}.`;
  return {
    title: c.nome,
    description: descrizione,
    alternates: { canonical: `/capi/${c.slug}` },
    openGraph: {
      title: `${c.nome} · GRUCCIA`,
      description: descrizione,
      images: [{ url: `/img/capi/${c.slug}-fronte.webp`, alt: `${c.nome}, davanti` }],
    },
  };
}

export default async function Pagina({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = trovaCapo(slug);
  if (!c) notFound();
  const i = COLLEZIONE.indexOf(c);
  const dopo = COLLEZIONE[(i + 1) % COLLEZIONE.length];
  const lab = LABORATORI[c.lab];
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: c.nome,
    description: c.descrizione.join(" "),
    image: ["fronte", "profilo", "spalle"].map((v) => `${MAISON.sito}/img/capi/${c.slug}-${v}.webp`),
    brand: { "@type": "Brand", name: MAISON.nome },
    color: c.colore,
    material: c.composizione,
    category: c.categoria,
    sku: `GR-${c.slug.toUpperCase()}`,
    manufacturer: { "@type": "Organization", name: lab.nome, address: lab.citta },
    offers: {
      "@type": "Offer",
      price: c.prezzo,
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      url: `${MAISON.sito}/capi/${c.slug}`,
      seller: { "@type": "ClothingStore", name: MAISON.nome },
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Scheda slug={c.slug} dopo={dopo.slug} />
    </>
  );
}
