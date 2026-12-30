// I lavori: foto Unsplash ristampate con i due inchiostri del manifesto (scripts/stampa.py).
// Ogni foto porta al servizio da prenotare: prezzo e durata arrivano dal listino.
// Per un cliente vero si sostituiscono con le foto fatte in bottega.

export type Lavoro = { foto: string; w: number; h: number; alt: string; titolo: string; chi: "davide" | "samir"; servizio: string };

export const LAVORI: Lavoro[] = [
  { foto: "/stampe/disegno.webp", w: 825, h: 1100, alt: "Nuca con sfumatura alta e righe disegnate a rasoio sopra l'orecchio", titolo: "Sfumatura con disegno", chi: "samir", servizio: "sfumatura" },
  { foto: "/stampe/rasatura.webp", w: 720, h: 900, alt: "Uomo con i baffi e la schiuma da barba sulle guance, durante la rasatura", titolo: "Rasatura, baffi salvi", chi: "davide", servizio: "rasatura" },
  { foto: "/stampe/barba.webp", w: 825, h: 1100, alt: "Barba folta rifinita a forbice sotto il mento", titolo: "Barba a forbice", chi: "samir", servizio: "barba" },
  { foto: "/stampe/taglio.webp", w: 720, h: 900, alt: "Forbici e pettine che accorciano i capelli sopra l'orecchio", titolo: "Taglio a pettine", chi: "davide", servizio: "taglio" },
];
