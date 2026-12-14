import { FAQ, SITO, isDaCompilare } from "@/config/site";

/** LocalBusiness: tutti i valori arrivano da site.ts */
export function localBusiness() {
  const { indirizzo } = SITO;
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${SITO.url}/#azienda`,
    name: SITO.nome,
    legalName: SITO.ragioneSociale,
    description:
      "Vendita, installazione, assistenza e riparazione di registratori di cassa telematici Olivetti ad Alessandria; calcolatrici scriventi, rotoli di carta e consumabili.",
    knowsAbout: ["Registratori di cassa telematici", "Assistenza registratori di cassa", "Olivetti", "Calcolatrici scriventi"],
    url: SITO.url,
    logo: `${SITO.url}/brand/bagnarino-srl/bagnarino-srl-orizzontale.png`,
    image: `${SITO.url}/opengraph-image`,
    telephone: SITO.telefono.e164,
    email: SITO.email,
    vatID: `IT${SITO.piva}`,
    foundingDate: String(SITO.dal),
    address: {
      "@type": "PostalAddress",
      streetAddress: indirizzo.via,
      postalCode: indirizzo.cap,
      addressLocality: indirizzo.citta,
      addressRegion: indirizzo.provincia,
      addressCountry: "IT",
    },
    geo: { "@type": "GeoCoordinates", latitude: indirizzo.geo.lat, longitude: indirizzo.geo.lng },
    hasMap: SITO.googleMapsUrl,
    areaServed: SITO.areaServita.map((n) => ({ "@type": "AdministrativeArea", name: n })),
    contactPoint: [
      { "@type": "ContactPoint", telephone: SITO.telefono.e164, contactType: "customer support", areaServed: "IT", availableLanguage: "it" },
      { "@type": "ContactPoint", telephone: SITO.telefonoNegozio.e164, contactType: "sales", areaServed: "IT", availableLanguage: "it" },
    ],
    sameAs: [SITO.sitoCoworking, ...SITO.social],
  };
}

/** FAQPage: entrano solo le domande con una risposta vera (i segnaposto restano fuori) */
export function faqPage() {
  const vere = FAQ.filter((f) => !isDaCompilare(f.risposta));
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: vere.map((f) => ({
      "@type": "Question",
      name: f.domanda,
      acceptedAnswer: { "@type": "Answer", text: f.risposta as string },
    })),
  };
}
