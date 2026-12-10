import type { Metadata } from "next";
import Legale from "@/components/Legale";
import { TITOLARE } from "@/lib/titolare";
import { ANTICIPO, GIORNI_CONSEGNA, PACCHETTI, RATE, euro, totaleRate } from "@/lib/offerta";

export const metadata: Metadata = {
  title: "Condizioni",
  description: "Le condizioni del servizio Nolo Studio: pacchetti, rate, pausa del sito e proprietà.",
  alternates: { canonical: "/condizioni" },
};

// BOZZA: da far controllare a un professionista prima di vendere.
export default function Condizioni() {
  return (
    <Legale titolo="Condizioni del servizio" aggiornato="10 dicembre 2026">
      <p>
        Il servizio è offerto da {TITOLARE.nome}
        {TITOLARE.dati ? ` (${TITOLARE.dati})` : ""}. I prezzi sono finali: la prestazione è occasionale e la ricevuta è
        fuori campo IVA.
      </p>
      <h2>I pacchetti</h2>
      <ul>
        {PACCHETTI.map((p) => (
          <li key={p.id}>
            <strong>{p.nome}:</strong> {euro(p.subito)} pagando subito, oppure {euro(ANTICIPO)} di anticipo e {RATE} rate
            mensili da {euro(p.rata)} (totale {euro(totaleRate(p))}).
          </li>
        ))}
      </ul>
      <p>
        In tutti i pacchetti sono inclusi per {RATE} mesi: hosting, dominio, modifiche e assistenza. Il contenuto preciso di
        ogni pacchetto è quello descritto sul sito il giorno dell&apos;ordine.
      </p>
      <h2>Tempi</h2>
      <p>
        Il sito va online entro {GIORNI_CONSEGNA} giorni dalla chiamata iniziale, se ricevo testi, foto e materiali in tempo.
        Se i materiali arrivano dopo, i giorni partono da quando arrivano.
      </p>
      <h2>Rate e ritardi</h2>
      <p>
        Le rate si pagano ogni mese alla scadenza concordata. Dopo la scadenza ci sono 2 giorni di tolleranza. Se la rata non
        è pagata entro il secondo giorno, dal giorno dopo il sito va in pausa finché il pagamento non arriva. Appena paghi
        il sito torna online, senza perdere niente.
      </p>
      <h2>Di chi è il sito</h2>
      <p>
        Pagate tutte le {RATE} rate (o il prezzo intero), il sito è tuo e ci fai quello che vuoi. Fino ad allora resta
        nostro e lo concediamo in uso.
      </p>
      <h2>Cambio di pacchetto</h2>
      <p>Puoi passare a un pacchetto più grande in qualsiasi momento: paghi la differenza. (Da confermare nei dettagli.)</p>
      <h2>Dopo i {RATE} mesi</h2>
      <p>
        Hosting, dominio e assistenza dopo i {RATE} mesi si possono rinnovare a parte, oppure puoi portare il sito dove
        vuoi. Te lo diciamo con anticipo, senza rinnovi automatici a sorpresa.
      </p>
    </Legale>
  );
}
