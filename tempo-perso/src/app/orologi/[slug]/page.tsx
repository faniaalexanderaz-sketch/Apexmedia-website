import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OROLOGI, trovaOrologio } from "@data/orologi";
import { BOTTEGA } from "@data/bottega";
import { Scheda } from "@/components/negozio/Scheda";

export function generateStaticParams() {
  return OROLOGI.map((o) => ({ slug: o.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const o = trovaOrologio((await params).slug);
  if (!o) return {};
  return {
    title: `${o.nome}, ${o.diametro} mm, ${o.movimento.toLowerCase()}`,
    description: `${o.riga} ${o.cassa}, riserva di carica ${o.riserva} ore, ${o.impermeabilita}. ${o.prezzo} € IVA inclusa, spedizione assicurata gratuita, garanzia 3 anni.`,
    openGraph: { images: [{ url: `/img/orologi/${o.slug}-34.webp`, width: 1280, height: 1600 }] },
  };
}

export default async function Pagina({ params }: { params: Promise<{ slug: string }> }) {
  const o = trovaOrologio((await params).slug);
  if (!o) notFound();
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `Tempo Perso ${o.nome}`,
    description: o.descrizione,
    image: `${BOTTEGA.sito}/img/orologi/${o.slug}-34.webp`,
    brand: { "@type": "Brand", name: "Tempo Perso" },
    material: o.cassa,
    offers: { "@type": "Offer", price: o.prezzo, priceCurrency: "EUR", availability: "https://schema.org/InStock", url: `${BOTTEGA.sito}/orologi/${o.slug}` },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Scheda slug={o.slug} />
    </>
  );
}
