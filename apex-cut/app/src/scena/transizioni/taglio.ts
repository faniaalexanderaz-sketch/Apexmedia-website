import type { Transizione } from "./tipi";

/** Taglio netto: nessun movimento aggiunto. */
export default { id: "taglio", nome: "Taglio netto", uso: "taglio", calcola: () => ({}) } satisfies Transizione;
