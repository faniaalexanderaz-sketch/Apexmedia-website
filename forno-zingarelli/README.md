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
- `src/components/`: `Header`, `Apertura` (pizza ritagliata enorme che esce dal bordo e cade sul menu),
  `Menu` (`DiPunta`: tre pizze grandi con prezzo e tasto; `Listino`: tutto il menu a schede), `Prenota` (si parte dal
  numero di persone), `Impasto`, `Sezioni` (Totò e Carmela, dove e quando, piè di pagina), `Movimento` (`data-gira` e
  `data-sposta`, solo transform), `Contorno` (badge Apex e cassetto caricato al primo uso), `banco/` (cassetto:
  `Prenotazione`, `Asporto`, `Campi` con la validazione).
- Immagini: `public/img/ritagli/` (pizze e ingredienti ritagliati, prompt in `CREDITS.md`), foto Unsplash in
  `public/img/`. I ritagli hanno `pointer-events: none`: il riquadro trasparente non deve rubare i clic ai tasti.
- Anteprima social: `src/app/opengraph-image.tsx` (font e pizza in `src/lib/og/`).

## Regole

- Niente recensioni, numeri o clienti inventati spacciati per veri; il disclaimer nel piè di
  pagina resta. `robots` è `noindex`: l'attività non esiste.
- Aspetto "insegna di pizzeria" (dicembre 2026). Colori: farina #FBF6EC, rosso #CF2E1D (testo piccolo #A82414), nero
  #1A1512, crosta #C8894A solo filetti, basilico #2E6B3B. Niente sfumature, niente pillole.
- Font: SOLO Bevan (titoli, in minuscolo) e Libre Franklin (tutto il resto).
- "Riduci movimento" spegne tutto; i contenuti sono visibili anche senza script.
