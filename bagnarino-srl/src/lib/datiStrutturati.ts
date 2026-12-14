import { SITO } from "@/config/site";
import type { Contenuti } from "@/lib/contenuti";

/** LocalBusiness: dati tecnici da site.ts, contatti e indirizzo da quelli aggiornati dalla titolare */
export function localBusiness(c: Contenuti) {
  const { comune } = c;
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
    telephone: c.telefono.e164,
    email: comune.email,
    vatID: `IT${SITO.piva}`,
    foundingDate: String(SITO.dal),
    address: {
      "@type": "PostalAddress",
      streetAddress: comune.indirizzo,
      postalCode: comune.cap,
      addressLocality: comune.citta,
      addressRegion: comune.provincia,
      addressCountry: "IT",
    },
    geo: { "@type": "GeoCoordinates", latitude: SITO.indirizzo.geo.lat, longitude: SITO.indirizzo.geo.lng },
    hasMap: c.mappe.url,
    areaServed: SITO.areaServita.map((n) => ({ "@type": "AdministrativeArea", name: n })),
    contactPoint: [
      { "@type": "ContactPoint", telephone: c.telefono.e164, contactType: "customer support", areaServed: "IT", availableLanguage: "it" },
      { "@type": "ContactPoint", telephone: c.telefonoNegozio.e164, contactType: "sales", areaServed: "IT", availableLanguage: "it" },
    ],
    sameAs: [c.urlCoworking, ...c.social],
  };
}

/** FAQPage: le domande visibili sul sito (quelle senza risposta restano fuori) */
export function faqPage(domande: { domanda: string; risposta: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: domande.map((f) => ({
      "@type": "Question",
      name: f.domanda,
      acceptedAnswer: { "@type": "Answer", text: f.risposta },
    })),
  };
}
