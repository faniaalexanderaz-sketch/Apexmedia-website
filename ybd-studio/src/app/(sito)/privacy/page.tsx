import type { Metadata } from "next";
import Legale from "@/components/Legale";
import { TITOLARE } from "@/lib/titolare";
import { SITO } from "@/lib/sito";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Come YBD Studio tratta i dati personali di chi visita il sito e dei clienti.",
  alternates: { canonical: "/privacy" },
};

// BOZZA: da far controllare a un professionista (GDPR) prima di vendere.
export default function Privacy() {
  return (
    <Legale titolo="Informativa privacy" aggiornato="1 dicembre 2026">
      <p>
        Titolare del trattamento è {TITOLARE.nome}
        {TITOLARE.dati ? ` (${TITOLARE.dati})` : ""}. Per qualsiasi richiesta sui tuoi dati scrivi a{" "}
        <a href={`mailto:${SITO.email}`}>{SITO.email}</a>.
      </p>

      <h2>Quali dati e perché</h2>
      <ul>
        <li>
          <strong>Clienti:</strong> nome, email, dati di fatturazione, contenuto delle richieste e file caricati (es. il
          logo). Servono a eseguire il contratto (art. 6.1.b GDPR) e agli obblighi fiscali (art. 6.1.c).
        </li>
        <li>
          <strong>Pagamenti:</strong> li gestisce Stripe. Noi non vediamo né conserviamo i dati della carta.
        </li>
        <li>
          <strong>Accesso all&apos;area:</strong> email e un cookie tecnico di sessione, per farti entrare senza password.
        </li>
        <li>
          <strong>Marketing e misurazione:</strong> solo se accetti i cookie, Meta e Google ricevono dati di navigazione e
          di acquisto (anche la tua email cifrata, per l&apos;acquisto) per misurare le nostre pubblicità (art. 6.1.a,
          consenso). Puoi revocare il consenso quando vuoi da &quot;Gestisci i cookie&quot; in fondo a ogni pagina.
        </li>
      </ul>

      <h2>A chi li affidiamo</h2>
      <p>
        Fornitori che lavorano per nostro conto: Vercel (hosting e archivio file), Neon (database), Stripe (pagamenti),
        Resend (email) e, con il tuo consenso, Meta e Google. Alcuni hanno sede fuori dall&apos;Unione Europea: il
        trasferimento avviene con le garanzie previste dal GDPR (clausole contrattuali standard o Data Privacy
        Framework).
      </p>

      <h2>Per quanto tempo</h2>
      <p>
        Dati dei clienti: per la durata dell&apos;abbonamento e poi 24 mesi; dati fiscali: 10 anni come richiesto dalla
        legge; file e video: finché resti cliente e 12 mesi dopo. Link di accesso: 30 minuti.
      </p>

      <h2>I tuoi diritti</h2>
      <p>
        Puoi chiedere di vedere, correggere, cancellare o portare altrove i tuoi dati, limitarne l&apos;uso od opporti,
        scrivendo a <a href={`mailto:${SITO.email}`}>{SITO.email}</a>. Puoi anche rivolgerti al Garante per la protezione
        dei dati personali (<a href="https://www.garanteprivacy.it" rel="noopener">garanteprivacy.it</a>).
      </p>
    </Legale>
  );
}
