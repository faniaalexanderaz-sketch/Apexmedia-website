# Nebbia · Profumi d'Alessandria

Demo per il portfolio di Apex Media: un piccolo marchio di profumi inventato ad Alessandria
(bottega in Via San Lorenzo 21), sei profumi ispirati alla nebbia della pianura e a luoghi della città.
**Attività non reale**: niente ordini, pagamenti o dati inviati.

## L'idea: l'organo del profumiere (rifatta il 16/12/2026)

La home non è una colonna di prodotti: è il banco di lavoro del profumiere.

- **L'organo** (`components/organo/Laboratorio.tsx`): 48 boccette di materie prime su tre gradini a
  semicerchio. Testa davanti, cuore in mezzo, fondo dietro (`src/data/materie.ts`: 36 note dei sei
  profumi + 12 riserve della bottega). La geometria è calcolata in uno spazio virtuale 1000 × 380
  (`src/lib/organo.ts`) e resa in percentuali; sul telefono l'organo scorre di lato.
- **Il banco**: i sei flaconi finiti. Toccandone uno le sue sei note si accendono sull'organo, fili sottili
  le collegano al flacone, la nebbia si apre attorno a loro e il nome del profumo compare enorme dietro.
- **La lezione**: passando o toccando una boccetta si apre un cartellino appeso (`Lezione.tsx`) con
  famiglia, tipo (naturale, molecola, accordo), "sa di", "come si fa" e in quali profumi c'è.
- **I cassetti** (`Cassetti.tsx`): Componi (scegli una boccetta per gradino, `src/lib/accordo.ts` dice
  a quale profumo somiglia e perché, con test), Campioni, Da regalare, Prova, La bottega.
- **La formula** `/profumi/[slug]`: un foglio che scorre da destra sopra l'organo (route group `(banco)`,
  l'organo resta montato): tabella delle sei materie, curva di evaporazione in SVG, formati, acquisto.
- Tasti: niente pillole, sono cartellini di carta con il foro (`.tag`, `.tag--pieno`, `.tag--ruggine`).
- La nebbia WebGL scritta a mano resta sopra tutto (`src/lib/nebbia-motore.ts`, API in `src/lib/nebbia.ts`).
- Stato dell'organo in `src/lib/banco.ts` (zustand, non salvato); carrello in `src/lib/negozio.ts`.

## Funzioni (finte, solo localStorage `nebbia-demo`)

- Formati 50 ml 95 €, 100 ml 140 €, campioncino 2 ml 6 €.
- **Set di 6 campioni** a 24 €: codice `NEBBIA24` che scala i 24 € dal primo flacone da 50 o 100 ml.
- **Carrello laterale**: spedizione gratuita da 80 € (altrimenti 6,90 €), confezione regalo con biglietto.
- **Cassa in 3 passi** `/cassa`: dati, consegna o ritiro, riepilogo; nessun campo carta; codice NB-XXXXX.
- **Prova in bottega** `/prova`: calendario martedì–sabato, festività chiuse, codice PB-XXXXX e `.ics` vero.
- Tastiera: N la bottega, C carrello, Esc chiude cassetti, formula e carrello.

## Regole

- Font SOLO Italiana (titoli) e Fragment Mono (note, prezzi, etichette).
- Colori: nebbia #D9D8D4, latte #F5F4F0, grafite #1E1E1C, ruggine #8C4A2F solo per il carrello.
- Testi, prezzi e dati SOLO in `src/data/` (`profumi.ts`, `materie.ts`, `bottega.ts`). Importi in centesimi.
  Test con `npm test` (conti, organo, accordo).
- Il quartiere "Feltro" richiama le fabbriche di cappelli, senza nominare marchi.
- Niente recensioni, numeri di clienti o scarsità inventati.
- Disclaimer "Demo realizzata da Apex Media. Attività non reale" e badge "Demo · Apex Media" obbligatori
  (striscia in fondo al banco e colophon delle pagine di servizio).
- Il sito è `noindex`, salvo `NEXT_PUBLIC_INDICIZZA=1`.
- Con "riduci movimento", o senza WebGL, la nebbia è un velo statico in CSS e niente entra animato.

## Comandi

```bash
npm install
npm run dev      # sviluppo
npm test         # conti, set, agenda, .ics
npm run build
```

Immagini: `python3 -I scripts/preset.py <cartella originali> src/assets` (vedi `CREDITS.md`).

## Pubblicazione

Progetto Vercel `apex-demo-nebbia` (root directory `nebbia`). I deploy automatici da Git sono spenti
(`vercel.json`): si pubblica con `create_deployment` usando lo SHA completo del commit su `main`.
