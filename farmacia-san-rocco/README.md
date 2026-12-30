# Farmacia Bovone · sito dimostrativo

E-commerce di una farmacia di quartiere **inventata** ad Alessandria, fatto da Apex Media per il
portfolio (linkato da infoapex.eu). Next.js 16 (App Router) + TypeScript + GSAP, senza database:
carrello, ordine e prenotazione dei servizi sono finti e vivono nel browser. Leggi `AGENTS.md`: questa
versione di Next.js ha le guide in `node_modules/next/dist/docs/`.

## Il nome (30/12/2026)

Il sito si chiamava "Farmacia San Rocco": Alex ha chiesto nomi da attività vera, con il cognome, e ora è
**Farmacia Bovone**. Il titolare è il Dott. Carlo Bovone (già nei dati, ora "Titolare e direttore"), la linea
dei prodotti è "Linea Bovone" (anche sulle confezioni disegnate), l'email è `banco@farmaciabovone.example`,
il file del calendario si chiama `farmacia-bovone-<codice>.ics`. Non cambiano: la cartella
`farmacia-san-rocco`, il progetto Vercel `farmacia-san-rocco`, lo slug `farmacia` del portfolio, la chiave
`sr-carrello` di localStorage, il prefisso `SR-` dei codici (sta in due punti: ordine e prenotazione) e
l'indirizzo, che resta Via San Rocco 18. Indirizzo web previsto: farmacia-bovone.vercel.app.

Regole di Alex sui testi: il titolo grande dell'apertura è il nome dell'attività, sotto una riga semplice
(dove siamo e cosa si fa), poi la ricerca. Titoli di sezione di due o tre parole, da attività vera:
"Reparti", "Offerte della settimana", "Ritiro in 2 ore", "Servizi in farmacia", "I più richiesti",
"I farmacisti", "Dove siamo", "Domande frequenti". Niente slogan né frasi a effetto.

## L'aspetto: "il banco della farmacia" (rifatto il 30/12/2026)

Bianco e verde croce, con blocchi limone, rosa e cielo. La prima schermata è un blocco verde con il
nome "Farmacia Bovone" grande su due righe, un campo di ricerca grande ("Cosa ti serve?") e le scorciatoie
ai reparti; in testata, sulla home, resta solo la croce (il nome è già il titolo); confezioni vere
ritagliate (senza scritte né marchi), camomilla e menta stanno appoggiate sul bordo del blocco.
La firma è la **croce a led**: fatta di puntini, lampeggia a scatti come l'insegna di una farmacia e
scrive APERTA o CHIUSA e l'ora di Alessandria.

