import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORIE, categoria, prodottiDi } from "@/lib/catalogo";
import { TETTO_PENSIERO, pensieri } from "@/lib/home";
import { stagioneAttiva } from "@/lib/stagioni";
import { BOTTEGA } from "@/lib/bottega";
import { Catalogo } from "@/componenti/Catalogo";

export const revalidate = 3600;
export const dynamicParams = false;

const PENSIERI = {
  id: "fino-a-50", nome: `Fino a ${TETTO_PENSIERO}\u00a0€`, titolo: `Pensieri fino a ${TETTO_PENSIERO}\u00a0€`,
  testo: "Composizioni piccole e curate per dire grazie, auguri o bentornata. Confezione regalo e biglietto scritto a mano sono in omaggio.",
};

export function generateStaticParams() {
  return [...CATEGORIE.map((c) => ({ categoria: c.id })), { categoria: PENSIERI.id }];
}

function trova(id: string) {
  if (id === PENSIERI.id) return { ...PENSIERI, prodotti: pensieri() };
  const c = categoria(id);
  return c ? { ...c, prodotti: prodottiDi(c.id) } : null;
}

export async function generateMetadata({ params }: { params: Promise<{ categoria: string }> }): Promise<Metadata> {
  const c = trova((await params).categoria);
  if (!c) return {};
  return { title: c.titolo, description: c.testo, alternates: { canonical: `/collezioni/${c.id}` } };
}

export default async function Pagina({ params }: { params: Promise<{ categoria: string }> }) {
  const c = trova((await params).categoria);
  if (!c) notFound();
  const briciole = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Composizioni", item: `${BOTTEGA.dominio}/composizioni` },
      { "@type": "ListItem", position: 2, name: c.nome, item: `${BOTTEGA.dominio}/collezioni/${c.id}` },
    ],
  };
  return (
    <>
      <Catalogo titolo={c.titolo} testo={c.testo} prodotti={c.prodotti} attiva={c.id} stagione={stagioneAttiva()} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(briciole) }} />
    </>
  );
}
