import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GUIDE, getGuida } from "@/lib/guide";
import { getProdotti } from "@/lib/catalog";
import { toCard } from "@/lib/catalog/card";
import { SITO, OG_IMMAGINE } from "@/lib/site";
import { Chiusura, Prosa, Testata } from "@/components/pagina/Pagina";
import { ProductCard } from "@/components/product/ProductCard";
import { JsonLd } from "@/components/JsonLd";

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDE.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guide/[slug]">): Promise<Metadata> {
  const g = getGuida((await params).slug);
  if (!g) return {};
  return {
    title: g.titoloSeo,
    description: g.descrizione,
    alternates: { canonical: `/guide/${g.slug}` },
    openGraph: { type: "article", title: g.titoloSeo, description: g.descrizione, images: OG_IMMAGINE },
  };
}

export default async function Pagina({ params }: PageProps<"/guide/[slug]">) {
  const g = getGuida((await params).slug);
  if (!g) notFound();
  const prodotti = (await getProdotti(g.prodotti)).map((p) => toCard(p));
  return (
    <>
      <JsonLd
        dati={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Article",
              headline: g.titoloSeo,
              description: g.descrizione,
              dateModified: g.aggiornata,
              inLanguage: "it-IT",
              mainEntityOfPage: `${SITO.url}/guide/${g.slug}`,
              author: { "@type": "Organization", name: SITO.nome },
              publisher: { "@type": "Organization", name: SITO.nome, logo: { "@type": "ImageObject", url: `${SITO.url}/icon.svg` } },
            },
            {
              "@type": "FAQPage",
              mainEntity: g.faq.map((f) => ({ "@type": "Question", name: f.d, acceptedAnswer: { "@type": "Answer", text: f.r } })),
            },
          ],
        }}
      />
      <Testata atmo={g.atmo} voci={[{ nome: "Guide", href: "/guide" }, { nome: g.titolo, href: `/guide/${g.slug}` }]} etichetta={g.etichetta} titolo={g.titolo} testo={g.descrizione}>
        <p className="etichetta mt-5 text-cenere">
          {g.lettura} min · aggiornata il {new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(g.aggiornata))}
        </p>
      </Testata>
      <div className="wrap grid gap-16 pb-10 lg:grid-cols-12">
        <article className="lg:col-span-7">
          <Prosa blocchi={g.blocchi} />
          <section className="mt-16" aria-labelledby="faq">
            <h2 id="faq" className="titolo text-4xl">
              Domande frequenti
            </h2>
            <div className="mt-6 divide-y divide-filetto border-y border-filetto">
              {g.faq.map((f) => (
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
        </article>
        <aside className="lg:col-span-5" aria-labelledby="da-provare">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+24px)]">
            <p id="da-provare" className="etichetta text-aurum">
              Citati in questa guida
            </p>
            <ul className="mt-6 grid grid-cols-2 gap-4">
              {prodotti.map((p) => (
                <li key={p.slug}>
                  <ProductCard p={p} mostraProduttore={false} />
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
      <Chiusura titolo={<>Pronto per <em>il rito</em>?</>} cta={g.cta.testo} href={g.cta.href} secondaria={{ testo: "Tutte le guide", href: "/guide" }} />
    </>
  );
}
