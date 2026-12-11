// Testi legali di base. Vanno rivisti da un legale prima della messa online
// e completati con i dati reali in lib/site.ts.
import type { Blocco } from "@/components/pagina/Pagina";
import { SITO, SPEDIZIONE } from "./site";

export interface PaginaLegale {
  slug: "termini" | "recesso" | "privacy" | "cookie";
  titolo: string;
  descrizione: string;
  aggiornata: string;
  blocchi: Blocco[];
}

const TITOLARE = `${SITO.societa}, ${SITO.sede}, P.IVA ${SITO.partitaIva}, PEC ${SITO.pec}, email ${SITO.email}`;

export const LEGALE: PaginaLegale[] = [
  {
    slug: "termini",
    titolo: "Termini e condizioni di vendita",
    descrizione: "Condizioni generali di vendita della boutique online Aurum Noir.",
    aggiornata: "2026-12-01",
    blocchi: [
      { titolo: "1. Venditore", testo: [`Il venditore è ${TITOLARE}, ${SITO.rea}.`] },
      { titolo: "2. Prezzi", testo: ["I prezzi sono in euro e comprendono l'IVA. Su ogni scheda è indicato anche il prezzo al chilo. I costi di spedizione, divisi per tipo di conservazione, sono mostrati nel carrello e al checkout prima del pagamento."] },
      { titolo: "3. Ordine e contratto", testo: ["Il contratto si conclude quando ricevi l'email di conferma dell'ordine. Prodotti su prenotazione, su allocazione o venduti a peso (es. tartufo bianco) sono confermati dal Concierge con quotazione scritta: il contratto si conclude solo con il pagamento della quotazione accettata."] },
      { titolo: "4. Pagamento", testo: ["Puoi pagare con carta, Apple Pay, Google Pay e PayPal. I pagamenti sono gestiti da fornitori certificati: Aurum Noir non vede né conserva i dati della tua carta."] },
      {
        titolo: "5. Consegna",
        testo: [
          `I prodotti refrigerati e surgelati partono dal lunedì al mercoledì e sono consegnati il giorno lavorativo successivo; i prodotti a temperatura ambiente partono dal lunedì al venerdì. Gli ordini confermati entro le ${SPEDIZIONE.orarioLimite}:00 partono nel primo giorno valido. La data scelta al checkout è indicativa per cause non imputabili al venditore (scioperi, eventi meteo, indirizzo errato).`,
          "Alla consegna controlla che il collo sia integro. Se è danneggiato, accettalo con riserva scritta e scrivici entro 24 ore con una foto.",
        ],
      },
      { titolo: "6. Garanzia di conformità", testo: ["Si applica la garanzia legale di conformità prevista dagli artt. 128 e seguenti del Codice del Consumo. Per i prodotti deperibili ti chiediamo di segnalare eventuali difetti entro 24 ore dalla consegna, conservando prodotto e confezione: provvediamo a sostituzione o rimborso."] },
      { titolo: "7. Recesso", testo: ["Il diritto di recesso e le sue esclusioni sono descritti nella pagina Diritto di recesso."] },
      { titolo: "8. Legge applicabile e reclami", testo: [`Il contratto è regolato dalla legge italiana. Per i consumatori è competente il foro del luogo di residenza. Per reclami scrivi a ${SITO.email}: rispondiamo entro 7 giorni. Puoi anche rivolgerti a un organismo di risoluzione alternativa delle controversie (ADR).`] },
    ],
  },
  {
    slug: "recesso",
    titolo: "Diritto di recesso",
    descrizione: "Quando puoi recedere, quali prodotti sono esclusi e come ottenere il rimborso.",
    aggiornata: "2026-12-01",
    blocchi: [
      { titolo: "Prodotti esclusi dal recesso", testo: ["Ai sensi dell'art. 59, comma 1, lettere d) ed e) del Codice del Consumo (D.Lgs. 206/2005), il recesso è escluso per:"], elenco: ["beni che rischiano di deteriorarsi o scadere rapidamente: caviale, prodotti refrigerati e surgelati, tartufo fresco, salumi affettati;", "beni sigillati che non si prestano a essere restituiti per motivi igienici o di protezione della salute e che sono stati aperti dopo la consegna;", "beni confezionati su misura o personalizzati, come i cofanetti su misura (lettera c)."] },
      { titolo: "Prodotti per cui puoi recedere", testo: ["Per prodotti a temperatura ambiente integri e sigillati (es. olio, aceto, zafferano, miele, cosce intere non aperte) e per gli accessori (cucchiaini, coppe, jamonero, coltelli) puoi recedere entro 14 giorni dalla consegna, senza indicarne il motivo."] },
      { titolo: "Come fare", testo: [`Scrivi a ${SITO.email} indicando numero d'ordine e prodotti. Rispedisci i prodotti entro 14 giorni dalla comunicazione; le spese di restituzione sono a tuo carico. Ti rimborsiamo entro 14 giorni dalla ricezione della richiesta, con lo stesso metodo di pagamento, potendo attendere il rientro dei prodotti.`] },
      { titolo: "Prodotti difettosi", testo: ["L'esclusione del recesso non toglie la garanzia di conformità: se un prodotto arriva danneggiato, non conforme o con la catena del freddo interrotta, scrivici entro 24 ore con una foto e lo sostituiamo o ti rimborsiamo."] },
    ],
  },
  {
    slug: "privacy",
    titolo: "Informativa privacy",
    descrizione: "Come trattiamo i tuoi dati personali (Reg. UE 2016/679).",
    aggiornata: "2026-12-01",
    blocchi: [
      { titolo: "Titolare del trattamento", testo: [TITOLARE] },
      {
        titolo: "Quali dati e perché",
        elenco: [
          "Ordini: nome, contatti, indirizzi, dati del destinatario e del biglietto. Base: esecuzione del contratto (art. 6.1.b).",
          "Richieste al Concierge e regali aziendali: nome, azienda, contatti, dettagli della richiesta. Base: misure precontrattuali (art. 6.1.b).",
          "Le Cercle: email. Base: consenso (art. 6.1.a), revocabile in ogni momento.",
          "Statistiche e pubblicità (Google Analytics 4, Meta Pixel e Conversions API): dati di navigazione ed eventi d'acquisto, email cifrata per la misurazione. Base: consenso (art. 6.1.a), dato tramite il banner cookie.",
          "Obblighi fiscali: dati degli ordini. Base: obbligo di legge (art. 6.1.c).",
        ],
      },
      { titolo: "A chi li comunichiamo", testo: ["Solo ai fornitori che ci servono per venderti e consegnarti i prodotti, nominati responsabili del trattamento: piattaforma e-commerce e pagamenti (Shopify), corrieri, fornitori di pagamento, hosting (Vercel), invio email, Google e Meta solo con il tuo consenso. Alcuni hanno sede fuori dall'UE: il trasferimento avviene con clausole contrattuali standard o decisione di adeguatezza."] },
      { titolo: "Per quanto tempo", elenco: ["Ordini e fatture: 10 anni (obbligo fiscale)", "Richieste non concluse: 24 mesi", "Le Cercle: fino alla revoca", "Dati di statistica e pubblicità: secondo la durata indicata nella pagina Cookie"] },
      { titolo: "I tuoi diritti", testo: [`Puoi chiedere accesso, rettifica, cancellazione, limitazione, portabilità e opporti al trattamento scrivendo a ${SITO.email}. Puoi revocare il consenso in ogni momento e proporre reclamo al Garante per la protezione dei dati personali (garanteprivacy.it).`] },
    ],
  },
  {
    slug: "cookie",
    titolo: "Cookie policy",
    descrizione: "Quali cookie e memorie locali usa il sito e come gestire il consenso.",
    aggiornata: "2026-12-01",
    blocchi: [
      { titolo: "Strumenti tecnici (sempre attivi)", testo: ["Servono a far funzionare il sito e non richiedono consenso. Sono salvati nel tuo browser (localStorage) e non vengono inviati a terzi:"], elenco: ["an-carrello-v1: il contenuto del carrello", "an-consenso-v1: le tue scelte sui cookie", "an-filtri-*: i filtri della boutique", "an-intro: per mostrarti l'animazione d'apertura una volta sola"] },
      { titolo: "Statistica (con consenso)", testo: ["Google Analytics 4 (Google Ireland Ltd.) misura visite e acquisti in forma aggregata. Cookie _ga e _ga_*, durata fino a 24 mesi. Senza consenso non viene caricato."] },
      { titolo: "Marketing (con consenso)", testo: ["Meta Pixel e Conversions API (Meta Platforms Ireland Ltd.) misurano l'efficacia delle nostre campagne. Cookie _fbp e _fbc, durata fino a 90 giorni. Senza consenso non viene caricato e il server non invia eventi."] },
      { titolo: "Come cambiare idea", testo: ["Puoi modificare le scelte in ogni momento con il pulsante qui sotto o dal link \"Cookie\" in fondo a ogni pagina. Rifiutare non limita l'uso del sito."] },
    ],
  },
];

export function getPaginaLegale(slug: string) {
  return LEGALE.find((p) => p.slug === slug);
}
