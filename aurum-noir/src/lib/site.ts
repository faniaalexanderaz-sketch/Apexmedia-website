// Dati fissi della Maison. I campi segnati DA COMPLETARE vanno sostituiti
// con quelli reali prima della messa online (visura camerale, PEC, numero WhatsApp).

export const SITO = {
  nome: "Aurum Noir",
  nomeEsteso: "Aurum Noir — Maison de l'Exceptionnel",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://aurumnoir.it").replace(/\/$/, ""),
  promessa: "L'oro nero. E tutto ciò che merita di stargli accanto.",
  sottotitolo:
    "Caviale, ibérico de bellota ed eccellenze rare. Selezionati all'origine, consegnati come un rito.",
  descrizione:
    "Boutique gourmet online: caviale d'allevamento con codice CITES, jamón 100% ibérico de bellota, Culatello, Parmigiano 72 mesi, tartufo. Catena del freddo 0–4 °C e consegna refrigerata in 24/48 h.",

  // DA COMPLETARE con i dati della visura
  societa: "Aurum Noir S.r.l.",
  sede: "Via Montenapoleone 0, 20121 Milano (MI)",
  partitaIva: "IT00000000000",
  rea: "MI-0000000",
  capitale: "Capitale sociale 10.000 € i.v.",
  pec: "aurumnoir@pec.it",
  email: "concierge@aurumnoir.it",
  telefono: "+39 02 0000 0000",
  /** Numero WhatsApp del concierge, solo cifre con prefisso internazionale */
  whatsapp: "390200000000",
  orariConcierge: "Lun–Sab, 9:00–19:00",
} as const;

/** Operatore responsabile delle informazioni alimentari (Reg. UE 1169/2011, art. 8) */
export const OPERATORE = `${SITO.societa}, ${SITO.sede}`;

export const SPEDIZIONE = {
  /** Soglia per la spedizione refrigerata gratuita (centesimi) */
  sogliaGratuita: 25000,
  costi: { ambiente: 1200, refrigerato: 2400, surgelato: 3200 },
  /** Ordini confermati entro quest'ora (Europe/Rome) partono in giornata */
  orarioLimite: 12,
  fuso: "Europe/Rome",
} as const;

export const catalogoDemo = !process.env.SHOPIFY_STORE_DOMAIN || !process.env.SHOPIFY_STOREFRONT_TOKEN;

/** Immagine di anteprima dei link (WhatsApp, social): foto dell'hero, 1200×630. */
export const OG_IMMAGINE = [{ url: "/og.jpg", width: 1200, height: 630, alt: "AURUM NOIR, caviale e eccellenze gourmet" }];
