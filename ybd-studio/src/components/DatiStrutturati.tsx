import { FAQ, TUTTI_I_PIANI as PIANI, PROVA, prezzoAnnuo } from "@/lib/offerta";
import { SITO } from "@/lib/sito";

export function Organizzazione() {
  const dati = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "YBD Studio",
    alternateName: SITO.significato,
    url: SITO.url,
    logo: `${SITO.url}/logo.svg`,
    email: SITO.email,
    parentOrganization: { "@type": "Organization", name: "Apex Media", url: "https://infoapex.eu" },
  };
  return <Ld dati={dati} />;
}

export function Offerte() {
  const offerte = [
    {
      "@type": "Offer",
      name: "Prova: 1 video da 15 secondi",
      price: PROVA.prezzo,
      priceCurrency: "EUR",
      url: `${SITO.url}/prova`,
    },
    ...PIANI.flatMap((p) => [
      {
        "@type": "Offer",
        name: `${p.nome} mensile`,
        price: p.mensile,
        priceCurrency: "EUR",
        url: `${SITO.url}/prezzi`,
        priceSpecification: { "@type": "UnitPriceSpecification", price: p.mensile, priceCurrency: "EUR", billingDuration: "P1M" },
      },
      {
        "@type": "Offer",
        name: `${p.nome} annuale`,
        price: prezzoAnnuo(p),
        priceCurrency: "EUR",
        url: `${SITO.url}/prezzi`,
        priceSpecification: { "@type": "UnitPriceSpecification", price: prezzoAnnuo(p), priceCurrency: "EUR", billingDuration: "P1Y" },
      },
    ]),
  ];
  const dati = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "Video animati in abbonamento",
    description: "Video animati brevi per Reels, TikTok, Shorts e annunci, consegnati in 48 ore con revisioni illimitate.",
    brand: { "@type": "Brand", name: "YBD Studio" },
    image: `${SITO.url}/opengraph-image`,
    offers: offerte,
  };
  return <Ld dati={dati} />;
}

export function DomandeLd() {
  const dati = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.d, acceptedAnswer: { "@type": "Answer", text: f.r } })),
  };
  return <Ld dati={dati} />;
}

function Ld({ dati }: { dati: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(dati).replace(/</g, "\\u003c") }}
    />
  );
}
