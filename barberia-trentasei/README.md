# Barberia Trentasei

Sito dimostrativo per il portfolio Apex Media: barberia inventata ad Alessandria, due barbieri
(Davide e Samir), taglio e barba su appuntamento. Next.js 16 + Tailwind 4 + GSAP + Lenis, nessun
database: la prenotazione è finta e resta nel browser (localStorage), il file .ics è vero.

## Dove sta cosa

- `data/`: tutti i contenuti. `servizi.ts` (listino e durate), `barbieri.ts` (carte, turni, pause,
  quanto è pieno ogni giorno), `orari.ts` (orari, chiusure, passo 15 min, preavviso 30 min),
  `lavori.ts` (griglia e coppie prima/dopo), `contenuti.ts` (rituale, FAQ), `locale.ts` (indirizzo,
  prodotti, regole, gift card).
- `src/lib/agenda.ts`: posti liberi calcolati dalla durata dei servizi, agende diverse per barbiere,
  posti occupati stabili (hash per giorno), unione per "il primo libero", badge Aperti/Chiusi, .ics.
- `src/components/prenota/`: cassetto in 5 passi e conferma.
- `src/lib/giftcard.ts`: disegno della gift card (anteprima e PNG).
- Stili tutti in `src/app/globals.css`.

## Regole

- Colori: verde #1E4D3A, mattone #B23A2B, senape #E0A526, azzurro #8FB8C9, crema #F3EADB,
  inchiostro #191714. Senape su verde solo per testi grandi o segni, non per testi piccoli.
- Titoli DM Serif Display, insegne Rye (pochissimo), testi Instrument Sans.
- Foto da Unsplash (tono caldo applicato con sharp). Le coppie prima/dopo vanno SOSTITUITE con foto
  reali del cliente (`data/lavori.ts`).
- Disclaimer "Attività non reale" obbligatorio. Sito `noindex`: per farlo indicizzare impostare
  `NEXT_PUBLIC_INDICIZZA=1`.
- Vercel: progetto `barberia-trentasei`, root directory `barberia-trentasei`, online su https://barberia-trentasei.vercel.app.

- Primo deploy: 16/12/2026.
