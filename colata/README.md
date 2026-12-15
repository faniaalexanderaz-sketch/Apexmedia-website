# Colata · demo Apex Media

Gelateria artigianale inventata in Via dei Guasco 18 ad Alessandria. Il sito è **la vetrina del bancone vista
da davanti**: niente pagine, un bancone che scorre di lato (rotellina, swipe, frecce) con inerzia e un po' di
parallasse. Prima le 18 vaschette sotto il vetro, poi gli oggetti sul banco: coppetta e cono, laboratorio,
consiglio del meteo, vaschette da asporto, torte, scontrino con gli orari, tovagliolo con la mappa, domande.
Demo realizzata da Apex Media, attività non reale, `noindex`.

## Ossatura
- `src/main.js`: monta le stazioni, motore di scorrimento orizzontale (due binari, muro e bancone, con la
  stessa traslazione), cartellini che oscillano con la velocità, filtri sul vetro, barra delle stazioni,
  cursore "paletta" (solo `pointer:fine`), loader con la goccia (solo alla prima visita, `colata:visto`),
  stato aperto/chiuso vero sull'ora di Roma, indice "Salta l'esperienza", gestione dei pannelli.
- `src/stations.js`: l'HTML di tutte le stazioni (muro sopra, bancone sotto).
- `src/melt.js`: titoli che colano in WebGL (shader scritto a mano, gocce che si allungano verso il cursore).
  Senza WebGL, su telefoni deboli o con movimento ridotto restano testo normale.
- `src/gusto.js`: primo piano del gusto (la vaschetta vola al centro, pallina, descrizione, allergeni).
- `src/banco.js`: "Componi la tua" con fisica vera (matter.js): palline che cadono, rimbalzano, si impilano,
  si trascinano e si lanciano; prezzo e allergeni dal vivo, panna e granella che si attaccano.
- `src/palline.js`: palline ritagliate dalle foto `p-*`, ricolorate nel codice per gli altri gusti.
- `src/ordine.js`: vaschetta da asporto in 4 passi, codice COL-xxxx, file .ics. Niente viene inviato
  (`localStorage colata:ordini`).
- `src/indice.js`: tutto il contenuto in versione semplice. `src/sound.js`: "plop" sintetizzato, spento di default.
- `src/data.js`: TUTTI i contenuti (gusti, prezzi, laboratorio, meteo, vaschette, torte, orari, FAQ).

Font: Shrikhand (titoli) e Chivo (testi). Colori presi dalle foto: terra #9E4527, crema #F6ECDC,
cacao #2B1A14, fragola #B8323F, pistacchio #55622C, acciaio della vetrina. Foto: vedi `CREDITS.md`.

## Comandi
`npm run dev`, `npm run build` (Vite, uscita in `dist/`), `npx vite preview --port 4174`.

## Vercel
Progetto previsto `colata`, root directory `colata`, framework Vite. Deploy automatici spenti
(`vercel.json`): si pubblica con `create_deployment`.
