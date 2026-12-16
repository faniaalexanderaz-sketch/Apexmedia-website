# Cinema Moderno — demo Apex Media

Sito dimostrativo per il portfolio di Apex Media: sala d'essai **inventata** in Via Trotti 27 ad
Alessandria, 180 poltrone di velluto, dal 1938. Rassegne, film in lingua originale, cineforum il
mercoledì, matinée per le scuole. **Attività non reale**, film e locandine inventati.

Idea: **sei seduto in sala**. Si apre dall'ultima fila, le luci si abbassano, il sito parte sullo
schermo. Ogni sezione è un "rullo" che entra con otturatore, grana e sfarfallio.

## Stack

Next.js 16 (App Router) + TypeScript + GSAP (CustomEase, Draggable, Inertia). CSS puro, niente
Tailwind. WebGL solo per il proiettore (`Proiettore.tsx`, un fragment shader a 24 fps e
risoluzione ridotta). Nessun database: biglietti e tessere in `localStorage`
(`cinema-moderno-biglietti`, `cinema-moderno-tessere`; `cinema-moderno-visto` accorcia l'intro).

```bash
npm install
npm run dev            # http://localhost:3000
npm test               # posti, programma, ora di Roma, vista dal posto
npx next build && npx next start -p 3311
npm run immagini       # riesporta AVIF/WebP da una cartella di immagini lavorate
```

## Dove sta cosa

- `data/` — TUTTI i contenuti: `film.ts` (11 film inventati, sinossi, locandina foto o segno),
  `rassegne.ts`, `sala.ts` (indirizzo, storia, scheda tecnica, tariffe in centesimi, tessera socio,
  scuole), `programma.ts` (schema settimanale, cineforum, giorni speciali).
- `src/lib/` — `tempo.ts` (ora di Roma), `programma.ts` (14 giorni, prossimo spettacolo),
  `posti.ts` (12 file × 15, corridoio, 4 posti carrozzina in fila L, occupati stabili con hash,
  calcolo della vista), `ics.ts`, `qr.ts` (QR finto, non contiene dati), `cassa.ts`
  (biglietti e tessere), test in `__test__/`.
- `src/components/Sala.tsx` — regista: geometria della "camera" (la foto della sala copre lo
  schermo; il riquadro dello schermo nella foto è x 1100–1684, y 344–703 su 2752×1536), intro con
  luci che si spengono, passaggio fra i rulli, rotella/swipe/tastiera, modalità "La sala".
  Quando la camera è sullo schermo il contenuto non ha trasformazioni: testo nitido.
- `src/components/rulli/` — Stasera (conto alla rovescia), Programma (pellicola trascinabile),
  Rassegne, Cineforum (+ tessera socio), Scuole, Biglietti.
- `src/components/prenota/` — spettacolo → posti (pianta da tastiera, max 8) → nome e
  pagamento finto → biglietto con QR finto e `.ics`. `Vista.tsx` = vista dello schermo dal posto.
- `Menu.tsx` — il programma di sala di carta che sale da sotto le poltrone.
- `LaSala.tsx` — luci accese, storia, foto, scheda tecnica, come arrivare.
- `globals.css` — token e tutto lo stile.

Tasti: ↑/↓, PagSu/PagGiù, Spazio cambiano rullo; 1–4 rulli; 5 la sala; M menu; B biglietti; Esc.

## Stile

- Colori: nero `#0B0A09`, velluto `#4A0F14` (solo poltrone e dettagli), bianco schermo `#F2EFE8`,
  grigio proiettore `#6F6A63`; `#A8A29A` per i testi piccoli (contrasto).
- Font SOLO Antonio (titoli) e Azeret Mono (tutto il resto).
- Bottoni rettangolari, niente card, niente pillole, niente gradienti viola-blu.
- Easing propri: `proiettore`, `otturatore`, `camera`; durate 0,4–1,2 s.
- `prefers-reduced-motion`: niente shader, niente camera, passaggi in dissolvenza.
- Disclaimer "Demo realizzata da Apex Media · Attività non reale", badge "Demo · Apex Media" (uscita
  di sicurezza), `noindex` salvo `NEXT_PUBLIC_INDICIZZA=1`.
- Immagini: vedi `CREDITS.md`.

## Pubblicazione

Progetto Vercel `apex-demo-cinema-moderno`, root directory `cinema-moderno`. Deploy automatici
spenti (`vercel.json`): si pubblica con `create_deployment` e lo SHA completo del commit.

---

## Fase 1 — ricerca e piano (dicembre 2026)

### Riferimenti Awwwards

1. **Siena Film Foundation** (SOTD 2025): menu a forma di biglietto, sfocatura legata alla velocità
   di trascinamento della pellicola, istruzioni esplicite ("Hold and drag").
2. **A24 di Ravi Klaassens** (SOTD 2026): il trailer si apre sopra l'indice senza cambiare pagina;
   indice con righe tratteggiate.
3. **Film Secession** (SOTD 2024): bivio netto all'ingresso, voci di menu con un verbo.
4. **Columbia 100** (SOTD 2024): quiz e microinterazioni, PWA, buon responsive.
5. **Cargo The Film** (SOTD): la luce racconta (lo sfondo si scurisce scorrendo), versione leggera
   decisa all'apertura per i telefoni.

Principi presi: il gesto è la metafora (la pellicola si sgrana quando corre); il biglietto è
l'interfaccia; un verbo per voce; la luce come passaggio; il guscio resta fermo e cambia solo lo
schermo; istruzioni esplicite per gesti strani; due livelli di effetti; prenotazione e accessibilità
che non dipendono dallo shader. Nessun sito premiato ha la "vista dal posto": è lo spazio libero.

### Cosa NON ripetere degli altri demo

Gli altri progetti hanno in comune: attività inventata ad Alessandria, Next.js + GSAP + Lenis,
titoloni rivelati lettera per lettera, nastri scorrevoli, scroll orizzontale pinnato, foto che
segue il cursore, prenotazione a schermo intero a passi, fondi carta/crema, font mono per i prezzi.
Qui: niente scroll di pagina (la pagina non scorre: cambia il rullo), niente Lenis, niente
lettere una per una, fondo nero, la prenotazione è un pannello che si apre con l'otturatore sopra
la sala, la pianta dei posti è il centro della scena.
