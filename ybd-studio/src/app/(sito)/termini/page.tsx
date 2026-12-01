import type { Metadata } from "next";
import Legale from "@/components/Legale";
import { TITOLARE } from "@/lib/titolare";
import { GARANZIA, TUTTI_I_PIANI as PIANI, PROVA, euro } from "@/lib/offerta";
import { SITO } from "@/lib/sito";

export const metadata: Metadata = {
  title: "Termini di servizio",
  description: "Le condizioni dell'abbonamento YBD Studio: rinnovo, pausa, disdetta, garanzia e diritti sui video.",
  alternates: { canonical: "/termini" },
};

// BOZZA: da far controllare a un avvocato o commercialista prima di vendere (vedi README).
export default function Termini() {
  return (
    <Legale titolo="Termini di servizio" aggiornato="1 dicembre 2026">
      <p>
        Questi termini regolano il servizio YBD Studio, offerto da {TITOLARE.nome}
        {TITOLARE.dati ? ` (${TITOLARE.dati})` : ""}, contattabile all&apos;indirizzo{" "}
        <a href={`mailto:${SITO.email}`}>{SITO.email}</a>. Comprando la Prova o un abbonamento li accetti.
      </p>

      <h2>1. Il servizio</h2>
      <p>
        YBD Studio realizza video animati brevi (di norma da 6 a 30 secondi) per social e pubblicità, sulla base delle
        richieste che il cliente invia dalla propria area. I video si lavorano in ordine di arrivo: uno alla volta nei
        piani Start e Growth, due alla volta nel piano Pro.
      </p>
      <ul>
        <li>
          Prova: {euro(PROVA.prezzo)} una tantum, {PROVA.cosa.toLowerCase()}.
        </li>
        {PIANI.map((p) => (
          <li key={p.id}>
            {p.nome}: {euro(p.mensile)} al mese, {p.punti.join(", ").toLowerCase()}.
          </li>
        ))}
      </ul>
      <p>
        I tempi di consegna (48 ore lavorative, 24 nel piano Pro) partono quando la richiesta è completa e si contano
        dal lunedì al venerdì, festivi esclusi. &quot;Revisioni illimitate&quot; vuol dire che modifichiamo il video finché
        non corrisponde alla richiesta iniziale; un video nuovo, con un testo o uno scopo diverso, conta come nuova
        richiesta.
      </p>

      <h2>2. Prezzi, pagamento e rinnovo</h2>
      <p>
        I prezzi sono in euro. I pagamenti passano da Stripe. L&apos;abbonamento si rinnova da solo ogni mese (o ogni anno,
        se hai scelto l&apos;annuale) finché non lo disdici. Il piano annuale costa quanto 10 mesi. I video non usati in un
        mese non passano al mese successivo.
      </p>
      <p>
        Se compri la Prova e ti abboni entro 14 giorni, i {euro(PROVA.prezzo)} vengono scalati dalla prima fattura
        dell&apos;abbonamento.
      </p>
      <p>
        Posti fondatori: ai primi 20 abbonati il prezzo resta quello dell&apos;iscrizione finché l&apos;abbonamento resta
        attivo senza interruzioni.
      </p>

      <h2>3. Pausa, cambio piano e disdetta</h2>
      <p>
        Puoi mettere in pausa, cambiare piano o disdire in qualsiasi momento dalla tua area cliente. Con la disdetta non
        ci sono penali: l&apos;abbonamento resta attivo fino alla fine del periodo già pagato e poi si ferma. Durante la
        pausa non paghi e non lavoriamo nuove richieste.
      </p>

      <h2>4. Garanzia</h2>
      <p>
        {GARANZIA} La garanzia vale per il primo video consegnato a ogni nuovo cliente: se dopo il rifacimento non ti
        soddisfa, scrivici entro 14 giorni dalla consegna e ti rimborsiamo l&apos;importo della Prova o della prima
        mensilità.
      </p>

      <h2>5. Diritto di recesso</h2>
      <p>
        Se sei un consumatore hai 14 giorni per recedere dall&apos;acquisto. Chiedendoci di iniziare subito il lavoro
        accetti che, una volta consegnato il video, il diritto di recesso per quel video non si applica più (art. 59 del
        Codice del Consumo). Resta comunque la garanzia del punto 4.
      </p>

      <h2>6. Diritti sui video</h2>
      <p>
        Una volta pagato, il video consegnato è tuo: puoi usarlo, modificarlo e pubblicarlo dove vuoi, anche nelle
        pubblicità, senza limiti di tempo, anche dopo la disdetta. YBD Studio può mostrare il video nel proprio
        portfolio, salvo tua richiesta contraria. Musiche, font e immagini usati sono con licenza per uso commerciale.
      </p>
      <p>
        Tu garantisci di avere i diritti sui materiali che ci mandi (logo, foto, testi, marchi) e ci tieni indenni da
        pretese di terzi su quei materiali. Non realizziamo contenuti illegali, ingannevoli, offensivi o che imitano
        marchi altrui.
      </p>

      <h2>7. Responsabilità</h2>
      <p>
        Il contenuto dei messaggi (prezzi, promesse, offerte) lo decidi tu e ne rispondi tu. YBD Studio non garantisce
        risultati di vendita o di pubblicità. La nostra responsabilità è limitata a quanto pagato negli ultimi 3 mesi,
        salvo dolo o colpa grave.
      </p>

      <h2>8. Legge e foro</h2>
      <p>
        Vale la legge italiana. Per i consumatori è competente il foro del luogo di residenza del consumatore.
        Piattaforma europea per le controversie online:{" "}
        <a href="https://ec.europa.eu/consumers/odr" rel="noopener">ec.europa.eu/consumers/odr</a>.
      </p>
    </Legale>
  );
}
