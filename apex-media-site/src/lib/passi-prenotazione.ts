/** I passi della prenotazione in home, in ordine: si contano (mai nomi, telefoni o testi) e si vedono nello Studio, scheda Numeri. */
export const PASSI_PRENOTAZIONE = ["prenota_click", "esigenze_scelte", "giorno_scelto", "orario_scelto", "dati_iniziati", "prenotazione_inviata"] as const;
export type PassoPrenotazione = (typeof PASSI_PRENOTAZIONE)[number];
export const eUnPasso = (e: string): e is PassoPrenotazione => (PASSI_PRENOTAZIONE as readonly string[]).includes(e);
