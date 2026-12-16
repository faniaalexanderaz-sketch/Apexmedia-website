# Nebbia · Profumi d'Alessandria

Demo per il portfolio di Apex Media: un piccolo marchio di profumi inventato ad Alessandria
(bottega in Via San Lorenzo 21), sei profumi ispirati alla nebbia della pianura e a luoghi della città.
**Attività non reale**: niente ordini, pagamenti o dati inviati.

## L'idea: la nebbia che si dirada

- Una nebbia WebGL vera copre tutto il sito (`src/lib/nebbia-motore.ts`, WebGL1 a mano, rumore fbm
  lentissimo a metà risoluzione). Il cursore o il dito la aprono; la scia si richiude in circa 4 s.
- La nebbia è un canvas fisso **sopra** il contenuto (`pointer-events: none`). Indice, carrello, scaffale,
  cursore e loader stanno sopra.
- `src/lib/nebbia.ts` è l'API usata dai componenti: `densita`, `copri` (muro di nebbia prima di cambiare
  pagina), `dirada`, `traccia`.
- Una sola colonna stretta, come un libretto di profumeria. Niente menu: in alto c'è un indice di parole
  minuscole, che diventano nitide quando ci passi vicino.
- Ogni profumo è un capitolo: il flacone si condensa dalla nebbia scorrendo, ruota col cursore, e le note
  (testa, cuore, fondo) compaiono come cartellini legati da un filo (`Flacone.tsx`).
- Aggiungendo al carrello, il flacone vola nel carrello e lascia una nuvoletta (`src/lib/volo.ts`).

## Funzioni (finte, solo localStorage `nebbia-demo`)

- **Scheda prodotto** `/profumi/[slug]`:
  - formati 50 ml 95 €, 100 ml 140 €, campioncino 2 ml 6 €;
  - note, intensità, durata, "Si abbina a".
- **Trova il tuo profumo**: 4 domande, poi un risultato con il perché (`src/data/trova.ts`).
- **Set di 6 campioni** a 24 €: alla conferma dà il codice `NEBBIA24`, che scala i 24 € dal primo
  flacone da 50 o 100 ml.
- **Carrello laterale**:
  - spedizione gratuita da 80 € (altrimenti 6,90 €);
  - confezione regalo con biglietto.
- **Cassa in 3 passi** `/cassa`:
  - dati, consegna o ritiro in bottega, riepilogo;
  - nessun campo carta;
  - conferma con codice NB-XXXXX.
- **Prova in bottega** `/prova`:
  - calendario martedì–sabato, festività chiuse;
  - conferma PB-XXXXX e file `.ics` vero.
- Scaffale rapido (tasto N), carrello (tasto C), Esc per chiudere.

## Regole

- Font SOLO Italiana (titoli) e Fragment Mono (note, prezzi, etichette).
- Colori:
  - grigio nebbia #D9D8D4;
  - latte #F5F4F0;
  - grafite #1E1E1C;
  - ruggine #8C4A2F solo per il carrello.
- Testi, prezzi e dati SOLO in `src/data/` (`profumi.ts`, `trova.ts`, `bottega.ts`). Importi in centesimi.
  Conti in `src/lib/conti.ts`, test con `npm test`.
- Il quartiere "Feltro" richiama le fabbriche di cappelli, ma senza nominare marchi.
- Niente recensioni, numeri di clienti o scarsità inventati.
- Il disclaimer "Demo realizzata da Apex Media. Attività non reale" e il badge "Demo · Apex Media" sono
  obbligatori.
- Il sito è `noindex`, salvo `NEXT_PUBLIC_INDICIZZA=1`.
- Con "riduci movimento", o senza WebGL, la nebbia è un velo statico in CSS e i testi sono subito visibili.
- Loader: solo alla prima visita e solo entrando dalla home.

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
