# Ago & Carta · demo Apex Media

Studio di tatuaggi inventato ad Alessandria. Il sito è **il muro dello studio**: niente pagine, un muro
trascinabile in tutte le direzioni con flash, foto dei lavori, artisti, biglietto con gli orari e cartello
"Prenota". Demo realizzata da Apex Media, attività non reale, `noindex`.

Rifacimento visivo del 30/12/2026: il muro trascinabile è rimasto, ma ora è una **parete verniciata verde
bottiglia** con carta chiara e oggetti veri ritagliati (mano guantata con la macchinetta, macchinetta a
bobine appesa al chiodo, boccette di colore sulla mensola, braccio di "Provalo sulla pelle").

Prima schermata sul telefono = riquadro `WALL.phone` in `data.js`: nome, cosa si fa e dove, prezzo, orari,
la mano che entra dal bordo e UN cartello Prenota. Quando il cartello è in vista il timbro fisso sparisce
(`onePrenota` in `main.js`): non devono mai vedersi due tasti Prenota insieme. Sul telefono le voci
dell'indice portano l'oggetto a tutta larghezza.

## Ossatura
- `src/main.js`: costruisce il muro (posizioni in coordinate del muro, 3600 × 2500), telecamera con
  trascinamento e inerzia, rotellina (ctrl/pinch = zoom), pinch a due dita, frecce e +/−, mini-mappa,
  cursore "ago", primo piano (Flip fatto a mano dal punto del muro), indice "Salta l'esperienza", loader
  (solo alla prima visita, `localStorage agocarta:visto`).
- `src/ink.js`: macchia d'inchiostro in WebGL al passaggio del cursore sulle foto (solo desktop).
- `src/skin.js`: "Provalo sulla pelle" in WebGL: il flash segue la forma di braccio e schiena (sezione
  letta dalla trasparenza della foto, trattata come un cilindro) e viene moltiplicato sulla pelle.
  Senza WebGL ripiega su foto + SVG in CSS.
- `src/booking.js`: prenotazione in 6 passi, conferma con codice e file .ics. Niente viene inviato.
- `src/data.js`: TUTTI i contenuti (prezzi, orari, artisti, cura, FAQ). `src/flash.js`: i 16 disegni.
- `src/sound.js`: ronzio della macchinetta, spento di default.

Ritagli: funzione `cut()` in `main.js`, due immagini della stessa misura (`nome-s/-l.webp` e
`nome-ombra.webp`). Mai `filter: drop-shadow` sul muro: si muove di continuo. Il mese del foglio dei flash
si aggiorna da solo; nel calendario domenica, lunedì e feste fisse sono chiusi.

Se i font non arrivano entrano `Riserva G` e `Riserva B` (caratteri di sistema ristretti con `size-adjust`), così
niente esce dai fogli. Se lo script non parte, dopo 4 secondi compare il riassunto fisso (`#statico`).

Font: Grenze Gotisch (titoli) e Grenze (testi). Colori: verde bottiglia #1E3A32 (scuro #0E1B17), carta
#F1E7D3, rosso #C1272D (azioni e prezzi), ocra #E0A526, inchiostro #141210, lilla transfer #C9BEE0. Foto: vedi `CREDITS.md`.

## Comandi
`npm run dev`, `npm run build` (Vite, uscita in `dist/`), `npm run img` per rigenerare le WebP dai PNG.

## Vercel
Progetto `apex-demo-ago-e-carta`, root directory `ago-e-carta`, framework Vite, online su https://ago-e-carta.vercel.app. Deploy automatici spenti
(`vercel.json`): si pubblica con `create_deployment`.
