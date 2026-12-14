# Farmacia San Rocco · sito dimostrativo

E-commerce di una farmacia di quartiere **inventata** ad Alessandria, fatto da Apex Media per il
portfolio (linkato da infoapex.eu). Next.js 16 (App Router) + TypeScript + GSAP, senza database:
carrello, ordine e prenotazione dei servizi sono finti e vivono nel browser. Leggi `AGENTS.md`: questa versione di Next.js ha le guide in
`node_modules/next/dist/docs/`.

## Dove sta cosa

Negozio (la parte principale):

- `src/lib/negozio.ts`: **catalogo**. 7 reparti con i loro colori, 32 prodotti della "Linea San Rocco"
  (nessun marchio reale), prezzi, offerte (`pieno` = prezzo prima dello sconto), bollini, spedizione
  (4,90 €, gratis da 39 €) e ritiro in 2 ore. Online solo prodotti senza ricetta, come per legge.
- `src/components/negozio/Confezione.tsx`: le confezioni disegnate in SVG (scatola, flacone, tubo,
  barattolo, spray, termometro, misuratore), colore ed etichetta presi dal prodotto.
- `src/components/negozio/carrello.ts`: carrello in `localStorage` con `useSyncExternalStore` (resta
  dopo il ricarico, sincronizzato tra schede). `ContestoNegozio.tsx` apre il cassetto e annuncia le
  aggiunte agli screen reader. `Aggiungi.tsx`: tasto "Aggiungi" che diventa − / quantità / +.
- `src/components/negozio/CassettoCarrello.tsx`: carrello e cassa in 3 passi (carrello con soglia
  spedizione gratis, consegna e dati con validazione, riepilogo) + conferma con numero d'ordine.
  Niente dati di pagamento: si paga al ritiro o al corriere. Nota "Demo: nessun ordine è stato inviato".
- `src/components/negozio/Home.tsx`: sezioni della home (vetrina, vantaggi, reparti, offerte, classici
  del banco, consiglio del farmacista, mamma e bimbo). `Card.tsx`: card prodotto e griglia.
- Pagine: `/` (home negozio), `/negozio` (catalogo con reparto `?cat=`, ricerca `?q=`, ordinamento
  `?ordina=`), `/prodotto/[slug]` (scheda, generata in statico). Stile in `src/app/negozio.css`.

Farmacia (servizi, orari, prenotazione):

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
- `src/components/sezioni/`: Servizi (listino prenotabile), Info (Orari + Mappa SVG disegnata a
  mano), Domande, Piede. La vecchia home editoriale (Hero, Come funziona, Team) è stata tolta quando il
  sito è diventato un e-commerce.
- `src/components/Croce.tsx`: l'elemento firma, la croce fatta di 5 quadrati. Usata solo in logo,
  hero, separatore del team, piede, caricamento e conferma della prenotazione.
- `src/components/Icone.tsx`: icone SVG disegnate a mano (tratto 1,6, griglia 32).
- `src/components/Movimento.tsx`: animazioni GSAP (titoli riga per riga, parallax, croce che si
  compone allo scroll), caricate a browser libero da `MovimentoPigro.tsx`. L'entrata della vetrina è
  solo CSS per non ritardare il primo disegno. Tutto spento con "riduci movimento".
- `src/components/BadgeApex.tsx`: badge "Demo · Apex Media" in basso a sinistra, compare dopo il
  primo scroll.
- `src/app/fonts/`: Fraunces e Instrument Sans ritagliati (vedi `LEGGIMI.md`).
- `public/img/`: foto Unsplash (licenza Unsplash, gratuite), scaldate e convertite in WebP.

## Vercel

Progetto `farmacia-san-rocco`, root directory `farmacia-san-rocco`. Nessuna variabile obbligatoria;
`NEXT_PUBLIC_SITE_URL` serve solo per gli URL assoluti di Open Graph. Il sito è `noindex`: è
un'attività finta e non deve comparire su Google come farmacia vera.
