# Palazzo Gaia · 12 camere in centro

Demo per il portfolio di Apex Media. Boutique hotel **inventato** in un palazzo del 1871 in Via Plana 21 ad Alessandria: 12 camere tutte diverse, colazione in cortile, biblioteca in mansarda e prenotazione diretta.

Disclaimer "Attività non reale" obbligatorio. Sito `noindex`, a meno che sia impostato `INDICIZZA=1`.

## Idea: la facciata è il menu (rifatta il 30/12/2026)

Si apre con il palazzo giallo ritagliato, intero: ogni fila di finestre porta al suo piano (3 suite, 2 affrescate, 1 classiche,
T cortile, M biblioteca), con il prezzo più basso accanto. Un solo tasto pieno, "Scegli le date".

- **Home** (`src/app/page.tsx`, stile in `src/app/home.css`): suite su giallo, affrescate su bianco, classiche a righe su verde,
  colazione, mansarda, dove siamo. Ogni camera ha foto, prezzo vero (`prezzoDa`) e "Prenota questa camera". È HTML statico: si
  legge e si usa anche senza script.
- **Chiavi** (`Chiave.tsx`): ritaglio con targa vuota, il numero è testo vero. Dondolano di pochi gradi scorrendo (solo CSS,
  `animation-timeline: view()`); con movimento ridotto stanno ferme.
- **Ascensore** (`Piani.tsx`): ridotto a quattro tasti piatti a destra, solo su computer.
- **Telefono:** dopo l'apertura resta in basso la barra "Scegli le date".
- **Scheda della camera** (`Visita.tsx`): tre inquadrature in dissolvenza (GSAP).
- **Tolti e da non rimettere:** cabina a gabbia con cancello su canvas, quadrante e pulsantiera d'ottone, cursore a chiave, battenti
  tra le pagine, suono, loader, Lenis.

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

- `data/palazzo.ts`: indirizzo, orari e i testi della home (`HOME`).
- `data/camere.ts`: le 12 camere (testi, prezzo base, capienza, culla, dotazioni, le 3 inquadrature).
- `data/tariffe.ts`: stagioni, weekend, prefestivi, fiere, supplementi, tariffe, extra e tassa di soggiorno.

I calcoli sono in `src/lib/prezzi.ts` e `src/lib/disponibilita.ts`, con test (`npm test`, 10 test).

## Stile

- **Font:** SOLO Cormorant Garamond 600 (titoli, prezzi, numeri: cifre `lining-nums`) da `next/font/google` e Jost (testi, in
  `src/app/fonts/`). Niente corsivi, niente etichette maiuscole spaziate.
- **Colori:** giallo palazzo #E2B45C, verde persiana #2C4636, bianco #FBF8F1, ferro #22201E (testo e tasti). Tinte piatte.
- **Tasti:** rettangoli, mai pillole. Un solo tasto pieno per schermata.

## Immagini

- Tutte generate con Higgsfield: i prompt sono in `CREDITS.md`.
- Gli originali passano da `node scripts/immagini.mjs <cartella>`: stesso viraggio e stessa grana, AVIF e WebP a 640/1280/2400, poi `src/lib/foto.json` con il segnaposto sfocato.
- Ritagli in `public/img/ritagli/` (facciata, chiave, limone, poltrona, valigia, vassoio), origine in `CREDITS.md`.
- L'anteprima social (`src/app/opengraph-image.jpg`) è una foto dell'apertura a 1200×630.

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
