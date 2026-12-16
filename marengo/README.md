# Autoscuola Marengo · demo Apex Media

Autoscuola inventata ad Alessandria (Spalto Marengo 52).

**Home (`index.html`, dal 16/12/2026)**: sito "segnaletica", semplice e diretto. Logo originale a cartello
(M bianca su blu con la mezzeria gialla), segnali SVG che oscillano intorno alla foto della lezione, nastro giallo con
i segnali, patenti come cartelli blu di indicazione, cippi chilometrici per le 7 tappe, pannello a messaggio
variabile con l'argomento di teoria di oggi, quiz su fondo d'asfalto, mappa, cartelli a freccia all'"Arrivo".
File: `src/home.js`, `src/home.css`, segnali e logo in `src/segnali.js`. Usa gli stessi `data.js`, `quiz.js`,
`iscrizione.js` della strada. Alex non voleva che il sito partisse in strada: la strada 3D resta solo come
extra, linkata dal footer.

**La strada 3D (`strada.html`)**: una strada low-poly al
tramonto in prima persona (three.js), percorsa con lo scroll. I cartelli stradali sono le sezioni:
Patenti, Strada per la patente, Orari, Istruttori, Genitori, Dove siamo, Quiz all'incrocio, Arrivo
(iscrizione). Il DOM è solo cruscotto e pannelli. Demo realizzata da Apex Media, attività non reale, `noindex`.

## Ossatura
- `src/main.js`: avvio (statico se c'è reduced motion, se manca WebGL o con `?statico`), loader con
  chiave e lancette (solo alla prima visita, `localStorage marengo:visto`), scroll virtuale con
  smorzamento, pedale "Avanti" (tieni premuto per accelerare, tocca per il cartello dopo), calamita sulle
  tappe, pannello che cresce dalla posizione del cartello sullo schermo e si chiude quando lo superi,
  navigatore con le tappe cliccabili, quiz su strada, cursore "spia del cruscotto", link con `#id`.
- `src/world.js`: scena three.js (caricata in lazy). Strada su CatmullRom, campi, pioppi, guard-rail e
  cascine in InstancedMesh, cielo dalla foto, cartelli cliccabili, cartelloni con le foto. Strada del
  quiz: deviazione con 10 bivi (VERO a sinistra, FALSO a destra) che poi rientra. Su mobile: pixelRatio
  ≤ 1,5, meno alberi, niente ombre.
- `src/signs.js`: i cartelli disegnati su canvas (anche le facce dei pannelli) e i pittogrammi del quiz.
- `src/content.js`: l'HTML di ogni cartello. `src/libretto.js`: "Salta l'esperienza", libretto
  statico con tutti i contenuti, quiz a bottoni, disclaimer e badge Apex.
- `src/quiz.js`: motore del quiz (4:00, max 1 errore, classifica di oggi in localStorage).
- `src/iscrizione.js`: "foglio rosa" in 5 passi, codice MR-AAAA-NNNN e file .ics. Niente viene inviato.
- `src/sound.js`: motore e freccia sintetizzati, spenti di default.
- `src/data.js`: TUTTI i contenuti (patenti, prezzi, orari, istruttori, domande del quiz, fasce).

Font: Overpass e Overpass Mono. Colori: blu cartello #0B4EA2, giallo #F6C400, rosso #C8102E,
tramonto, asfalto. Foto: vedi `CREDITS.md`.

## Comandi
`npm run dev`, `npm run build` (Vite, uscita in `dist/`). `?statico` forza la versione senza 3D.

## Vercel
Progetto previsto `marengo`, root directory `marengo`, framework Vite. Deploy automatici spenti
(`vercel.json`): si pubblica con `create_deployment`.
