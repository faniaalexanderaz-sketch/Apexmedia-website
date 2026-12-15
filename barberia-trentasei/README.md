# Barberia Trentasei

Sito dimostrativo per il portfolio Apex Media: barberia inventata ad Alessandria, due barbieri
(Davide e Samir), taglio e barba su appuntamento. Next.js 16 + GSAP (ScrollTrigger) + Lenis, nessun
database: la prenotazione è finta e resta nel browser (localStorage), il file .ics è vero.

Stile (rifatto a dicembre 2026): editoriale "cinetico" in bianco e nero, tipografia enorme, foto B/N
con grana. È l'opposto voluto dell'altra barberia demo (`netto-barberia/`): i due siti non devono
somigliarsi.

## Dove sta cosa

- `data/`: tutti i contenuti. `servizi.ts` (listino, durate, foto di ogni voce), `barbieri.ts`
  (specialità, turni, pause, quanto è pieno ogni giorno), `orari.ts` (orari, chiusure, passo 15 min,
  preavviso 30 min), `lavori.ts` (fila dei lavori e coppie prima/dopo), `contenuti.ts` (i quattro
  tempi del taglio + barba, FAQ), `locale.ts` (indirizzo, come arrivare, prodotti, regole).
- `src/lib/agenda.ts`: posti liberi calcolati dalla durata dei servizi, agende diverse per barbiere,
  posti occupati stabili (hash per giorno), unione per "il primo libero", stato Aperti/Chiusi, .ics.
- `src/components/`: `Testata`, `Apertura` (+ `Nastro`), `Listino` (foto che segue il cursore),
  `Barbieri`, `Tempo`, `Lavori` (+ prima/dopo), `Dove` (fascia, orari, mappa, FAQ, piede),
  `Apex` (badge e caricamento pigro della prenotazione), `Lettere` (titoli divisi in lettere già
  nell'HTML), `Movimento` (tutta la regia GSAP + Lenis in un posto solo), `Stato`.
- `src/components/prenota/Prenota.tsx`: prenotazione a schermo intero in 5 passi e conferma.
- Stili tutti in `src/app/globals.css` (solo il preflight di Tailwind, nessuna classe utility).

## Regole

- Colori: nero #0C0C0C, osso #ECE6DA, rosso #E0301E solo come accento (puntini, linee, bottoni con
  testo nero in Big Shoulders grande). Grigi di servizio: #9B958B su nero, #5E5A53 su osso.
- Font: Big Shoulders (asse opsz a 72 = versione Display) per titoli e bottoni, Space Mono per
  prezzi, orari ed etichette, Hanken Grotesk per i testi.
- Movimento: solo transform e opacity. Il titolo d'apertura entra con CSS (non aspetta GSAP, così
  non rallenta il primo disegno); tutto il resto parte da `Movimento.tsx` quando il browser è libero.
  Con "riduci movimento" non parte niente e la pagina è completa e ferma. Su schermi sotto 900 px
  niente pin: i lavori si sfogliano col dito, i tempi sono una lista normale.
- Foto da Unsplash convertite in bianco e nero con grana (sharp: scala di grigi, contrasto, rumore,
  webp). Le coppie prima/dopo vanno SOSTITUITE con foto reali del cliente (`data/lavori.ts`).
- Disclaimer "Attività non reale" obbligatorio. Sito `noindex`: per farlo indicizzare impostare
  `NEXT_PUBLIC_INDICIZZA=1`.
- Vercel: progetto `barberia-trentasei`, root directory `barberia-trentasei`, online su
  https://barberia-trentasei.vercel.app. Deploy automatici da Git spenti (`vercel.json`): si
  pubblica a mano con `create_deployment`.