- Colori (variabili in `src/app/globals.css`): bianco #FFFFFF, verde croce #0A8F4E (blocchi; sopra solo
  testo bianco grande e in grassetto), verde azione #07793F (bottoni e testo verde su bianco), verde
  scuro #06402B, limone #FFE566, rosa #FFC9D6, cielo #C9E8FF, pomodoro #F2452D solo per i prezzi
  scontati (testo piccolo #B42B16), inchiostro #14201A.
- Font: Gabarito per i titoli, Albert Sans per i testi, variabili e ospitati in `src/app/fonts/`
  (vedi `LEGGIMI.md`). Fraunces e Instrument Sans sono stati tolti.
- Ordine della home: apertura con ricerca, reparti come scaffale, offerte della settimana, ritiro in
  2 ore, servizi in farmacia, i più richiesti, i farmacisti, dove siamo (orari e mappa), domande, piede.
- Ritagli veri in `public/ritagli/` (prompt, crediti e licenze in `CREDITS.md`): `gruppo` e `camomilla`
  nell'apertura, `crema` nell'offerta in evidenza, `sacchetto` nel ritiro, `flacone` sui più richiesti,
  `menta` a cavallo del blocco dei farmacisti. Su nessun ritaglio c'è scritto un nome. Sono foto dimostrative: lo dice l'avviso nel piede.
- Tolti: la vecchia tavolozza salvia, corallo, burro e crema, le card colorate tutte uguali, la fascia
  dei vantaggi, le sezioni "mamma e bimbo" e "consiglio", le foto di persone, i corsivi nei titoli.
- Regole che restano: niente lavanda né viola, niente marchi reali, niente stelline o recensioni, online
  solo prodotti senza ricetta, badge "Demo · Apex Media" e avviso "Attività non reale" nel piede, `noindex`.

## Dove sta cosa

Negozio (la parte principale):

- `src/lib/negozio.ts`: **catalogo**. 7 reparti con i loro colori, 32 prodotti della "Linea Bovone"
  (nessun marchio reale), prezzi, offerte (`pieno` = prezzo prima dello sconto), bollini, spedizione
  (4,90 €, gratis da 39 €) e ritiro in 2 ore. Online solo prodotti senza ricetta, come per legge.
- `src/components/negozio/Confezione.tsx`: le confezioni disegnate in SVG (scatola, flacone, tubo,
  barattolo, spray, termometro, misuratore), colore ed etichetta presi dal prodotto. Si usano nelle
  card del catalogo, nelle righe prodotto, nella scheda e sui blocchi dello scaffale.
- `src/components/negozio/carrello.ts`: carrello in `localStorage` con `useSyncExternalStore` (resta
  dopo il ricarico, sincronizzato tra schede). `ContestoNegozio.tsx` apre il cassetto e annuncia le
  aggiunte agli screen reader. `Aggiungi.tsx`: tasto "Aggiungi" che diventa − / quantità / +.
- `src/components/negozio/CassettoCarrello.tsx`: carrello e cassa in 3 passi (carrello con soglia
  spedizione gratis, consegna e dati con validazione, riepilogo) + conferma con numero d'ordine.
  Niente dati di pagamento: si paga al ritiro o al corriere. Nota "Demo: nessun ordine è stato inviato".
- `src/components/negozio/Home.tsx`: sezioni della home (`Apertura`, `Reparti` con i ripiani dello
  scaffale in `RIPIANI`, `Offerte` con il prodotto in evidenza e il cartellino, `Ritiro`, `Classici`,
  `Farmacista`). `Card.tsx`: card prodotto e griglia: ogni card sta in piedi su una riga-mensola.
- Pagine: `/` (home negozio), `/negozio` (catalogo con reparto `?cat=`, ricerca `?q=`, ordinamento
  `?ordina=`), `/prodotto/[slug]` (scheda, generata in statico).
- Stile: `src/app/globals.css` (base, testata, home), `src/app/negozio.css` (catalogo, card, scheda),
  `src/app/cassetti.css` (i due cassetti: carrello con cassa e prenotazione).

Farmacia (servizi, orari, prenotazione):

- `src/lib/dati.ts`: **tutti i contenuti**. Indirizzo, telefono, orari con pausa pranzo, festivi,
  vigilie solo mattina, i 6 servizi (prezzo, durata, giorni in cui si fanno, cosa portare), team, FAQ,
  come arrivare.
- `src/lib/orari.ts`: ora di Alessandria (fuso Europe/Rome, qualunque sia quello del visitatore),
  stato "Aperta ora / Chiude alle 19:30", turni festivi (una domenica ogni quattro).
- `src/lib/prenotazione.ts`: slot dei prossimi 14 giorni (domenica e festivi chiusi, slot "occupati"
  calcolati con un hash: casuali ma sempre uguali), validazione di nome e telefono, codice
  prenotazione, file `.ics` vero (ora convertita in UTC, promemoria 2 ore prima).
- `src/components/prenota/`: `Contesto.tsx` (stato in memoria: chiudi e riapri senza perdere i dati),
  `Cassetto.tsx` (il `<dialog>` a 4 passi + conferma, caricato solo al primo clic),
  `BottonePrenota.tsx`.
- `src/components/sezioni/`: Servizi (listino con il prezzo, senza icone), Info (Orari + Mappa SVG),
  Domande, Piede.
- `src/components/Testata.tsx`: una sola barra (croce e, fuori dalla home, "Bovone · Farmacia"; Negozio / Offerte / Servizi, ricerca piccola
  fuori dalla home, stato aperta o chiusa, "Prenota un servizio", carrello).
- `src/components/Croce.tsx`: la croce a puntini (logo, mappa, piede, caricamento e conferme).
  `src/components/Insegna.tsx`: l'insegna a led dell'apertura (griglia 25×25, lettere 3×5); senza
  script o con "riduci movimento" resta la croce accesa e ferma; fuori dallo schermo si ferma.
- `src/components/Icone.tsx`: icone SVG disegnate a mano (tratto 1,6, griglia 32).
- `src/components/Movimento.tsx`: GSAP, solo transform e opacity: i ritagli si posano una volta quando
  entrano, la menta scivola con lo scroll, il cartellino del prezzo dondola una volta. Caricato a
  browser libero da `MovimentoPigro.tsx`. L'entrata dell'apertura è solo CSS per non ritardare il primo
  disegno. Tutto spento con "riduci movimento"; senza script i contenuti si vedono lo stesso.
- `src/components/BadgeApex.tsx`: badge "Demo · Apex Media", compare dopo il primo scroll.
- `public/img/`: vecchie foto Unsplash di persone e interni. La home non le mostra più; restano perché
  `TEAM` in `dati.ts` le cita ancora.

## Controlli

`npm run build`, `npx tsc --noEmit`, `npm run lint`. Non ci sono test automatici (`npm test` non esiste).
Percorsi da provare a 390 e 1440: ricerca dalla home, aggiungi, carrello, cassa in 3 passi, conferma con
numero `SR-GGMM-NNNN`; prenotazione di un servizio in 4 passi con file `.ics`.

## Vercel

Progetto `farmacia-san-rocco`, root directory `farmacia-san-rocco`. Nessuna variabile obbligatoria;
`NEXT_PUBLIC_SITE_URL` serve solo per gli URL assoluti di Open Graph. Il sito è `noindex`: è
un'attività finta e non deve comparire su Google come farmacia vera.
