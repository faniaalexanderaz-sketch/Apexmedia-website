import { FARMACIA } from "@/lib/dati";

// Schema.org Pharmacy: orari e indirizzo leggibili dai motori di ricerca.
export function DatiStrutturati() {
  const dati = {
    "@context": "https://schema.org",
    "@type": "Pharmacy",
    name: FARMACIA.nome,
    telephone: FARMACIA.telefono,
    address: {
      "@type": "PostalAddress",
      streetAddress: FARMACIA.via,
      postalCode: "15121",
      addressLocality: "Alessandria",
      addressRegion: "AL",
      addressCountry: "IT",
    },
    openingHoursSpecification: [
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:30", closes: "12:30" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "15:00", closes: "19:30" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "08:30", closes: "12:30" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "15:30", closes: "19:00" },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dati) }} />;
}
