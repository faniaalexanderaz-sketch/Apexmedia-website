# Studio N°9

Sito dimostrativo per il portfolio Apex Media: salone di parrucchieri unisex inventato ad Alessandria
(Via Dante 9), specializzato in colore e tagli. Rifatto il 30/12/2026 come "rivista da edicola". Next.js 16 +
CSS puro + GSAP, nessun database: prenotazioni e consulenze restano nel browser (localStorage), il file .ics è vero.

Ordine della home: copertina → "In questo numero" → quattro tecniche → trova il tuo colore → listino →
chi trovi in salone → Via Dante 9.

## Dove sta cosa

- `data/`: tutti i contenuti. `servizi.ts` (listino a fasi, prezzi e minuti per corti/medi/lunghi),
  `stylist.ts` (Giulia, Marco, Irene: turni e quanto è piena l'agenda), `orari.ts` (orari, chiusure,
  passo 15 min, preavviso, 48 ore per il test, 24 ore per cancellare), `colori.ts` (6 partenze, 12
  risultati, 3 tecniche), `contenuti.ts` (FAQ e le quattro tecniche con foto e misure), `salone.ts` (indirizzo, avvisi, prodotti).
- `src/lib/agenda.ts`: il cuore. `componi()` mette in fila i servizi e unisce le fasi doppie;
  `liberi()` calcola gli orari: lo stylist è occupato solo nelle fasi attive, durante la posa è libero.
  Appuntamenti finti stabili (hash per stylist e giorno). Test in `test/agenda.test.ts` (`npm test`).
- `src/lib/colore.ts`: scheda di "Trova il tuo colore" (sedute, durata, prezzi, mantenimento).
- `src/lib/silhouette.ts`: geometria della silhouette a ciocche; `src/lib/png.ts`: PNG da scaricare.
- `src/components/prenota/`: cassetto in 5 passi, timeline delle fasi, conferma con .ics e "Sposta o cancella".
- `src/components/Hero.tsx` (copertina), `Sommario.tsx`, `Colore.tsx` (le tecniche), `Listino.tsx` (si vede solo il
  prezzo della lunghezza scelta), `Team.tsx`, `Info.tsx`. `Movimento.tsx`: l'unica animazione legata allo scroll,
  la testata che scende dietro la testa. Senza JavaScript la pagina è tutta visibile.
- `src/app/globals.css`: tutto lo stile. Le tecniche hanno tre impaginazioni: telefono (una colonna), 680–1239 px
  (due per riga), da 1240 px (doppie pagine 7/5 e 5/7).
- `/consulenza`: foto solo in anteprima (`blob:`), nessun invio.

## Regole

- Colori: albicocca #F4B58A, burro #F2DC8D, salvia #BFD0B4, cielo #BCD0DE sempre piatti e con testo inchiostro
  #17120F; carta #FBF7F1. Niente lavanda come colore del sito (resta solo tra i campioni). Font SOLO Gloock e Figtree.
- Bottoni rettangolari color inchiostro, una sola azione principale per schermata. Niente occhielli sopra i titoli,
  niente numeri di pagina finti, niente testo maiuscolo spaziato.
- Ritratti ritagliati in `public/ritagli/` (origine in `CREDITS.md`). Se ne cambi uno aggiorna `w` e `h` in `data/` e
  controlla che i capelli non finiscano sopra il testo a 360, 390, 768, 1024, 1240, 1440 e 1920 px.
- Disclaimer "Attività non reale" obbligatorio. Sito `noindex`: per indicizzarlo `NEXT_PUBLIC_INDICIZZA=1`.
- Vercel: progetto `studio-nove`, root directory `studio-nove`, deploy manuale (`git.deploymentEnabled: false`).
