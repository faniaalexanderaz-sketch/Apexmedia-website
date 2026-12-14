import { euro } from "@/content/riempi";
import type { PrezzoSito } from "@/lib/contenuti";

/** "31 gennaio" da "2027-01-31" */
export function giornoInChiaro(data: string): string {
  const [a, m, g] = data.split("-").map(Number);
  return new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(a, m - 1, g, 12)));
}

/** Il prezzo da pagare oggi: l'offerta se c'è, altrimenti il prezzo pieno */
export const daPagare = (p: PrezzoSito) => p.offerta ?? p.prezzo;

/**
 * Un prezzo come lo decide la titolare:
 * - nascosto → la scritta "Prezzo su richiesta";
 * - in offerta → prezzo pieno barrato e offerta in evidenza;
 * - altrimenti il prezzo e basta.
 * `className` è la classe del prezzo normale (.calcolatrice-prezzo, .prodotto-prezzo).
 */
export function Prezzo({ p, className, suRichiesta }: { p: PrezzoSito; className: string; suRichiesta: string }) {
  if (!p.mostra || p.prezzo === null) return <p className={`${className} prezzo-su-richiesta`}>{suRichiesta}</p>;
  if (p.offerta !== undefined) {
    return (
      <p className={`${className} prezzo-in-offerta`} aria-label={`Prezzo in offerta ${euro(p.offerta)} euro, invece di ${euro(p.prezzo)} euro`}>
        <s aria-hidden="true">{euro(p.prezzo)} €</s>
        <strong aria-hidden="true">
          {euro(p.offerta)}
          <span> €</span>
        </strong>
      </p>
    );
  }
  return (
    <p className={className} aria-label={`Prezzo ${euro(p.prezzo)} euro`}>
      {euro(p.prezzo)}
      <span> €</span>
    </p>
  );
}
