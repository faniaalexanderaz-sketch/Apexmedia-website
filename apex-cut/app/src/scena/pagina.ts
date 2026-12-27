// Ingresso del file caricato dalla pagina del video: espone una sola funzione.
import { avvia } from "./motore3d";

(window as unknown as { ApexScena: { avvia: typeof avvia } }).ApexScena = { avvia };
