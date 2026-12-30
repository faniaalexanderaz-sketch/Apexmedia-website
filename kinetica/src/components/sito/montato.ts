"use client";

import { useSyncExternalStore } from "react";

const niente = () => () => {};

/**
 * Falso sul server e nel primo disegno del browser, poi vero. La pagina è statica: tutto quello che
 * dipende da "adesso" (oggi, settimana, lezioni passate) si calcola solo dopo, altrimenti il testo
 * del server e quello del telefono non coincidono (errore React #418).
 */
export const useMontato = () => useSyncExternalStore(niente, () => true, () => false);
