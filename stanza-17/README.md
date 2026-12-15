# Stanza 17 · demo Apex Media

Escape room inventata ad Alessandria (Via dei Mercanti 17). **La stanza è il sito**: niente pagine né scroll
verticale. Un archivio di polizia anni '30, al buio, si esplora in orizzontale con una torcia che segue il
cursore (o il dito). Gli oggetti sono la navigazione e si aprono in primo piano. La prenotazione è dietro la
porta blindata, che si apre risolvendo tre prove oppure con "Ho fretta, salta gli enigmi".
Demo realizzata da Apex Media, attività non reale, `noindex`.

## Come funziona
- **Stanza**: foto panoramica scalata all'altezza dello schermo (su mobile più larga), trascinamento con
  inerzia, rotellina, frecce, Home/Fine; su desktop la stanza scorre piano quando la torcia è al bordo.
- **Torcia** (`src/torch.js`, WebGL scritto a mano, caricato in lazy): cono di luce morbido con tremolio,
  polvere nel fascio con parallasse, vignetta e grana. Su mobile segue il dito e resta dov'era; un tocco breve
  allarga la luce per un attimo. Senza WebGL: maschera CSS radial-gradient. Con `prefers-reduced-motion`:
  stanza in penombra leggibile, etichette sempre visibili, nessun movimento.
- **Oggetti → contenuti**: fascicolo = le stanze e i prezzi; orologio (SVG, ora vera di Alessandria) = come
  funziona e orari; mappa = dove siamo e gruppi; schedario = lucchetto, regole e domande; porta = prenotazione.
- **Le tre prove**: lucchetto 7319 (cifre cerchiate: I nel fascicolo del Caveau, II nell'orologio, III nella
  regola 1, IV nella mappa); cifrario di Cesare con spostamento 17 (la targhetta della porta), il messaggio dice
  "la chiave dorme sullo scaffale dei libri"; la chiave è nascosta nel buio sullo scaffale a sinistra.
- **Prenotazione** (`src/booking.js`): 5 passi (stanza, giorno, turno, quanti siete con prezzo, dati), ordine
  di missione con codice e file .ics vero. Niente viene inviato: turni occupati e indizi in `localStorage`
  (`stanza17:*`).
- "Salta l'esperienza" apre il fascicolo-indice con tutti i contenuti leggibili e il link alla prenotazione.
- Loader (interruttore + torcia che si accende) solo alla prima visita (`stanza17:visto`).

## File
- `index.html`: struttura, HUD, dialoghi.
- `src/data.js`: TUTTI i contenuti (stanze, prezzi, orari, regole, FAQ, gruppi, enigmi, posizione degli oggetti).
- `src/main.js`: stanza, camera, torcia, oggetti, primi piani, porta, indice, loader.
- `src/puzzles.js`: lucchetto, cifrario, stato delle prove. `src/clock.js`: orologi SVG.
- `src/torch.js`: shader della torcia. `src/sound.js`: suoni WebAudio sintetizzati (spenti di default).
- `src/style.css`: stile. Font Special Elite e Courier Prime in `public/assets/fonts/`. Foto in
  `public/assets/img/` (vedi `CREDITS.md`).

Colori: nero fumo #0D0A07, ottone #C9A25A, carta #EADFC4, inchiostro #1F1811, ceralacca #A3231B (solo accenti).

## Comandi
`npm run dev`, `npm run build` (Vite, uscita in `dist/`), `npx vite preview --port 4175`.

## Vercel
Progetto previsto `stanza-17`, root directory `stanza-17`, framework Vite. Deploy automatici spenti
(`vercel.json`): si pubblica con `create_deployment`.
