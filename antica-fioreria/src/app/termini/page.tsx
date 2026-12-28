import type { Metadata } from "next";
import { BOTTEGA, indicizzabile } from "@/lib/bottega";
import { Documento } from "@/componenti/Documento";

export const metadata: Metadata = { title: "Condizioni di vendita", alternates: { canonical: "/termini" } };

export default function Pagina() {
  return (
    <Documento
      titolo="Condizioni di vendita" aggiornato="dicembre 2026"
      verifica="Testo adeguato al nuovo sito: reso gratuito, contrassegno e ritiro in bottega. Prima di pubblicarlo sul dominio vero va fatto leggere a un consulente."
    >
      <h2>Chi vende</h2>
      <p>{BOTTEGA.nome}, {BOTTEGA.via}, {BOTTEGA.citta}, P.IVA {BOTTEGA.partitaIva}. {!indicizzabile() && "Ragione sociale, numero REA e PEC: [DA CONFERMARE]. "}Contatti: <a href={`mailto:${BOTTEGA.email}`}>{BOTTEGA.email}</a>, {BOTTEGA.telefono}.</p>

      <h2>Prezzi e pagamento</h2>
      <p>I prezzi indicati sul sito sono in euro e comprensivi di IVA. Il pagamento avviene online al momento dell’ordine, con carta di credito o di debito, Apple Pay o Google Pay: l’ordine si considera confermato solo dopo il pagamento andato a buon fine. In alternativa puoi pagare in contrassegno, al corriere alla consegna, con un supplemento di 15,00&nbsp;€ che comprende la spedizione.</p>

      <h2>Consegna</h2>
      <p>Le composizioni vengono preparate e imballate in bottega e spedite con corriere assicurato in tutta Italia, di norma con consegna in 48/72 ore lavorative dall’ordine. La spedizione costa 12,00&nbsp;€ per le taglie S e M e 15,00&nbsp;€ per le taglie L e XL, ed è gratuita per gli ordini sopra 99&nbsp;€. Ad Alessandria è disponibile anche il ritiro gratuito in bottega. I tempi del corriere sono indicativi e possono allungarsi di un giorno per le isole e le zone remote.</p>

      <h2>Diritto di recesso</h2>
      <p>Le nostre composizioni sono artificiali, quindi beni non deperibili: hai diritto di recesso entro 14 giorni dalla consegna, ai sensi dell’art. 52 e seguenti del Codice del Consumo. Comunicacelo per iscritto a <a href={`mailto:${BOTTEGA.email}`}>{BOTTEGA.email}</a> entro il termine e rispedisci la composizione integra nella sua confezione: il rimborso avviene entro 14 giorni dal ricevimento del reso. Il reso è gratuito.</p>
      <p>Fanno eccezione le composizioni personalizzate, realizzate su tue specifiche indicazioni: essendo beni confezionati su misura sono escluse dal recesso (art. 59, comma 1, lettera c del Codice del Consumo).</p>

      <h2>Reclami e composizioni danneggiate</h2>
      <p>Se la composizione arriva danneggiata dal trasporto o non corrisponde a quanto ordinato, scrivici entro 24 ore dalla consegna con una foto: la sostituiamo o la rimborsiamo, a nostra scelta, il prima possibile.</p>

      <h2>Codici sconto</h2>
      <p>Il codice BENVENUTO10 dà il 10% di sconto sul primo ordine ed è riservato a chi è iscritto alla newsletter con la stessa email usata per ordinare.</p>

      <h2>Legge applicabile</h2>
      <p>Le presenti condizioni sono regolate dalla legge italiana. Per qualunque controversia resta comunque valida la disciplina a tutela del consumatore prevista dal Codice del Consumo.</p>
    </Documento>
  );
}
