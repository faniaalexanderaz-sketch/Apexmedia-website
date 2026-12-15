# Ottica Diottria · demo Apex Media

Ottica inventata in Via Milano 41 ad Alessandria. Il sito è **una rivista di moda sfogliata in orizzontale**:
lo scroll verticale fa scorrere di lato nove doppie pagine (copertina, collezioni, esame della vista, lenti,
prova montature, gioco "Quanto vedi?", negozio e laboratorio, prenota, dove siamo e colophon). Al centro dello
schermo c'è una **lente di prova**: dentro le foto sono nitide e a colori, fuori sfocate e quasi senza colore.
Il testo resta sempre nitido. Demo realizzata da Apex Media, attività non reale, `noindex`.

## Ossatura
- `index.html`: loader, testata fissa (lente, suono, Indice), la rivista vuota, anello della lente, mirino,
  indice (tavola ottotipica) e inserto prenotazione.
- `src/pagine.js`: costruisce le doppie pagine da `data.js` (numeri di pagina, piedi, didascalie).
- `src/main.js`: Lenis + ScrollTrigger (contenitore fissato, traccia orizzontale, aggancio dolce alla pagina),
  capitolo corrente, frecce e Tab, titoli che vanno a fuoco, lente che segue il cursore con ritardo (sul
  telefono resta al centro), mirino, indice, schede delle lenti, orari, loader (solo alla prima visita,
  `localStorage diottria:visto`). Su schermi bassi le colonne lunghe si rimpiccioliscono un poco (`adatta`).
- `src/lente.js`: WebGL2 caricato in lazy. Disegna sotto il testo solo le foto `img[data-lens]` (texture con
  mipmap, `object-fit: cover` rifatto a mano): fuori dalla lente sfocate e desaturate, dentro nitide con
  aberrazione cromatica e distorsione a barile sul bordo. Ridisegna solo quando qualcosa si muove.
  Senza WebGL2 o con `prefers-reduced-motion` le foto restano normali.
- `src/prova.js`: prova montature sul ritratto `ritratto-prova` (pupille calibrate a mano: 333/550 × 470 su
  880 × 1168), larghezza 128–148 mm, trascina o frecce per centrare, riflesso sulle lenti, consiglio per forma
  del viso, "Prenota per provarla dal vivo" apre la prenotazione con la nota già scritta.
- `src/gioco.js`: "Quanto vedi?", 10 righe di lettere di Sloan (non è un esame).
- `src/prenota.js`: inserto in 4 passi (cosa, giorno, ora sulle fasce vere, dati), validazione, codice
  `DIO-xxxx`, file .ics, ultima prenotazione mostrata nella pagina Prenota. Niente viene inviato.
- `src/suono.js`: fruscio di pagina sintetizzato quando cambia capitolo, spento di default.
- `src/data.js`: TUTTI i contenuti (orari, esame, collezioni, lenti, montature, gioco, negozio, prenotazione).

Movimento ridotto: niente Lenis, niente lente, la rivista si legge in verticale pagina dopo pagina.

Font: Big Shoulders Display (titoli) e Atkinson Hyperlegible (testi). Colori: carta #EFE9DE, carta scura
#E4DCCB, inchiostro #17140F, ocra #D49B3A, tartaruga #5B3219, petrolio #0F4542. Foto: vedi `CREDITS.md`.

## Comandi
`npm run dev`, `npm run build` (Vite, uscita in `dist/`), `npx vite preview`.
I font nel CSS sono `url('fonts/...')`: si risolvono a runtime da `dist/assets/` (in `npm run dev` non si vedono).

## Vercel
Progetto previsto `diottria` (root directory `diottria`, framework Vite). Deploy automatici spenti
(`vercel.json`): si pubblica con `create_deployment`.
