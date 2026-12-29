import type { Metadata } from "next";
import Link from "next/link";
import { BOTTEGA, indicizzabile } from "@/lib/bottega";
import { Documento } from "@/componenti/Documento";

export const metadata: Metadata = { title: "Informativa sulla privacy", alternates: { canonical: "/privacy" } };

export default function Pagina() {
  return (
    <Documento
      titolo="Informativa sulla privacy" aggiornato="dicembre 2026"
      verifica="La versione precedente diceva che i dati restavano solo sul dispositivo: non era più vero, perché gli ordini sono salvati su un database. Questo testo descrive come funziona davvero il sito; va fatto leggere a un consulente prima di pubblicarlo sul dominio vero (fornitori, tempi di conservazione, basi giuridiche)."
    >
      <p>Questa pagina spiega quali dati raccogliamo su anticafioreriadelcentro.it, perché, e come li trattiamo. Titolare del trattamento: {BOTTEGA.nome}, {BOTTEGA.via}, {BOTTEGA.citta}, P.IVA {BOTTEGA.partitaIva}, contattabile a <a href={`mailto:${BOTTEGA.email}`}>{BOTTEGA.email}</a>.</p>

      <h2>Quali dati raccogliamo</h2>
      <ul>
        <li><strong>Quando ordini:</strong> email, nome di chi riceve, telefono, indirizzo di consegna, il testo del biglietto, le composizioni ordinate e l’importo.</li>
        <li><strong>Quando ti iscrivi alla newsletter:</strong> la tua email.</li>
        <li><strong>Quando entri nell’area clienti:</strong> la tua email, per mandarti il link di accesso. Non usiamo password.</li>
        <li><strong>Quando ci scrivi su WhatsApp o via email:</strong> quello che ci scrivi tu.</li>
      </ul>

      <h2>Perché li usiamo</h2>
      <p>Per preparare e consegnare l’ordine, mandarti la conferma, rispondere alle tue richieste e rispettare gli obblighi fiscali. La newsletter parte solo se ti iscrivi.</p>

      <h2>Dove sono salvati e chi li riceve</h2>
      <ul>
        <li>Gli ordini e le iscrizioni alla newsletter sono salvati in un database gestito dal nostro fornitore di hosting (Vercel, con database Postgres di Neon).</li>
        <li>Le email di conferma partono tramite un servizio di invio (SendGrid).</li>
        <li>I pagamenti con carta, Apple Pay e Google Pay sono gestiti da Stripe, che riceve solo quanto serve a completare il pagamento. Non vediamo né conserviamo il numero della tua carta.</li>
        <li>Nome, telefono e indirizzo passano al corriere per la consegna.</li>
      </ul>
      <p>Il carrello, il testo del biglietto e la scelta sui cookie restano invece nella memoria del tuo browser.</p>

      <h2>Per quanto tempo</h2>
      <p>I dati degli ordini si conservano per il tempo richiesto dalle norme fiscali. {!indicizzabile() && "Tempi esatti: [DA CONFERMARE]. "}L’iscrizione alla newsletter dura finché non chiedi di toglierla.</p>

      <h2>Newsletter</h2>
      <p>Se ti iscrivi usiamo la tua email solo per le novità della bottega. Per non riceverla più rispondi a una delle nostre email o scrivi a <a href={`mailto:${BOTTEGA.email}`}>{BOTTEGA.email}</a>.</p>

      <h2>I tuoi diritti</h2>
      <p>Puoi chiederci in ogni momento di vedere, correggere o cancellare i tuoi dati scrivendo a <a href={`mailto:${BOTTEGA.email}`}>{BOTTEGA.email}</a>. Hai anche il diritto di rivolgerti al Garante per la protezione dei dati personali.</p>

      <h2>Cookie</h2>
      <p>Per i dettagli sui cookie usati dal sito leggi la <Link href="/cookie">pagina sui cookie</Link>.</p>
    </Documento>
  );
}
