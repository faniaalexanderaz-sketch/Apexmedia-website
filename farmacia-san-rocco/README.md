# Farmacia San Rocco · sito dimostrativo

Sito di una farmacia di quartiere **inventata** ad Alessandria, fatto da Apex Media per il portfolio
(linkato da infoapex.eu). Next.js 16 (App Router) + TypeScript + GSAP, senza database: la prenotazione
è finta e vive nello stato del browser. Leggi `AGENTS.md`: questa versione di Next.js ha le guide in
`node_modules/next/dist/docs/`.

## Dove sta cosa

- `src/lib/dati.ts`: **tutti i contenuti**. Indirizzo, telefono, orari con pausa pranzo, festivi,
  vigilie solo mattina, i 6 servizi (prezzo, durata, giorni in cui si fanno, cosa portare), team, FAQ,
  come arrivare.
- `src/lib/orari.ts`: ora di Alessandria (fuso Europe/Rome, qualunque sia quello del visitatore),
  stato "Aperta ora / Chiude alle 19:30", turni festivi (una domenica ogni quattro).
- `src/lib/prenotazione.ts`: slot dei prossimi 14 giorni (domenica e festivi chiusi, slot "occupati"
  calcolati con un hash: casuali ma sempre uguali), validazione di nome e telefono, codice
  prenotazione, file `.ics` vero (ora convertita in UTC, promemoria 2 ore prima).
- `src/components/prenota/`: `Contesto.tsx` (stato in memoria: chiudi e riapri senza perdere i dati),
  `Cassetto.tsx` (il `<dialog>` a 4 passi + conferma, caricato solo al primo clic),
  `BottonePrenota.tsx`.
- `src/components/sezioni/`: Hero, Servizi (listino), ComeFunziona, Team, Info (Orari + Mappa SVG
  disegnata a mano), Domande, Piede.
- `src/components/Croce.tsx`: l'elemento firma, la croce fatta di 5 quadrati. Usata solo in logo,
  hero, separatore del team, piede, caricamento e conferma della prenotazione.
- `src/components/Icone.tsx`: icone SVG disegnate a mano (tratto 1,6, griglia 32).
- `src/components/Movimento.tsx`: animazioni GSAP (titoli riga per riga, parallax, croce che si
  compone allo scroll), caricate a browser libero da `MovimentoPigro.tsx`. L'entrata dell'hero è solo
  CSS (`TitoloParole.tsx`) per non ritardare il primo disegno. Tutto spento con "riduci movimento".
- `src/components/BadgeApex.tsx`: badge "Demo · Apex Media" in basso a sinistra, compare dopo il
  primo scroll.
- `src/app/fonts/`: Fraunces e Instrument Sans ritagliati (vedi `LEGGIMI.md`).
- `public/img/`: foto Unsplash (licenza Unsplash, gratuite), scaldate e convertite in WebP.

## Vercel

Progetto `farmacia-san-rocco`, root directory `farmacia-san-rocco`. Nessuna variabile obbligatoria;
`NEXT_PUBLIC_SITE_URL` serve solo per gli URL assoluti di Open Graph. Il sito è `noindex`: è
un'attività finta e non deve comparire su Google come farmacia vera.
