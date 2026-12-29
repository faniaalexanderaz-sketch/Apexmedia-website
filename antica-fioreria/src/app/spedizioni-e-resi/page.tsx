import type { Metadata } from "next";
import Link from "next/link";
import { BOTTEGA } from "@/lib/bottega";
import { Documento } from "@/componenti/Documento";

export const metadata: Metadata = {
  title: "Spedizioni, ritiro in bottega e resi",
  description: "Spedizione assicurata in tutta Italia in 48/72 ore, 12 € o 15 €, gratuita sopra 99 €. Ritiro gratuito in bottega ad Alessandria. Reso gratuito entro 14 giorni.",
  alternates: { canonical: "/spedizioni-e-resi" },
};

export default function Pagina() {
  return (
    <Documento titolo="Spedizioni, ritiro e resi">
      <h2>Spedizione</h2>
      <p>Prepariamo e imballiamo ogni composizione in bottega e la spediamo con corriere assicurato in tutta Italia. La consegna avviene di norma in 48/72 ore lavorative dall’ordine. Per le isole e le zone remote può servire un giorno in più.</p>
      <table>
        <caption className="solo-lettori">Costi di spedizione</caption>
        <thead><tr><th scope="col">Taglia</th><th scope="col">Costo</th></tr></thead>
        <tbody>
          <tr><th scope="row">S e M</th><td className="prezzo">12,00&nbsp;€</td></tr>
          <tr><th scope="row">L e XL</th><td className="prezzo">15,00&nbsp;€</td></tr>
          <tr><th scope="row">Ordini sopra 99&nbsp;€</th><td>Gratuita</td></tr>
          <tr><th scope="row">Contrassegno</th><td><span className="prezzo">15,00&nbsp;€</span>, spedizione compresa</td></tr>
        </tbody>
      </table>
      <p>Le composizioni con base in ceramica o vetro viaggiano con imballo rinforzato. Il Pino Bonsai Premium ha una spedizione dedicata, indicata nella sua scheda.</p>

      <h2>Ritiro in bottega</h2>
      <p>Il ritiro è gratuito. Scegli «Ritiro in bottega» al momento del pagamento: ti scriviamo quando la composizione è pronta. Siamo in {BOTTEGA.via}, {BOTTEGA.citta}. {BOTTEGA.orari}. {BOTTEGA.chiusura}.</p>

      <h2>Resi</h2>
      <p>Hai 14 giorni dalla consegna per restituire una composizione, e il reso è gratuito. Scrivici a <a href={`mailto:${BOTTEGA.email}`}>{BOTTEGA.email}</a> con il numero d’ordine e rispediscila integra nella sua confezione: ti rimborsiamo entro 14 giorni da quando la riceviamo. Le composizioni fatte su misura, su tue indicazioni, non si possono restituire.</p>

      <h2>Se arriva danneggiata</h2>
      <p>Scrivici entro 24 ore dalla consegna con una foto: la sostituiamo o la rimborsiamo.</p>

      <p>I dettagli sono nelle <Link href="/termini">condizioni di vendita</Link>.</p>
    </Documento>
  );
}
