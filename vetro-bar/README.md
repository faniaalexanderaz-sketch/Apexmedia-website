# Vetro · Bar & Club (demo)

Sito dimostrativo per il portfolio di Apex Media: bar caffetteria **inventato** ad Alessandria che
il venerdì e il sabato sera diventa club. Next.js 16 (App Router) + TypeScript + GSAP/ScrollTrigger +
Lenis, Tailwind 4 solo come utility. Nessun database: liste e prenotazioni lavorano in stato locale.
Va su Vercel come progetto separato (root directory `vetro-bar`).

Prima di toccare il codice leggi `AGENTS.md`: le guide di questa versione di Next.js sono in
`node_modules/next/dist/docs/`.

## L'idea: Giorno / Notte

L'interruttore nell'header (`components/Interruttore.tsx`, placca a bilanciere in SVG) cambia tutto
il sito. All'apertura la modalità si sceglie dall'ora di Alessandria (7:00–20:59 Giorno, il resto Notte)
con uno script in `<head>` (`SCRIPT_MODO` in `lib/modo.ts`), prima del primo disegno: niente lampi.
`?modo=notte` o `?modo=giorno` nell'indirizzo forzano la modalità (utile per il portfolio).

- Tutti i testi delle due anime stanno nella pagina: `<D v={{ giorno, notte }} />` (`Doppio.tsx`) e le
  classi `.g` / `.n`. Il CSS mostra solo quelle di `html[data-modo]`, quindi anche foto e layout cambiano
  solo con il CSS.
- Il cambio (`cambiaModo` in `lib/modo.ts`): una tendina verde attraversa lo schermo (solo transform), sotto cambia
  `data-modo`, la tazza lascia il posto al negroni. Con "riduci movimento" il cambio è istantaneo.
- Il suono del clic è sintetizzato con Web Audio (`lib/suono.ts`), spento di default.

## Dove sta cosa

- `data/` (**tutti i contenuti**: per un cliente vero si cambia solo qui)
  - `locale.ts`: indirizzo, telefono, orari (`ORARI`, `ORARI_TESTO`), chiusure, regole della sera, come arrivare
  - `testi.ts`: tutti i testi che cambiano tra Giorno e Notte
  - `serate.ts`: format del venerdì e del sabato a rotazione, date speciali (`SPECIALI`, es. Capodanno), sere chiuse
  - `menu.ts`: schede del menu e prezzi; scheda in evidenza di giorno e di notte
  - `prenota.ts`: slot aperitivo e serata, pacchetti privé (`scelto` = "il più scelto")
  - `quiz.ts`: le tre domande di "Cosa bevo stasera?" e i colori dei drink
  - `foto.ts`: le foto delle due anime e le didascalie dello spazio
- `src/lib/`: `tempo.ts` (ora di Roma, badge di stato), `serate.ts` (prossime 6 serate, posti già presi
  stabili), `prenota.ts` (14 giorni, slot pieni stabili, sabati quasi pieni, codici), `calendario.ts`
  (file `.ics` vero), `qr.ts` (QR finto), `modo.ts`, `suono.ts`, `gsap.ts` (GSAP caricato dopo il primo disegno)
- `src/components/`: `Header`, `Hero` (un bicchiere solo sul banco: cappuccino di giorno, negroni di notte), `Serate`,
  `Listino` (di giorno colazione, pranzo, aperitivo; di notte i cocktail; il resto in una scheda che si apre), `Quiz`,
  `Spazio`, `Prenota`, `Dove` + `Mappa` (SVG nei colori della modalità), `Footer` (newsletter finta), `BadgeApex`,
  `Movimento` (`data-deriva` sui ritagli), `cassetto/` (`Lista`, `Tavolo`, `Biglietto` con PNG e .ics, `Campi`)
- Immagini: `public/img/ritagli/` (prompt e fonti in `CREDITS.md`), foto Unsplash in `public/img/`, quelle di notte in
  bicromia verde e ambra (`*-verde.webp`). Anteprima social: `src/app/opengraph-image.tsx`.

## Regole

- Niente recensioni, numeri o clienti inventati spacciati per veri; il disclaimer nel piè di pagina resta.
- `noindex` di base (l'attività non esiste). Per un cliente vero: variabile `INDICIZZA=1` su Vercel.
- Aspetto "vetro di bottiglia" (dicembre 2026), un colore solo e due atmosfere.
  Giorno: carta #EEF1EA, verde vetro #BFD9CB, arancio #F0641E solo azioni e disco, inchiostro #15201B.
  Notte: verde bottiglia #0B1F19, vetro scuro #12352B, ambra #F2A93B solo azioni e disco, testo #E9EFE6.
- Font: SOLO Krona One (titoli maiuscoli) e Albert Sans (tutto il resto).
- Animare solo transform e opacity.
