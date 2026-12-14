# Forno Zingarelli (demo)

Sito dimostrativo per il portfolio di Apex Media: pizzeria napoletana **inventata** ad Alessandria.
Next.js 16 (App Router) + TypeScript + GSAP/ScrollTrigger, nessun database: prenotazione e asporto
lavorano in stato locale. Va su Vercel come progetto separato (root directory `forno-zingarelli`).

Prima di toccare il codice leggi `AGENTS.md`: le guide di questa versione di Next.js sono in
`node_modules/next/dist/docs/`.

## Dove sta cosa

- `src/lib/dati.ts`: **tutti i contenuti**. Menu (categorie, prezzi, badge piccante/vegetariana,
  piatti stagionali con `mesi`, cose solo al tavolo con `asporto: false`), note del menu, orari,
  chiusure fisse (`CHIUSURE`), indirizzo e telefono finti.
- `src/lib/tempo.ts`: ora di Alessandria (Europe/Rome) e badge "Forno acceso / Il forno si sta
  scaldando / Apriamo alle…".
- `src/lib/prenotazione.ts`: prossimi 14 giorni, slot 19:00–22:30, slot pieni "stabili" (hash di
  data + ora, sabato più pieno, `PIENEZZA`), primo tavolo libero proposto se un giorno è pieno,
  codice, file `.ics` vero, orari di ritiro asporto.
- `src/components/`: `Header`, `Hero`, `Menu` (schede con frecce da tastiera, + Asporto),
  `Impasto` (sezione pinnata GSAP), `Sezioni` (pizzaiolo, info con mappa SVG, piè di pagina),
  `Disegni` (pomodoro, basilico, fiamma, peperoncino in SVG), `Timbro`, `Titolo` (lettere animate),
  `Movimento` (titoli e ingredienti che cadono), `Contorno` (badge Apex e cassetto caricato al primo
  uso), `banco/` (cassetto: `Prenotazione`, `Asporto`, `Campi` con la validazione).
- `src/lib/gsap.ts`: GSAP si carica dopo il primo disegno (l'hero si anima solo con CSS): serve a
  tenere Lighthouse mobile sopra 90.
- Foto: `public/img/` (Unsplash, ritagliate e compresse in WebP). La pizza dell'hero è un ritaglio
  con trasparenza (`pizza-ritaglio.webp`).
- Anteprima social: `src/app/opengraph-image.tsx` (font e pizza in `src/lib/og/`).

## Regole

- Niente recensioni, numeri o clienti inventati spacciati per veri; il disclaimer nel piè di
  pagina resta. `robots` è `noindex`: l'attività non esiste.
- Palette: pomodoro #D7261E, crema #FFF4DC, basilico #2E7D32, arancio #F29E38, carbone #141414.
  L'arancio non va mai come testo su crema (1,98:1); il rosso piccolo su crema usa #B01E17.
- Font: Anton (titoli), Young Serif (nomi delle pizze), Familjen Grotesk (testi), Courier Prime
  (prezzi, biglietti).
- "Riduci movimento" spegne tutto: l'impasto diventa tre blocchi uno sotto l'altro.
