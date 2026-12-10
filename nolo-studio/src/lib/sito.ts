// Dati generali del sito. L'indirizzo cambia da Vercel con NEXT_PUBLIC_SITE_URL
// (finché non c'è il dominio resta quello .vercel.app).

function urlSito() {
  const daEnv = process.env.NEXT_PUBLIC_SITE_URL;
  if (daEnv) return daEnv.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

/** Numero WhatsApp solo cifre, con prefisso (es. 393331234567). */
const WA = (process.env.NEXT_PUBLIC_WHATSAPP || "").replace(/\D/g, "");

export const SITO = {
  nome: "Nolo Studio",
  url: urlSito(),
  email: process.env.NEXT_PUBLIC_CONTATTO_EMAIL || "",
  whatsapp: WA,
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM || "",
};

/** Link WhatsApp con il messaggio già scritto. Senza numero porta alla scelta del contatto. */
export function linkWhatsApp(testo: string) {
  const t = encodeURIComponent(testo);
  return SITO.whatsapp ? `https://wa.me/${SITO.whatsapp}?text=${t}` : `https://wa.me/?text=${t}`;
}
