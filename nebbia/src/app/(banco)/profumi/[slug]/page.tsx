import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FORMATI, PROFUMI, trovaProfumo } from "@data/profumi";
import { Foglio } from "@/components/organo/Foglio";

export function generateStaticParams() {
  return PROFUMI.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/profumi/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const p = trovaProfumo(slug);
  if (!p) return {};
  return {
    title: `${p.nome}, eau de parfum`,
    description: `${p.frase} Note: ${p.note.testa.join(", ")}; ${p.note.cuore.join(", ")}; ${p.note.fondo.join(", ")}. 50 ml 95 €, 100 ml 140 €, campioncino 6 €.`,
  };
}

export default async function Formula(props: PageProps<"/profumi/[slug]">) {
  const { slug } = await props.params;
  const p = trovaProfumo(slug);
  if (!p) notFound();
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${p.nome} · Nebbia`,
    description: `${p.frase} Prodotto dimostrativo: attività non reale.`,
    brand: { "@type": "Brand", name: "Nebbia" },
    offers: FORMATI.map((f) => ({ "@type": "Offer", name: f.nome, price: (f.prezzo / 100).toFixed(2), priceCurrency: "EUR", availability: "https://schema.org/InStock" })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Foglio slug={slug} />
    </>
  );
}
