# Officina Morandini (demo)

Sito dimostrativo per il portfolio di Apex Media: officina meccanica e gommista **inventata** ad
Alessandria, della famiglia Morandini dal 1962. Rifatto il 30/12/2026 come "il cartello del gommista"
(prima era una "tavola tecnica" con carta millimetrata ed esplosi SVG). Lo stesso giorno ha cambiato nome:
si chiamava Officina Bormida. Cartella, progetto Vercel, slug del portfolio e prefisso `OB-` delle pratiche
restano quelli; il fiume Bormida sulla mappa è un luogo vero e resta. Next.js 16 (App Router) + TypeScript + Tailwind v4 +
GSAP/ScrollTrigger. Nessun database: preventivo, prenotazione e stato della riparazione lavorano nel
browser (localStorage). Va su Vercel come progetto separato (root directory `officina-bormida`).

Prima di toccare il codice leggi `AGENTS.md`: le guide di questa versione di Next.js sono in
`node_modules/next/dist/docs/`.

## Com'è fatto

Manifesto da officina: titoli stretti in corsivo maiuscolo, prezzi enormi, pezzi fotografati a colori,
ritagliati e grandi. Ordine della home: apertura con il nome grande ("Officina Morandini"), cosa fa e dove,
"Preventivo in 1 minuto" col campo targa (la targa porta al configuratore già scritta), la gomma a destra
che non copre mai le lettere del nome e la fascia rossa con orari e telefono → listino a righe grandi con
un pezzo ritagliato per gruppo (ogni riga apre il preventivo con quel lavoro) → "Segui la tua auto"
(fascia nera con la pratica di esempio) → come lavoriamo (quattro stazioni) → la nostra storia → auto
sostitutiva → orari e mappa → domande frequenti → piede. Una sola azione principale: il preventivo (sul telefono resta in una barra
in basso quando il campo targa esce dallo schermo).

Movimento: la gomma rotola dentro al caricamento (CSS) e gira legata allo scroll (GSAP, solo
rotazione, dentro `gsap.matchMedia` con "riduci movimento" rispettato). Nient'altro si muove.
Senza JavaScript la pagina è completa e il campo targa porta comunque a `/preventivo?targa=…`.

## Dove sta cosa

- `src/data/`: **tutti i contenuti**, per riadattarlo a un cliente vero.
  - `officina.ts`: indirizzo, telefono, WhatsApp, orari (`ORARI`, `FESTIVI`), note di mestiere,
    storia, squadra, galleria, FAQ, auto sostitutiva, le quattro `STAZIONI` di "Come lavoriamo".
  - `listino.ts`: servizi `SRV-xxx` (prezzo da/a, minuti, zone dell'auto), sintomi `DGN-xx` a 35 €,
    `GRUPPI` (come sono raggruppati nella home).
  - `auto.ts`: targhe "riconosciute" della demo, marche/modelli per la scelta a mano, coefficienti
    di prezzo per classe (utilitaria = prezzo del listino esatto).
  - `pratica.ts`: fasi della riparazione e pratica di esempio `OB-2412-0378` / `GE482KT`.
- `src/lib/`: `tempo.ts` (ora di Alessandria, "Aperti, chiudiamo alle…"), `preventivo.ts`
  (righe, totali, sosta), `prenotazione.ts` (14 giorni lavorativi, fasce piene e auto sostitutive
  stabili con un hash, numero pratica `OB-AAMM-NNNN`, file `.ics` vero), `pdf.ts` (PDF del
  preventivo con pdf-lib), `archivio.ts` (localStorage), `gsap.ts` (GSAP caricato solo quando serve).
- `src/components/`: `home/` (una sezione per file: `Apertura`, `Listino`, `Segui`, `Metodo`, `Storia`,
  `Sostitutiva`, `Dove`, `Domande`), `moduli/` (`Configuratore`, `Prenotazione`, `StatoRiparazione`,
  `CampoTarga`), `Icone.tsx` (frecce e spunte in SVG: il font non le ha), `Disegni.tsx` (auto in
  pianta e mappa), `BarraAzioni`, `BadgeApex`, `Header`, `Piede`, `Foglio` (cornice delle pagine interne).
- `src/app/globals.css`: colori, caratteri e tutte le classi del sito. Le classi stanno dentro
  `@layer components`: fuori da un layer batterebbero le utility di Tailwind (`hidden`, `sm:…`).
- Ritagli: `public/ritagli/` (gomma, freno, olio e filtro, pila di gomme, chiave dinamometrica, auto).
  Origine e prompt in `CREDITS.md`. Ombra: `.ritaglio-ombra` (drop-shadow, solo su ritagli fermi);
  la gomma che gira ha un'ombra a terra separata (`.ombra-terra`).
- Foto in bianco e nero: `public/img/` (Unsplash), usate solo nella storia.
- Caratteri del sito: `src/app/fonts/` (Barlow Condensed e Barlow da `@fontsource` 5.0.14, in WOFF2).
  `public/font/` serve al PDF (Archivo, IBM Plex: pdf-lib li incorpora) e all'immagine social (Barlow in WOFF).

## Regole

- Font: Barlow Condensed corsivo maiuscolo per titoli e prezzi (`.t-espanso`, `.t-largo`, `.t-prezzo`),
  Barlow per i testi. Niente monospace. Il PDF tiene Archivo e Plex.
- Colori: cemento #E7E5E0, bianco, nero gomma #141414, rosso minio #E5431A solo per azioni e
  blocchi, sempre con testo nero sopra (mai testo rosso su chiaro; errori in #A8200B). Niente giallo.
- Nomi e titoli (richiesta di Alex): il titolo grande dell'apertura è il nome dell'attività, niente slogan;
  i titoli delle sezioni sono di due o tre parole ("Listino", "Come lavoriamo", "La nostra storia").
  In home il logo in alto è la sigla OM (`<Header sigla />`), nelle altre pagine il nome intero.
- Un solo stile di bottone principale (`.btn`, rosso); `.btn-linea` e `.btn-nero` per il resto.
- Vietati: carta millimetrata, "TAV.", quote, ombre dure, gradienti, glassmorphism, emoji come icone,
  recensioni o stelline, numeri inventati, etichettine sopra i titoli.
- Disclaimer "Demo realizzata da Apex Media. Attività non reale" nel piè di pagina e nel PDF; il badge
  "Demo · Apex Media" resta, piccolo (in basso a sinistra sul telefono, a destra sul computer).
- `/stato` è `noindex`; le altre pagine sono indicizzabili (con sitemap), come prima.
- "Riduci movimento": la gomma è ferma.
- Niente `npm test`: i controlli sono `npm run build`, `npx tsc --noEmit`, `npm run lint` e i tre
  percorsi nel browser (preventivo con PDF, prenotazione con .ics, stato con approvazione).
