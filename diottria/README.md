# Ottica Diottria · demo Apex Media

Ottica inventata in Via Milano 41 ad Alessandria. Dal 30/12/2026 il sito è **"il banco di prova"**: una pagina
verticale normale, con volti e montature **ritagliati** (sfondo trasparente) posati su campi di colore pieni.
Nell'apertura il titolo è il NOME, "diottria", enorme, con il volto ritagliato che gli passa davanti; sotto una
riga semplice ("Ottica e optometria in Via Milano 41, Alessandria."), l'esame in 30 minuti e una sola azione:
"Prenota l'esame della vista". In testata, finché si vede l'apertura, resta solo la sigla "d" (il nome torna
quando si scorre). Titoli delle sezioni corti e normali: "esame della vista", "lenti", "dove siamo"
(regole in `.claude/skills/portfolio-servizi/nomi.md`). Sul volto si sposta una **lente di prova leggera**: dentro si
vede a fuoco, fuori morbido. Il testo non è mai sfocato. Demo realizzata da Apex Media, attività non reale,
`noindex`.

Ordine delle sezioni: apertura → prova le montature → collezioni (cinque fasce di misure e colori diversi) →
esame della vista → lenti → gioco "Quanto vedi?" → negozio e laboratorio → prenota → dove siamo e orari → piede.

Tolti rispetto alla versione di dicembre: rivista sfogliata in orizzontale, Lenis, lente WebGL (`lente.js`),
suono (`suono.js`), indice a tavola ottotipica, loader, mirino, tasti di servizio nella testata.

## Ossatura
- `index.html`: testata (logo, poche voci, "Prenota"), `<main>` con il segnaposto `<!--PAGINA-->`, foglio della
  prenotazione.
- `vite.config.js`: il plugin `pagina-statica` scrive l'HTML della pagina dentro `index.html` (al build e in dev)
  chiamando `costruisciPagina()` di `src/pagine.js`. Così i contenuti restano in `data.js` e la pagina si legge
  anche senza JavaScript.
- `src/pagine.js`: funzione pura che costruisce le sezioni da `data.js` (niente DOM). Le misure dei ritagli
  sono nella tabella `RITAGLI`.
- `src/main.js`: testata (dopo l'apertura "Prenota" diventa pieno), lente leggera, schede delle lenti, orari
  ("oggi", "aperto adesso"), ultima prenotazione, movimento GSAP dentro `gsap.matchMedia()`.
- La lente (`avviaLente` in `main.js`): niente WebGL e niente `filter` animato. Sotto c'è `volto-morbido.webp`
  (la stessa foto già sfocata, piccola, con la sagoma nitida); nel cerchio (`overflow: hidden`) c'è `volto.webp`
  nitido, contro-traslato. Due coppie di `gsap.quickTo` muovono cerchio e immagine con `transform`. Con il mouse
  segue il puntatore, col dito si trascina e parte sugli occhi. Le misure si leggono solo al ridimensionamento
  (mai dopo una scrittura). Con movimento ridotto la foto resta nitida e la lente ferma.
- `src/prova.js`: prova montature sul ritratto `prova-volto.webp` (è `ritratto-prova` scontornato sulla STESSA
  tela 880 × 1168: le pupille restano calibrate; se si cambia tela va ricalibrato `OCCHI`), larghezza
  128–148 mm, trascina o frecce per centrare, consiglio per forma del viso, "Prenota per provarla dal vivo" apre
  la prenotazione con la nota già scritta.
- `src/gioco.js`: "Quanto vedi?", 10 righe di lettere (non è un esame).
- `src/prenota.js`: foglio in 4 passi (cosa, giorno, ora sulle fasce vere, dati), validazione, codice
  `DIO-xxxx`, file .ics, ultima prenotazione mostrata nella sezione Prenota. Niente viene inviato.
- `src/data.js`: TUTTI i contenuti (apertura, orari, esame, collezioni, lenti, montature, gioco, negozio,
  prenotazione).

Movimento: solo `transform` e `opacity`. Entrata dell'apertura e montature delle collezioni che scivolano di
poco con lo scorrimento (`scrub`). Con `prefers-reduced-motion` non parte niente.

Font: League Spartan (titoli, minuscolo) e Instrument Sans (testi), pacchetti `@fontsource-variable` importati
dal CSS. Colori: crema acetato #F5EEDD, carta #FFFCF4, tartaruga #2C190F, ambra #E79A2B (azioni, testo tartaruga
sopra), celeste lente #BFE5EC. Foto e ritagli: vedi `CREDITS.md`. Le immagini in `public/assets/img/` hanno la
cache di un anno (`vercel.json`): un file cambiato vuole un nome nuovo.

## Comandi
`npm run dev`, `npm run build` (Vite, uscita in `dist/`), `npx vite preview`. Non ci sono test né lint.

## Vercel
Progetto `apex-demo-ottica-diottria` (root directory `diottria`, framework Vite), dominio diottria.vercel.app.
Deploy automatici spenti (`vercel.json`): si pubblica con `create_deployment`.
