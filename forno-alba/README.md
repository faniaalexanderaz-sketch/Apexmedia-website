# Forno Alba · demo Apex Media

Panificio a legna inventato in Via Trotti 34 ad Alessandria: pane con lievito madre, focaccia al metro, dolci del
sabato. **Il sito è una giornata del forno**: lo scroll è un orologio che va dalle 3:00 di notte alle 20:00, e sullo
sfondo la STESSA inquadratura del laboratorio cambia luce ora dopo ora. Attività non reale, `noindex`.

## Come funziona
- Sei ore, un momento ciascuna: 3:00 si accende il forno, 4:30 si sforna, 7:00 apre la bottega, 11:00 focaccia,
  16:00 merenda, 19:30 si chiude. Tra un'ora e l'altra l'orologio scorre in modo continuo (a passi di 5 minuti).
- All'apertura la pagina si posiziona sull'ora VERA di Alessandria (fuori dalle 3–20 parte dalle 3) e mostra
  "adesso in forno: …". `?ora=10:30` forza un'ora (utile per screenshot).
- L'orologio in alto a destra ha le cifre a tamburo 3D; toccandolo si apre il **quadrante** (menu a 24 ore) che
  porta la lancetta all'ora scelta e scorre fin lì.
- **Preordine**: giorno (da domani, o dopodomani dopo le 20; lunedì chiuso), fascia di ritiro ogni 30', prodotti con
  quantità e "tagliato a fette", nome. Panettone e colomba solo di sabato e solo nella loro stagione (Natale: 15/11–6/1;
  Pasqua: le 4 settimane prima, calcolata). Conferma con codice ALBA-XXXX e file .ics. Niente viene inviato:
  `localStorage` (`forno-alba:bozza`, `forno-alba:ordini`).

## File
- `src/data.js`: TUTTI i contenuti (orari, prodotti e prezzi in centesimi, testi delle scene, FAQ, focaccia del giorno).
- `src/main.js`: mappa scroll ↔ ora, orologio, quadrante, entrate GSAP, avvio sull'ora vera. Lenis per lo scroll.
- `src/scene.js`: HTML delle sei ore. `src/tempo.js`: ora di Roma, Pasqua, stagioni, giorni e fasce di ritiro.
- `src/cielo.js`: sfondo WebGL (due foto, dissolvenza a rumore con un lampo di luce, vapore tenue). Sul telefono le
  foto `-s` e ~30 fps; senza WebGL o con movimento ridotto restano due `<img>` in dissolvenza.
- `src/farina.js`: farina che cade e si posa sul bordo superiore delle lettere dei titoli (mappa delle altezze
  ricavata ridisegnando ogni lettera in un canvas), poi l'animazione si ferma.
- `src/preordine.js` + `src/cesto.js`: modulo e cestino con fisica (matter.js, i ritagli cadono dentro; max 4 per prodotto).

Font SOLO Sorts Mill Goudy (titoli, anche corsivo) e Commissioner (testi e prezzi), in `public/assets/fonts/`.
Colori: farina #F3EEE4, crosta #8A5A32, notte #14120F, brace #D9502B solo nelle scene notturne (3:00, 4:30, 19:30).
Foto: vedi `CREDITS.md`.

## Comandi
`npm install`, `npm run dev`, `npm run build` (Vite, uscita in `dist/`), `npx vite preview --port 4180`.

## Vercel
Progetto `forno-alba`, root directory `forno-alba`, framework Vite, online su forno-alba-panificio.vercel.app. Deploy automatici spenti (`vercel.json`):
si pubblica con `create_deployment`.
