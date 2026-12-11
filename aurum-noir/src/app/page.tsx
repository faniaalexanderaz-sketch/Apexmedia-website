import { CATEGORIE, getCatalogo } from "@/lib/catalog";
import { toCard } from "@/lib/catalog/card";
import { SITO } from "@/lib/site";
import { Hero } from "@/components/home/Hero";
import { TrustBar } from "@/components/layout/TrustBar";
import { Cercle, Icone, Intestazione, Occasioni, PannelloCategoria, RegaliAziendali, Riserva, Rito } from "@/components/home/Sezioni";
import { JsonLd } from "@/components/JsonLd";

export const revalidate = 3600;

const VETRINA: Record<string, { protagonista: string; mini: string[] }> = {
  caviale: { protagonista: "beluga", mini: ["oscietra-royal", "siberian-classic", "degustazione-tre-caviali"] },
  iberico: { protagonista: "jamon-cinco-jotas", mini: ["jamon-affettato-coltello", "jamon-joselito", "paleta-iberica"] },
  "eccellenze-italiane": { protagonista: "parmigiano-72-mesi", mini: ["parmigiano-72-mesi", "culatello-zibello", "aceto-tradizionale"] },
  tartufo: { protagonista: "tartufo-nero-pregiato", mini: ["tartufo-nero-pregiato", "burro-tartufo", "carpaccio-tartufo"] },
  "dal-mare": { protagonista: "granchio-reale", mini: ["salmone-selvaggio-affumicato", "wagyu-a5", "miele-manuka"] },
};

export default async function Home() {
  const catalogo = await getCatalogo();
  const trova = (s: string) => catalogo.find((p) => p.slug === s)!;
  const icone = catalogo.filter((p) => p.icona).map((p) => toCard(p));
  const riserva = catalogo.filter((p) => p.riserva);

  return (
    <>
      <JsonLd
        dati={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              "@id": `${SITO.url}/#organizzazione`,
              name: SITO.nomeEsteso,
              legalName: SITO.societa,
              url: SITO.url,
              logo: `${SITO.url}/icon.svg`,
              email: SITO.email,
              telephone: SITO.telefono,
              vatID: SITO.partitaIva,
              address: { "@type": "PostalAddress", streetAddress: SITO.sede, addressCountry: "IT" },
            },
            { "@type": "WebSite", "@id": `${SITO.url}/#sito`, url: SITO.url, name: SITO.nome, inLanguage: "it-IT", publisher: { "@id": `${SITO.url}/#organizzazione` } },
          ],
        }}
      />
      <Hero />

      <section aria-label="Le nostre garanzie" className="border-y border-filetto bg-noir/60">
        <div className="wrap py-10 md:py-12">
          <TrustBar />
        </div>
      </section>

      {/* sotto la piega: il browser le disegna solo quando ci si avvicina (content-visibility) */}
      <div className="cv-sezioni">
      <Icone prodotti={icone} />

      <section aria-labelledby="categorie-titolo">
        <div className="wrap pt-8 pb-4">
          <Intestazione id="categorie-titolo" numero="02" etichetta="La Boutique" titolo={<>Cinque mondi. <em>Un solo standard.</em></>} />
        </div>
        {CATEGORIE.filter((c) => VETRINA[c.id]).map((c, i) => (
          <PannelloCategoria key={c.id} c={c} indice={i} protagonista={trova(VETRINA[c.id].protagonista)} prodotti={VETRINA[c.id].mini.map((s) => toCard(trova(s)))} />
        ))}
      </section>

      <Occasioni />
      <Riserva prodotti={riserva} />
      <Rito />
      <RegaliAziendali />
      <Cercle />
      </div>
    </>
  );
}
