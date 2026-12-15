# Studio N°9

Sito dimostrativo per il portfolio Apex Media: salone di parrucchieri unisex inventato ad Alessandria
(Via Dante 9), specializzato in colore e tagli. Stile "editoriale di moda". Next.js 16 + Tailwind 4 +
GSAP + Lenis, nessun database: prenotazioni e consulenze restano nel browser (localStorage), il file .ics è vero.

## Dove sta cosa

- `data/`: tutti i contenuti. `servizi.ts` (listino a fasi, prezzi e minuti per corti/medi/lunghi),
  `stylist.ts` (Giulia, Marco, Irene: turni e quanto è piena l'agenda), `orari.ts` (orari, chiusure,
  passo 15 min, preavviso, 48 ore per il test, 24 ore per cancellare), `colori.ts` (6 partenze, 12
  risultati, 3 tecniche), `lavori.ts`, `contenuti.ts` (FAQ, tecniche), `salone.ts` (indirizzo, avvisi, prodotti).
- `src/lib/agenda.ts`: il cuore. `componi()` mette in fila i servizi e unisce le fasi doppie;
  `liberi()` calcola gli orari: lo stylist è occupato solo nelle fasi attive, durante la posa è libero.
  Appuntamenti finti stabili (hash per stylist e giorno). Test in `test/agenda.test.ts` (`npm test`).
- `src/lib/colore.ts`: scheda di "Trova il tuo colore" (sedute, durata, prezzi, mantenimento).
- `src/lib/silhouette.ts`: geometria della silhouette a ciocche; `src/lib/png.ts`: PNG da scaricare.
- `src/components/prenota/`: cassetto in 5 passi, timeline delle fasi, conferma con .ics e "Sposta o cancella".
- `src/components/Ciocca.tsx`: la linea firma che si disegna allo scroll (rame → biondo → lavanda).
- `/consulenza`: foto solo in anteprima (`blob:`), nessun invio.

## Regole

- Colori: latte #FAF7F2, espresso #141110, rame #B5562B (testo solo ≥ 4,5:1), lavanda #C8C6E8 e
  acido #D4F25A solo come fondi piccoli, con testo espresso. Font SOLO Bodoni Moda e Karla.
- Foto da Unsplash (tono caldo applicato con sharp), solo dettagli, nuche, mani e profili.
- Disclaimer "Attività non reale" obbligatorio. Sito `noindex`: per indicizzarlo `NEXT_PUBLIC_INDICIZZA=1`.
- Vercel: progetto `studio-nove`, root directory `studio-nove`, deploy manuale (`git.deploymentEnabled: false`).
