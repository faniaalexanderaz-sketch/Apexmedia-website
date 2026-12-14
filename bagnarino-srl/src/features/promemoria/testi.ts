import type { Contenuti } from "@/lib/contenuti";
import type { MessaggiPromemoria } from "./regole";

/** Gli avvisi di errore del promemoria, scelti dalla titolare: servono al modulo e al server */
export function messaggiPromemoria(c: Contenuti): MessaggiPromemoria {
  return {
    nome: c.t("tutte.errori.nome"),
    telefonoVuoto: c.t("prodotti.promemoria.errore-telefono"),
    telefono: c.t("tutte.errori.telefono"),
    attivita: c.t("prodotti.promemoria.errore-attivita"),
    dataVuota: c.t("prodotti.promemoria.errore-data"),
    dataFutura: c.t("prodotti.promemoria.errore-data-futura"),
    dataVecchia: c.t("prodotti.promemoria.errore-data-vecchia"),
    privacy: c.t("prodotti.promemoria.errore-privacy"),
    generico: c.t("prodotti.promemoria.errore-generico"),
    troppe: c.t("tutte.errori.troppe"),
  };
}
