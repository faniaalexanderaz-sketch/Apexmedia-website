import type { Metadata } from "next";
import { Documento } from "@/componenti/Documento";
import { PreferenzeCookie } from "@/componenti/Cookie";

export const metadata: Metadata = { title: "Cookie", alternates: { canonical: "/cookie" } };

export default function Pagina() {
  return (
    <Documento
      titolo="Cookie" aggiornato="dicembre 2026"
      verifica="Elenco aggiornato a come funziona il nuovo sito. Da far leggere a un consulente insieme all’informativa sulla privacy."
    >
      <p>Ecco quali cookie e dati salvati nel browser usiamo, e a cosa servono.</p>

      <h2>Tecnici, sempre attivi</h2>
      <p>Servono a far funzionare il sito e non richiedono consenso. Tranne l’ultimo, non sono cookie in senso stretto ma dati salvati nella memoria del tuo browser.</p>
      <ul>
        <li><code>afc-cart</code>: il contenuto del carrello</li>
        <li><code>afc-biglietto</code>: il testo del biglietto che stai scrivendo</li>
        <li><code>afc-coupon-attivo</code>: il codice sconto inserito</li>
        <li><code>afc-ordine-pending</code>, <code>afc-acquisti-tracciati</code>: il riepilogo dell’ultimo ordine, per mostrarti la conferma</li>
        <li><code>afc-cookie-consent</code>: la tua scelta su questo avviso</li>
        <li><code>afc_sessione</code>: cookie che ti tiene dentro l’area clienti dopo che hai aperto il link ricevuto via email (30 giorni)</li>
      </ul>

      <h2>Di pagamento</h2>
      <p>Quando paghi con carta, Apple Pay o Google Pay vieni portata sulla pagina protetta del circuito di pagamento (Stripe), che può impostare i propri cookie tecnici per completare il pagamento e prevenire le frodi.</p>

      <h2>Di misurazione e pubblicità, solo se accetti</h2>
      <p>Usiamo Google Tag Manager per caricare, solo dopo il tuo consenso, gli strumenti di Google che ci aiutano a capire come viene usato il sito e a misurare le campagne (per esempio Google Analytics e Google Ads). Possono impostare cookie che riconoscono il tuo browser tra una visita e l’altra. Non si attivano finché non scegli «Accetta», e puoi rifiutarli senza che il sito smetta di funzionare.</p>

      <h2>Come cambiare idea</h2>
      <p>Puoi cambiare la tua scelta quando vuoi: <PreferenzeCookie /></p>
    </Documento>
  );
}
