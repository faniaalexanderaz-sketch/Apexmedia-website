import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BOTTEGA, indicizzabile, whatsapp } from "@/lib/bottega";
import { NEGOZIO, PRODOTTI, categoria, prodottoDaSlug } from "@/lib/catalogo";
import { arrivoStimato } from "@/lib/consegna";
import { misureDi, visteDi } from "@/lib/misure";
import { euro, giornoEsteso } from "@/lib/testo";
import { Acquisto } from "@/componenti/Acquisto";
import { ConfrontoTaglie } from "@/componenti/ConfrontoTaglie";
import { Galleria } from "@/componenti/Galleria";
import { Scheda } from "@/componenti/Scheda";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return PRODOTTI.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = prodottoDaSlug((await params).slug);
  if (!p) return {};
  const descrizione = `${p.breve} Fatta a mano ad Alessandria, spedita in tutta Italia in 48/72 ore. ${p.taglie.length > 1 ? "Da " : ""}${euro(p.prezzoDa)}.`;
  return {
    title: `${p.nome}, composizione di fiori artificiali`,
    description: descrizione,
    alternates: { canonical: `/composizioni/${p.slug}` },
    openGraph: { title: p.nome, description: descrizione, images: [{ url: p.copertina }], type: "website" },
  };
}

export default async function Pagina({ params }: { params: Promise<{ slug: string }> }) {
  const p = prodottoDaSlug((await params).slug);
  if (!p) notFound();

  const misure = misureDi(p.id);
  // la categoria del percorso è la prima della composizione che ha una pagina
  const cat = p.categorie.map(categoria).find(Boolean);
  const stima = arrivoStimato();
  const arrivo = `Se ordini oggi arriva tra ${giornoEsteso(stima.dal)} e ${giornoEsteso(stima.al)}. È una stima: isole e zone remote un giorno in più.`;
  // altre composizioni: stessa categoria, poi le più vicine per prezzo
  const vicine = PRODOTTI.filter((x) => x.id !== p.id)
    .sort((a, b) =>
      Number(b.categorie.includes(cat?.id ?? "")) - Number(a.categorie.includes(cat?.id ?? "")) ||
      Math.abs(a.prezzoDa - p.prezzoDa) - Math.abs(b.prezzoDa - p.prezzoDa))
    .slice(0, 4);

  const indirizzo = `${BOTTEGA.dominio}/composizioni/${p.slug}`;
  const datiProdotto = {
    "@context": "https://schema.org", "@type": "Product", name: p.nome, description: p.lunga, sku: p.id,
    image: [`${BOTTEGA.dominio}${p.copertina}`], brand: { "@type": "Brand", name: BOTTEGA.nome }, material: "Fiori artificiali in seta e real touch",
    offers: {
      "@type": "AggregateOffer", priceCurrency: "EUR", lowPrice: p.prezzoDa.toFixed(2), highPrice: p.prezzoA.toFixed(2), offerCount: p.taglie.length,
      offers: p.taglie.map((t) => ({
        "@type": "Offer", name: p.tagliaUnica ? p.nome : `${p.nome}, taglia ${t.nome}`, price: t.prezzo.toFixed(2), priceCurrency: "EUR",
        availability: "https://schema.org/InStock", itemCondition: "https://schema.org/NewCondition",
        url: p.tagliaUnica ? indirizzo : `${indirizzo}?taglia=${t.id}`, seller: { "@id": `${BOTTEGA.dominio}/#bottega` },
        shippingDetails: {
          "@type": "OfferShippingDetails", shippingDestination: { "@type": "DefinedRegion", addressCountry: "IT" },
          shippingRate: { "@type": "MonetaryAmount", currency: "EUR", value: (t.spedizione <= 15 && t.prezzo >= NEGOZIO.sogliaSpedizioneGratis ? 0 : t.spedizione).toFixed(2) },
        },
        hasMerchantReturnPolicy: {
          "@type": "MerchantReturnPolicy", applicableCountry: "IT", returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
          merchantReturnDays: 14, returnFees: "https://schema.org/FreeReturn", returnMethod: "https://schema.org/ReturnByMail",
        },
      })),
    },
  };
  const briciole = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Composizioni", item: `${BOTTEGA.dominio}/composizioni` },
      ...(cat ? [{ "@type": "ListItem", position: 2, name: cat.nome, item: `${BOTTEGA.dominio}/collezioni/${cat.id}` }] : []),
      { "@type": "ListItem", position: cat ? 3 : 2, name: p.nome, item: indirizzo },
    ],
  };

  return (
    <>
      <div className="contenitore prodotto">
        <nav className="briciole" aria-label="Percorso">
          <ol>
            <li><Link href="/composizioni">Composizioni</Link></li>
            {cat && <li><Link href={`/collezioni/${cat.id}`}>{cat.nome}</Link></li>}
            <li aria-current="page">{p.nome}</li>
          </ol>
        </nav>

        <div className="prodotto__griglia">
          <Galleria img={p.immagine} alt={`${p.nome}: ${p.breve}`} nome={p.nome} viste={visteDi(p.id)} />

          <div className="prodotto__testi">
            <h1 className="titolo-2">{p.nome}</h1>
            <p className="testo prodotto__breve">{p.breve}</p>
            <Acquisto p={p} misure={misure} soglia={NEGOZIO.sogliaSpedizioneGratis} arrivo={arrivo} bozza={!indicizzabile()} />
          </div>
        </div>

        <div className="prodotto__sotto">
          <section className="prodotto__racconto" aria-labelledby="racconto-titolo">
            <h2 className="nome" id="racconto-titolo">Com’è fatta</h2>
            <p className="testo">{p.lunga}</p>
            <dl className="fatti">
              <div><dt className="dato">Materiali</dt><dd>Fiori artificiali in seta e real touch</dd></div>
              <div><dt className="dato">Lavorazione</dt><dd>Composta a mano nella bottega di Alessandria</dd></div>
              <div><dt className="dato">Cura</dt><dd>Una spolverata ogni tanto. Niente acqua, niente luce</dd></div>
              {p.fragile && <div><dt className="dato">Spedizione</dt><dd>Base in ceramica o vetro: viaggia con imballo rinforzato</dd></div>}
            </dl>
          </section>
          <aside className="prodotto__misura">
            <h2 className="nome">La vuoi in altri colori?</h2>
            <p className="testo">Possiamo rifarla nei toni che preferisci o in un’altra misura. Scrivici com’è la stanza: ti mandiamo una proposta con il prezzo.</p>
            <a className="pulsante pulsante--linea" href={whatsapp(`Buongiorno, vorrei una composizione su misura a partire da «${p.nome}».`)} rel="noopener">
              Chiedi una composizione su misura
            </a>
          </aside>
        </div>

        <ConfrontoTaglie p={p} misure={misure} />

        <section className="prodotto__altre" aria-labelledby="altre-titolo">
          <h2 className="titolo-2" id="altre-titolo">Altre composizioni</h2>
          <div className="scaffale">
            {vicine.map((v) => <Scheda key={v.id} p={v} />)}
          </div>
        </section>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datiProdotto) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(briciole) }} />
    </>
  );
}
