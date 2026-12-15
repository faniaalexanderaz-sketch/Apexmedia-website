# Officina Bormida (demo)

Sito dimostrativo per il portfolio di Apex Media: officina meccanica e gommista **inventata** ad
Alessandria, a conduzione familiare dal 1962. Next.js 16 (App Router) + TypeScript + Tailwind v4 +
GSAP/ScrollTrigger. Nessun database: preventivo, prenotazione e stato della riparazione lavorano nel
browser (localStorage). Va su Vercel come progetto separato (root directory `officina-bormida`).

Prima di toccare il codice leggi `AGENTS.md`: le guide di questa versione di Next.js sono in
`node_modules/next/dist/docs/`.

## Dove sta cosa

- `src/data/`: **tutti i contenuti**, per riadattarlo a un cliente vero.
  - `officina.ts`: indirizzo, telefono, WhatsApp, orari (`ORARI`, `FESTIVI`), note di mestiere,
    storia, squadra, galleria (con il punto giallo `evidenza` in percentuale), FAQ, auto sostitutiva.
  - `listino.ts`: servizi `SRV-xxx` (prezzo da/a, minuti, zone dell'auto), sintomi `DGN-xx` a 35 €.
  - `auto.ts`: targhe "riconosciute" della demo, marche/modelli per la scelta a mano, coefficienti
    di prezzo per classe (utilitaria = prezzo del listino esatto).
  - `pratica.ts`: fasi della riparazione e pratica di esempio `OB-2412-0378` / `GE482KT`.
- `src/lib/`: `tempo.ts` (ora di Alessandria, badge "Aperti · chiudiamo alle…"), `preventivo.ts`
  (righe, totali, sosta), `prenotazione.ts` (14 giorni lavorativi, fasce piene e auto sostitutive
  stabili con un hash, numero pratica `OB-AAMM-NNNN`, file `.ics` vero), `pdf.ts` (PDF del
  preventivo con pdf-lib, impaginato come modulo d'officina con cartiglio), `archivio.ts` (localStorage).
- `src/components/`: `Disegni.tsx` (tutti i disegni tecnici SVG: disco freno, filtro olio,
  pneumatico, auto in pianta, mappa), `Esploso.tsx` (monta/smonta allo scroll e quote che si
  disegnano), `home/` (sezioni TAV. 02–06; `Metodo.tsx` è la linea di montaggio pinnata),
  `moduli/` (`Configuratore`, `Prenotazione`, `StatoRiparazione`, `CampoTarga`), `BadgeApex`.
- Font per PDF e immagine social: `public/font/` (Archivo Expanded/Condensed, Plex Sans in WOFF,
  Plex Mono in TTF perché pdf-lib non legge il suo WOFF).
- Foto: `public/img/` (Unsplash, bianco e nero ad alto contrasto, ritagliate 4:3 in WebP).

## Regole

- Font: solo Archivo (asse `wdth`: 125 titoli, 75 etichette), IBM Plex Sans, IBM Plex Mono.
- Colori: giallo #FFC400 solo a blocchi con testo nero e bordo nero (giallo su carta è 1,38:1),
  testo giallo solo su blu o nero; rosso #C8341F solo per avvisi ed errori, come testo solo su carta.
- Vietati: gradienti, glassmorphism, emoji come icone, recensioni o stelline, foto di meccanici in posa.
- Disclaimer "Demo realizzata da Apex Media. Attività non reale" nel piè di pagina e nel PDF.
- `/stato` è `noindex`; le altre pagine sono indicizzabili (con sitemap).
- "Riduci movimento": esplosi fermi e smontati, linea di montaggio in 4 colonne.
