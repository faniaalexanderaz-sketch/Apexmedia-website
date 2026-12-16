# Palazzo Gaia · 12 camere in centro

Demo per il portfolio di Apex Media. Boutique hotel **inventato** in un palazzo del 1871 in Via Plana 21 ad Alessandria: 12 camere tutte diverse, colazione in cortile, biblioteca in mansarda e prenotazione diretta.

Disclaimer "Attività non reale" obbligatorio. Sito `noindex`, a meno che sia impostato `INDICIZZA=1`.

## Idea: si sale con l'ascensore

Il sito è il palazzo visto in sezione. Lo scroll fa salire una cabina a gabbia del 1912: quadrante d'ottone con la lancetta, cancello a soffietto e pulsantiera.

- **Piani:** T (androne, cortile, colazione) · 1° (Classiche) · 2° (affrescate) · 3° (Suite e terrazza) · M (biblioteca).
- **Scroll:** muove la scena fissa. Il motore è in `src/components/Ascensore.tsx`, con GSAP e Lenis.
  - Tra un piano e l'altro passano i solai in ombra e la cabina si scurisce.
  - Quando ci si ferma, si aggancia al piano più vicino.
  - All'arrivo il cancello disegnato su canvas si apre a scatti (`src/lib/cancello.ts`) e i testi entrano da sotto una maschera.
- **Menu:** è la pulsantiera d'ottone (a destra su computer, in basso sul telefono). Tasti da tastiera: T, 1, 2, 3, M, e P per prenotare.
- **Visita della camera** (`Visita.tsx`): tre inquadrature (ingresso, letto, finestra) in dissolvenza da pellicola, con un lento Ken Burns e un dettaglio per ognuna. La porta si apre da una fessura.
- **Cursore** su computer: una chiave d'albergo con il pendaglio che oscilla (`Cursore.tsx`).
- **Passaggio tra pagine:** due battenti di ferro (`Porte.tsx`).
- **Suono:** campanello "ding" e scatto del cancello, sintetizzati con WebAudio. Spento di default (tasto nella testata).
- **Loader:** solo alla prima visita, circa 1,4 s: la lancetta scende da M a T.
- **Versione statica:** con movimento ridotto o `?statico` tutto è una pagina normale, che si legge dall'alto in basso.

## Motore di prenotazione (`/prenota`)

È in `src/components/ricevimento/`.

1. **Date e ospiti:**
   - Calendario di due mesi (uno sul telefono) con il prezzo più basso di ogni notte. I prezzi compaiono a cascata.
   - Legenda per weekend e prefestivi, fiere (minimo 2 notti) e notti esaurite.
   - Si possono aggiungere bambini, con la loro età.
2. **Camere libere:** foto, m², letto, vista e cosa è incluso.
   - Due tariffe con il totale: Flessibile (cancellazione gratuita fino a 48 h prima, paghi in hotel) e Non rimborsabile (−12%).
   - "Perché non vedo le altre camere" dice il motivo per ognuna.
   - `?camera=201` mette per prima la camera scelta dalla visita.
3. **Extra:** colazione in camera, parcheggio convenzionato, arrivo dopo le 23, Barbera del Monferrato.
4. **Dati dell'ospite**, con validazione accessibile.
5. **Pagamento finto:** non si chiede la carta in nessun caso.
6. **Conferma:** codice `PG-AAMM-NNNN`, file `.ics` vero, la chiave appesa col numero della camera e l'elenco delle prenotazioni con la possibilità di annullarle.

Il riepilogo resta fisso a destra (su telefono c'è la barra del totale in basso). La **tassa di soggiorno** è sempre indicata a parte.

Le prenotazioni restano in localStorage (`palazzo-gaia-demo`, zustand) e **occupano davvero** le notti: cercando di nuovo le stesse date, la camera non è più libera. Le notti già "vendute ad altri" sono generate da un seme fisso in `src/lib/disponibilita.ts`, quindi sono uguali per tutti.

## Dove stanno i dati

I contenuti si cambiano SOLO qui:

- `data/palazzo.ts`: indirizzo, orari e i testi dei 5 piani.
- `data/camere.ts`: le 12 camere (testi, prezzo base, capienza, culla, dotazioni, le 3 inquadrature).
- `data/tariffe.ts`: stagioni, weekend, prefestivi, fiere, supplementi, tariffe, extra e tassa di soggiorno.

I calcoli sono in `src/lib/prezzi.ts` e `src/lib/disponibilita.ts`, con test (`npm test`, 10 test).

## Stile

- **Font:** SOLO Libre Caslon Display (titoli) e Jost (testi).
  - Caslon Display non ha il corsivo: i nomi delle camere in corsivo usano il corsivo di Libre Caslon Text, dello stesso disegnatore.
  - I file sono in `src/app/fonts/`.
- **Colori:**
  - intonaco #EFE7DA (fondo)
  - ferro battuto #23211F (testo, bottoni)
  - ottone #A88A55 (per il testo: #7A6236)
  - un solo accento, verde persiana #44594A (bottoni di conferma)
- **Bottoni:** rettangoli con filetto, mai a pillola.
- **Curve:** mai lineari, con durate da 0,4 a 1,2 s.

## Immagini

- Tutte generate con Higgsfield: i prompt sono in `CREDITS.md`.
- Gli originali passano da `node scripts/immagini.mjs <cartella>`: stesso viraggio e stessa grana, AVIF e WebP a 640/1280/2400, poi `src/lib/foto.json` con il segnaposto sfocato.
- `scripts/og.mjs` rifà l'anteprima social (`src/app/opengraph-image.jpg`). Servono i font TTF installati.

## Comandi

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # vitest
npm run build
```

## Pubblicazione

- Progetto Vercel `apex-demo-palazzo-gaia` (root directory `palazzo-gaia`).
- In `vercel.json` c'è `"git": { "deploymentEnabled": false }`, quindi i push non pubblicano niente.
- Si pubblica con `create_deployment` indicando lo SHA completo del commit.
- Variabile facoltativa: `INDICIZZA=1` per aprirlo ai motori di ricerca (solo per un cliente vero).

## Riferimenti studiati

BMSG FES'24 (guida ai piani come ascensore), The Drake Hotel, Casa Momo, White Desert, Tengile/MalaMala. Principi presi da questi siti:

- Una sola metafora che fa da menu e indica dove sei.
- Il bottone Prenota sempre visibile.
- Una sola data da scegliere per volta.
- I passaggi spiegati prima di chiedere i dati.
