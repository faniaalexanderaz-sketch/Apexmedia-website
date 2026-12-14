import "server-only";

/**
 * Indirizzo del sito del coworking, che ospita anche l'app di gestione della titolare.
 * Si imposta con SITO_COWORKING_URL (COWORKING_URL è il nome vecchio, ancora accettato).
 * Questo è l'UNICO punto in cui l'indirizzo è scritto a mano: è il ripiego per lo sviluppo
 * in locale. Tutti i link "vai al coworking" e le chiamate all'app passano da qui.
 */
const RIPIEGO_LOCALE = "https://bagnarinocoworking.it";

const DA_VARIABILE = (process.env.SITO_COWORKING_URL || process.env.COWORKING_URL || "").trim();

/** true se l'indirizzo arriva da una variabile (serve per consegnare le richieste) */
export const COWORKING_CONFIGURATO = DA_VARIABILE !== "";

export const URL_COWORKING = (DA_VARIABILE || RIPIEGO_LOCALE).replace(/\/+$/, "");

/** Link verso il coworking con le UTM richieste dal brief */
export const LINK_COWORKING = `${URL_COWORKING}/?utm_source=sito_assistenza&utm_medium=referral`;
