import { LOCALE, ORARI } from "@/data/locale";
import { CATEGORIE_MENU, MENU } from "@/data/menu";
import { hhmm } from "@/lib/tempo";

const GIORNI_SCHEMA = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const euro = (c: number) => (c / 100).toFixed(2);

/** schema.org: Restaurant con orari e menu completo. */
export function DatiStrutturati() {
  const url = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tondo-pizza.vercel.app";
  const dati = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: "Tondo · Pizza contemporanea",
    description: "Pizzeria contemporanea con impasto a 72 ore, asporto e consegna ad Alessandria. Attività dimostrativa, non reale.",
    url,
    telephone: "+390131000231",
    servesCuisine: ["Pizza", "Italiana"],
    priceRange: "€",
    acceptsReservations: false,
    address: {
      "@type": "PostalAddress",
      streetAddress: LOCALE.indirizzo,
      postalCode: LOCALE.cap,
      addressLocality: LOCALE.citta,
      addressRegion: "AL",
      addressCountry: "IT",
    },
    geo: { "@type": "GeoCoordinates", latitude: LOCALE.geo.lat, longitude: LOCALE.geo.lng },
    openingHoursSpecification: Object.entries(ORARI)
      .filter(([, o]) => o)
      .map(([g, o]) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: `https://schema.org/${GIORNI_SCHEMA[Number(g)]}`,
        opens: hhmm(o!.apre),
        closes: hhmm(o!.chiude),
      })),
    hasMenu: {
      "@type": "Menu",
      name: "Menu Tondo",
      inLanguage: "it",
      hasMenuSection: CATEGORIE_MENU.map((c) => ({
        "@type": "MenuSection",
        name: c.nome,
        hasMenuItem: MENU.filter((v) => v.categoria === c.id).map((v) => ({
          "@type": "MenuItem",
          name: v.nome,
          description: v.descrizione,
          offers: { "@type": "Offer", price: euro(v.prezzo), priceCurrency: "EUR" },
          ...(v.vegetariana ? { suitableForDiet: "https://schema.org/VegetarianDiet" } : {}),
        })),
      })),
    },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dati).replace(/</g, "\\u003c") }} />;
}
