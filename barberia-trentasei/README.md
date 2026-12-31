# Barberia Trentasei

Sito dimostrativo per il portfolio Apex Media: barberia inventata ad Alessandria, due barbieri
(Davide e Samir), taglio e barba su appuntamento. Next.js 16 + GSAP (ScrollTrigger), nessun
database: la prenotazione è finta e resta nel browser (localStorage), il file .ics è vero.

Stile (rifatto il 30 dicembre 2026): manifesto da stampatore di boxe. Carta, inchiostro e rosso a
sovrastampa, righe di titolo giustificate a larghezze diverse, teste e attrezzi ritagliati che
passano sopra i titoli e i bordi. È l'opposto voluto dell'altra barberia demo (`netto-barberia/`).

## Dove sta cosa

- `data/`: tutti i contenuti. `servizi.ts` (listino e durate), `barbieri.ts` (specialità, turni,
  pause, quanto è pieno ogni giorno), `orari.ts` (orari, chiusure, passo 15 min, preavviso 30 min),
  `lavori.ts` (quattro lavori con servizio e barbiere), `contenuti.ts` (FAQ), `locale.ts` (indirizzo).
- `src/lib/agenda.ts`: posti liberi calcolati dalla durata dei servizi, agende diverse per barbiere,
  posti occupati stabili (hash per giorno), unione per "il primo libero", stato Aperti/Chiusi, .ics.
- `src/components/`, nell'ordine della pagina: `Manifesto` (apertura), `Prezzi` (ogni riga prenota),
  `Incontro` (Davide contro Samir, con tabella di confronto), `Lavori`, `Dove` (orari, mappa, FAQ e
  chiusura con "spettinato" tagliato dalle forbici). `Fascetta` è la barra col tasto Prenota, visibile
  solo quando manifesto e chiusura sono fuori schermo. `Riga` è la riga di titolo giustificata,
  `Movimento` i due gesti legati allo scorrimento, `Stato` ora e prenotazioni, `Apex` il badge.
- `src/components/prenota/Prenota.tsx`: prenotazione a schermo intero in 5 passi e conferma.
- Stili tutti in `src/app/globals.css` (solo il preflight di Tailwind, nessuna classe utility).

## Regole

- Colori: carta #E8E0CC, inchiostro #111111, rosso #E0301E (tasti e sovrastampa, testo nero sopra).
  Niente sezioni a colore pieno e niente figurine dei barbieri: Alex le ha già scartate.
- Font: Anybody (larghezza variabile 50–150, peso 900) per titoli, prezzi e bottoni; Libre Franklin
  per i testi.
- Righe giustificate: `<Riga testo wdth em>` dentro un contenitore `.giusta`. `em` è la larghezza
  della parola MAIUSCOLA a corpo 1 con quella larghezza di carattere, più un filo di margine: se cambi
  parola o `wdth` va rimisurata nel browser, altrimenti la riga esce o resta corta.
- Movimento: solo transform e opacity. I pezzi del manifesto "battono" una volta (CSS); i barbieri si
  avvicinano e le forbici tagliano (GSAP). Con "riduci movimento" o senza script la pagina è completa.
- Immagini: `public/ritagli/` (testa, nuca, i due barbieri, forbici, rasoio, macchinetta, con ombra a
  parte dove serve) sono immagini generate e scontornate; `public/stampe/` sono foto da Unsplash. Tutte
  passano da `scripts/stampa.py`, che le porta ai due inchiostri del manifesto e crea anche la trama
  della carta e l'usura dei titoli.
- `src/app/opengraph-image.png` è uno scatto del manifesto a 1200×630: va rifatto se cambia l'apertura.
- Disclaimer "Attività non reale" obbligatorio. Sito `noindex`: per farlo indicizzare impostare
  `NEXT_PUBLIC_INDICIZZA=1`.
- Vercel: progetto `barberia-trentasei`, root directory `barberia-trentasei`, online su
  https://barberia-trentasei.vercel.app. Deploy automatici da Git spenti (`vercel.json`): si
  pubblica a mano con `create_deployment`.
