# Studio Legale Ferraris & Bianchi

Demo per il portfolio di Apex Media. Studio legale **inventato** in Via Vochieri 32 ad Alessandria, dal 1999:
quattro avvocati (Giulia Ferraris, Paolo Bianchi, Marta Ghilardi, Andrea Cuttica) per famiglia e separazioni,
lavoro, condominio e locazioni, eredità, recupero crediti per piccole imprese.

Obiettivo del sito: dare serietà e portare a prenotare la **prima consulenza** (60 €, 45 minuti, scalati se si
affida l'incarico). Disclaimer "Studio non reale" obbligatorio, sito `noindex` salvo `INDICIZZA=1`.

## Idea: l'indice del codice

La home è la prima pagina di un codice stampato bene: numeri d'articolo grandi a sinistra, titoli in Spectral,
puntini di guida, numero di pagina a destra. Le voci sono sei articoli:

| Art. | Sezione | Dove |
| --- | --- | --- |
| 1 | Lo studio | `data/studio.ts` (`ART_1`) |
| 2 | Di cosa ci occupiamo | `data/materie.ts`: ogni materia è una lettera che si apre con domande vere e risposte brevi |
| 3 | Come lavoriamo | `ART_3` |
| 4 | Quanto costa | `ART_4`, pagina completa in `/quanto-costa` (`data/costi.ts`) |
| 5 | Gli avvocati | `data/avvocati.ts` |
| 6 | Prima consulenza | "Di cosa hai bisogno?" (`components/Percorso.tsx`, `data/percorso.ts`) |

Ogni sezione si apre come il testo di una norma: titolo, commi numerati, note a margine nella colonna di destra
(sul telefono sotto il comma). Su computer a sinistra resta l'**indice ridotto** con la barra rossa sull'articolo
in lettura, il numero che scorre come un contatore e il tasto "Prenota · 60 €". Sul telefono: testata con
"Art. n · Indice" (apre l'indice a tutto schermo) e barra in basso con badge Apex e prenotazione.

Pagine: `/`, `/quanto-costa`, `/prima-consulenza` (accetta `?avvocato=ferraris|bianchi|ghilardi|cuttica`),
`/informativa`, 404 "Articolo abrogato".

## "Di cosa hai bisogno?"

1. Tre domande: ambito, urgenza, persona o impresa (la scelta vola nel "fascicolo" con Flip, si può cambiare).
2. Esito: l'avvocato giusto con il perché, i documenti da portare (per ambito e soggetto), costo 60 € e avvisi
   (scadenze, mediazione obbligatoria). Con una scadenza compare "Prenota il primo orario".
3. Prenotazione: avvocato, in studio o in video, giorno e ora. Ogni avvocato ha i **suoi giorni e orari** di
   ricevimento (`data/avvocati.ts`); festivi (anche San Baudolino, 10 novembre) esclusi; un terzo degli orari è
   "già preso" da un seme fisso, uguale per tutti (`src/lib/agenda.ts`).
4. Dati con validazione accessibile (`src/lib/validazione.ts`), consenso privacy obbligatorio.
5. Conferma con codice `FB-AAMM-NNNN`, file `.ics` vero (fuso Europe/Rome, promemoria il giorno prima),
   annullamento. Tutto resta in localStorage (`ferraris-bianchi-demo`): **nessun dato inviato**.

## Dove stanno i dati

Contenuti SOLO in `data/`. Calcoli in `src/lib/` (`costi.ts`, `agenda.ts`, `percorso.ts`, `ics.ts`,
`prenotazioni.ts`, `validazione.ts`) con test: `npm test` (10 test).

## Stile

- **Font:** SOLO Spectral (titoli e testi lunghi, anche corsivo e maiuscoletto, `Spectral SC`) e Albert Sans
  (interfaccia, note, numeri). File ritagliati in `src/app/fonts/`.
- **Colori:** carta avorio `#F5F2EA`, inchiostro `#1A1A1A`, grigio nota `#6E6A62`, un solo rosso ceralacca
  `#8E2A22` per l'articolo attivo e le azioni.
- **Regole:** niente pillole, niente ombre, niente angoli arrotondati, niente gradienti (l'unica eccezione è la
  riga del badge Apex). Azioni = link in maiuscoletto con freccia sottile o rettangoli con bordo di 1 px.
  Filetti orizzontali sottili. Griglia a 12 colonne con `subgrid` (numero, testo, note).
- **Foto:** 11 in pagina, tutte Higgsfield in bianco e nero con lo stesso preset (vedi `CREDITS.md`).
  Si scoprono con una tendina orizzontale. AVIF/WebP responsive, lazy.
- **Vietati:** emoji, Inter/Roboto/Poppins/Montserrat, bilance, martelletti, colonne greche, glassmorphism.

## Movimento

GSAP (ScrollTrigger, SplitText, Flip) + Lenis, durate 0,4–0,9 s, tutto in `src/components/Movimento.tsx`:
numeri d'articolo a contatore, commi che si aprono in altezza, note che entrano allineate alla loro riga, foto a
tendina, barra dell'indice che scivola. Loader "Ferraris & Bianchi" in maiuscoletto solo alla prima visita
(circa 1,4 s, chiave `fb-visto`). Niente cursore personalizzato. Con "riduci movimento" il sito è statico e
tutto è visibile subito (la classe `anima` non viene messa).

## Comunicazione da studio vero

Informativa, nessuna promessa di risultato ("Nessun avvocato può garantire l'esito"), niente recensioni,
riferimenti di legge veri nelle note (D.lgs. 28/2010, L. 247/2012, D.M. 55/2014 aggiornato dal D.M. 147/2022).
"Il preventivo scritto è sempre gratuito e prima di iniziare."

## SEO

Metadata e Open Graph (immagine generata in `src/app/opengraph-image.tsx`), schema.org `LegalService` con
avvocati e orari (`components/DatiStrutturati.tsx`), `robots.ts` e `sitemap.ts`.

## Sviluppo e pubblicazione

```bash
npm install
npm run dev     # http://localhost:3000
npm test
npm run build
```

Progetto Vercel `apex-demo-studio-ferraris` (root directory `studio-ferraris`). Deploy automatici spenti
(`vercel.json`): si pubblica con `create_deployment`.
