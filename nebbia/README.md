# Nebbia · Profumi d'Alessandria

Demo per il portfolio di Apex Media: un piccolo marchio di profumi inventato ad Alessandria
(bottega in Via San Lorenzo 21), sei profumi ispirati alla nebbia della pianura e a luoghi della città.
**Attività non reale**: niente ordini, pagamenti o dati inviati.

## L'idea: l'organo del profumiere (struttura del 16/12/2026, aspetto rifatto il 31/12/2026)

La home è il banco di lavoro del profumiere, in legno color miele, con il sole basso che entra da sinistra.

- **Il profumo acceso** (`components/organo/Laboratorio.tsx`, `.eroe`): nome, una materia prima vera ritagliata,
  una frase, "50 ml · 95 €" e un solo tasto Aggiungi. Sul telefono c'è anche il flacone grande ed è la prima
  schermata; sul computer il flacone scelto è quello sul banco.
- **Il banco**: i sei flaconi di vetro. Toccandone uno cambiano nome, materia prima e luce (`LUCE`: ogni profumo ha
  inclinazione, lunghezza e forza dell'ombra proprie) e si accendono le sue sei note, collegate da fili sul computer.
- **L'organo**: 48 boccette su tre gradini (testa, cuore, fondo; `src/data/materie.ts`: 36 note + 12 riserve).
  Geometria in `src/lib/organo.ts`: `disponi` per il computer, `disponiStretto` per il telefono, dove tutte le
  boccette stanno nello schermo senza scorrere di lato.
- **Ombre vere**: `scripts/ombre.py` prepara `ritaglio-*.webp` (oggetto + ombra lunga già dentro), `ombra-*.webp`
  (ombra colorata del vetro, larga il 140% del flacone) e le misure in `src/lib/ritagli-misure.ts`. Il componente
  `Ritaglio.tsx` ha il riquadro grande quanto l'oggetto: l'ombra esce a destra e sotto.
- **La lezione**: passando o toccando una boccetta si apre un cartellino appeso (`Lezione.tsx`) con
  famiglia, tipo (naturale, molecola, accordo), "sa di", "come si fa" e in quali profumi c'è.
- **I cassetti** (`Cassetti.tsx`): Componi (scegli una boccetta per gradino, `src/lib/accordo.ts` dice
  a quale profumo somiglia e perché, con test), Campioni, Da regalare, Prova, La bottega.
- **La formula** `/profumi/[slug]`: un foglio che scorre da destra sopra l'organo (route group `(banco)`,
  l'organo resta montato): tabella delle sei materie, curva di evaporazione in SVG, formati, acquisto.
- Tasti: niente pillole, sono cartellini di carta con il foro (`.tag`, `.tag--pieno`, `.tag--ruggine`).
- La nebbia WebGL scritta a mano è appena un velo caldo che sale dal basso (in alto è sfumata da una maschera; `src/lib/nebbia-motore.ts`, API in `src/lib/nebbia.ts`).
- Stato dell'organo in `src/lib/banco.ts` (zustand, non salvato); carrello in `src/lib/negozio.ts`.

## Funzioni (finte, solo localStorage `nebbia-demo`)

- Formati 50 ml 95 €, 100 ml 140 €, campioncino 2 ml 6 €.
- **Set di 6 campioni** a 24 €: codice `NEBBIA24` che scala i 24 € dal primo flacone da 50 o 100 ml.
- **Carrello laterale**: spedizione gratuita da 80 € (altrimenti 6,90 €), confezione regalo con biglietto.
- **Cassa in 3 passi** `/cassa`: dati, consegna o ritiro, riepilogo; nessun campo carta; codice NB-XXXXX.
- **Prova in bottega** `/prova`: calendario martedì–sabato, festività chiuse, codice PB-XXXXX e `.ics` vero.
- Tastiera: N la bottega, C carrello, Esc chiude cassetti, formula e carrello.

## Regole

- Font SOLO Italiana (titoli), Alegreya Sans (testi, 16-17 px) e Fragment Mono (solo prezzi, millilitri, tabelle).
- Colori: legno miele #CF9C5B, legno scuro #B57F3E (cassetti), carta #FBF3E3, inchiostro #24170F, ruggine #8C3F1E
  solo dentro carrello e cassa. Il tasto principale è inchiostro.
- Niente maiuscolo spaziato, niente nome gigante in trasparenza, niente cursore finto, niente testi sotto i 14 px
  (fanno eccezione i nomi delle boccette, 14 px).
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
