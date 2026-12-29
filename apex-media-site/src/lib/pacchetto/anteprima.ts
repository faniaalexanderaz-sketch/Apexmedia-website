/**
 * true fuori dal sito pubblico (computer di sviluppo e anteprime di Vercel).
 * Serve per i segnaposto "[DA FORNIRE]": si vedono solo in anteprima, mai su infoapex.eu.
 */
export const inAnteprima = () => process.env.VERCEL_ENV !== "production";
