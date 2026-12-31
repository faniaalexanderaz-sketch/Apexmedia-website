import { cacheLife } from "next/cache";
import { offertaAttiva, prezzi } from "@content/pacchetto-2027";
import { oggiRoma, prossimiGiorni } from "./giorni";

/**
 * Lo stato dell'offerta in questo momento: attiva o scaduta, prezzi da mostrare, data di oggi e prossimi giorni prenotabili.
 * Le pagine restano statiche (veloci, leggibili senza JavaScript) e si rigenerano da sole ogni 5 minuti:
 * così dopo la scadenza i prezzi barrati spariscono senza toccare nulla.
 */
export async function statoOfferta() {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 });
  const adesso = new Date();
  const attiva = offertaAttiva(adesso);
  return { attiva, prezzi: prezzi(attiva), oggi: oggiRoma(adesso), giorni: prossimiGiorni(adesso) };
}
