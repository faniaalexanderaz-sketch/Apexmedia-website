import type { Metadata } from "next";
import Legale from "@/components/Legale";
import { TITOLARE } from "@/lib/titolare";
import { SITO } from "@/lib/sito";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Come Nolo Studio tratta i dati di chi visita il sito e prenota.",
  alternates: { canonical: "/privacy" },
};

// BOZZA: da far controllare a un professionista (GDPR) prima di vendere.
export default function Privacy() {
  const contatto = SITO.email ? <a href={`mailto:${SITO.email}`}>{SITO.email}</a> : "WhatsApp";
  return (
    <Legale titolo="Informativa privacy" aggiornato="10 dicembre 2026">
      <p>
        Titolare del trattamento è {TITOLARE.nome}
        {TITOLARE.dati ? ` (${TITOLARE.dati})` : ""}. Per qualsiasi richiesta sui tuoi dati scrivi a {contatto}.
      </p>
      <h2>Quali dati e perché</h2>
      <ul>
        <li>
          <strong>Prenotazione:</strong> nome, numero WhatsApp, email (se la lasci), che attività hai e quale pacchetto ti
          interessa. Servono a ricontattarti e a prepararti l&apos;offerta (art. 6.1.b GDPR, misure precontrattuali).
        </li>
        <li>
          <strong>Clienti:</strong> dati per le ricevute e per il lavoro sul sito, anche per gli obblighi fiscali (art. 6.1.c).
        </li>
        <li>
          <strong>Statistiche e pubblicità:</strong> solo se accetti i cookie, Meta e Google ricevono dati di navigazione e,
          alla prenotazione, email e telefono cifrati, per misurare le nostre pubblicità (art. 6.1.a, consenso). Puoi
          revocare il consenso da &quot;Gestisci i cookie&quot; in fondo a ogni pagina.
        </li>
      </ul>
      <h2>A chi li affidiamo</h2>
      <p>
        Fornitori che lavorano per nostro conto: Vercel (hosting), Neon (database), Resend (email) e, con il tuo
        consenso, Meta e Google. Alcuni hanno sede fuori dall&apos;Unione Europea: il trasferimento avviene con le garanzie
        previste dal GDPR (clausole contrattuali standard o Data Privacy Framework).
      </p>
      <h2>Per quanto tempo</h2>
      <p>
        Richieste che non diventano un lavoro: 12 mesi. Clienti: per tutta la durata del servizio e poi 24 mesi; dati fiscali:
        10 anni, come richiesto dalla legge.
      </p>
      <h2>I tuoi diritti</h2>
      <p>
        Puoi chiedere di vedere, correggere, cancellare o portare altrove i tuoi dati, limitarne l&apos;uso od opporti,
        scrivendo a {contatto}. Puoi anche rivolgerti al Garante per la protezione dei dati personali (
        <a href="https://www.garanteprivacy.it" rel="noopener">
          garanteprivacy.it
        </a>
        ).
      </p>
    </Legale>
  );
}
