// Dati generali del sito. L'indirizzo cambia da Vercel con NEXT_PUBLIC_SITE_URL
// (finché non c'è ybdstudio.it resta quello .vercel.app).

function urlSito() {
  const daEnv = process.env.NEXT_PUBLIC_SITE_URL;
  if (daEnv) return daEnv.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const SITO = {
  nome: "YBD Studio",
  significato: "Your Brand, Dynamic",
  url: urlSito(),
  email: process.env.NEXT_PUBLIC_CONTATTO_EMAIL || "ciao@ybdstudio.it",
};
