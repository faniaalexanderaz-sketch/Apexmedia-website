import { ANTICIPO, FAQ, PACCHETTI, RATE } from "@/lib/offerta";
import { SITO } from "@/lib/sito";

/** Dati per Google: attività (LocalBusiness), offerte dei pacchetti e domande frequenti. */
export default function DatiStrutturati() {
  const attivita = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${SITO.url}/#studio`,
    name: SITO.nome,
    url: SITO.url,
    logo: `${SITO.url}/logo.svg`,
    image: `${SITO.url}/opengraph-image`,
    description: `Siti web, landing page e app su misura a rate: ${ANTICIPO} € per partire, poi una rata al mese per ${RATE} mesi. Hosting, dominio, modifiche e assistenza inclusi.`,
    areaServed: { "@type": "Country", name: "Italia" },
    priceRange: "€€",
    ...(SITO.whatsapp ? { telephone: `+${SITO.whatsapp}` } : {}),
    ...(SITO.email ? { email: SITO.email } : {}),
    parentOrganization: { "@type": "Organization", name: "Apex Media", url: "https://infoapex.eu" },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Pacchetti",
      itemListElement: PACCHETTI.map((p) => ({
        "@type": "Offer",
        name: `${p.nome}: sito su misura`,
        description: p.perChi,
        price: p.subito,
        priceCurrency: "EUR",
        url: `${SITO.url}/#pacchetti`,
      })),
    },
  };
  const domande = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.filter((f) => !f.daConfermare).map((f) => ({
      "@type": "Question",
      name: f.d,
      acceptedAnswer: { "@type": "Answer", text: f.r },
    })),
  };
  return (
    <>
      {[attivita, domande].map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, "\\u003c") }} />
      ))}
    </>
  );
}
