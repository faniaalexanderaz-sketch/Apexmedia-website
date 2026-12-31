# Cinema Moderno — demo Apex Media

Sito dimostrativo per il portfolio di Apex Media: sala d'essai **inventata** in Via Trotti 27 ad
Alessandria, 180 poltrone di velluto, dal 1938. Rassegne, film in lingua originale, cineforum il
mercoledì, matinée per le scuole. **Attività non reale**, film e locandine inventati.

Rifatto il 31 dicembre 2026. Idea: **il cartellone del cinema**. La prima schermata è lo schermo della sala
con gli orari di stasera e dei prossimi giorni, visto da dietro una fila di poltrone. Un solo tasto,
"Scegli il posto", apre la pianta sullo spettacolo più vicino. La versione precedente ("sei seduto in
sala", rulli e proiettore WebGL che bloccavano lo scorrimento) è stata tolta.

## Stack

Next.js 16 (App Router) + TypeScript + GSAP (solo nella prenotazione). CSS puro, niente Tailwind, niente
Lenis, niente WebGL: la pagina scorre in modo normale. Nessun database: biglietti e tessere in
`localStorage` (`cinema-moderno-biglietti`, `cinema-moderno-tessere`).

```bash
npm install
npm run dev            # http://localhost:3000
npm test               # posti, programma, ora di Roma, insegna, vista dal posto
npx next build && npx next start -p 3311
```

## Dove sta cosa

- `data/`: TUTTI i contenuti. `film.ts` (11 film inventati, sinossi, fotogramma), `rassegne.ts`, `sala.ts`
  (indirizzo, storia, tariffe in centesimi, tessera socio, scuole), `programma.ts` (schema settimanale,
  cineforum, giorni speciali).
- `src/lib/`: `tempo.ts` (ora di Roma), `programma.ts` (14 giorni), `insegna.ts` (che cosa scrivere nella
  prima schermata e nel cartellone in base all'ora), `posti.ts` (12 file × 15, corridoio, 4 posti
  carrozzina in fila L, occupati stabili, calcolo della vista), `ics.ts`, `qr.ts` (QR finto), `cassa.ts`.
- `src/app/page.tsx`: pagina dinamica, il server scrive l'ora giusta: il programma si legge anche senza script.
- `src/components/Cinema.tsx`: guscio, menu, prenotazione. `contesto.tsx`: `apriBiglietti(proiezione?)`.
- `src/components/sezioni/`: Insegna (prima schermata), Cartellone (locandine e orari), Programma (giorno per
  giorno, sotto la pellicola), Rassegne, Cineforum (con tessera socio), Biglietti (prezzi), LaSala, Piede.
- `src/components/prenota/`: spettacolo → posti (pianta anche da tastiera, massimo 8) → nome e pagamento
  finto → biglietto con QR finto e `.ics`. `Vista.tsx` è lo schermo visto dal posto.
- `Locandina.tsx`: carta piegata con ombra, da `public/img/loc-<id>-360|720.webp`.

Tasti: M menu, B biglietti, Esc chiude.

## Stile

- Colori: nero `#0B0A09`, velluto `#4A0F14`, bianco schermo `#F2EFE8`, muro `#E3DDCF`. I colori forti
  arrivano solo dalle locandine.
- Font: Antonio (titoli), Work Sans (testi), Azeret Mono SOLO per orari e codici. Se i font web non
  arrivano c'è una riserva di sistema con lo stesso ingombro (`Moderno riserva` in `globals.css`).
- Ritagli trasparenti con ombra vera: poltrone, pellicola, bobina, rotolo di biglietti, 11 locandine.
- Movimento: solo transform e opacity. Le luci si abbassano una volta all'apertura; poltrone, pellicola e
  bobina si muovono con lo scorrimento dove il browser lo permette. Tutto fermo con `prefers-reduced-motion`.
- Niente occhielli sopra i titoli, niente card, niente pillole.
- "Attività non reale" nel piede e nel menu, badge "Demo · Apex Media", `noindex` salvo `NEXT_PUBLIC_INDICIZZA=1`.
- Immagini: vedi `CREDITS.md`.

## Pubblicazione

Progetto Vercel `apex-demo-cinema-moderno`, root directory `cinema-moderno`. Deploy automatici
spenti (`vercel.json`): si pubblica con `create_deployment` e lo SHA completo del commit.
