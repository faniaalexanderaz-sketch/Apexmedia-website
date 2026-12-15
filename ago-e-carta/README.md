# Ago & Carta · demo Apex Media

Studio di tatuaggi inventato ad Alessandria. Il sito è **il muro dello studio**: niente pagine, un muro
trascinabile in tutte le direzioni con flash, foto dei lavori, artisti, biglietto con gli orari e cartello
"Prenota". Demo realizzata da Apex Media, attività non reale, `noindex`.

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

Font: Grenze Gotisch (titoli) e Grenze (testi). Colori: rosso #C1272D, petrolio #1E5C57, ocra #E0A526,
inchiostro #141210, carta #F1E7D3. Foto: vedi `CREDITS.md`.

## Comandi
`npm run dev`, `npm run build` (Vite, uscita in `dist/`), `npm run img` per rigenerare le WebP dai PNG.

## Vercel
Progetto `apex-demo-ago-e-carta`, root directory `ago-e-carta`, framework Vite, online su https://ago-e-carta.vercel.app. Deploy automatici spenti
(`vercel.json`): si pubblica con `create_deployment`.
