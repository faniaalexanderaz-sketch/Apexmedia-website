# Credito Cittadella · Filiale di Alessandria Centro (demo)

Sito dimostrativo di Apex Media: la filiale di una **banca inventata** nel centro di Alessandria.
Nessun nome, logo, colore o testo di banche reali. Banner "Sito dimostrativo" sempre visibile, sito `noindex`
(salvo `INDICIZZA=1`), badge "Demo · Apex Media" in basso a sinistra.

## Cosa c'è

- **Sito** (`src/app/(sito)/`): home con "Cosa devi fare oggi?" (4 strade, passaggio Flip verso il flusso),
  prenotazione in 6 passi con file .ics e checklist PDF (`/prenota`, gestione finta in `/prenota/gestisci`),
  numero per lo sportello con coda simulata e tabellone (`/ticket`, `?simula=1` fuori orario), calcolatore
  del mutuo (`/mutuo`, ammortamento alla francese, TAEG), filiale, servizi, contatti, 404 a tema.
- **Area clienti demo** (`/area-clienti`): si entra SOLO con "Entra con il cliente demo" + conferma simulata
  dall'app. Nessun campo per username, password, PIN, OTP, carte o IBAN. Due profili (Giulia Ferraris privato,
  Trattoria del Borgo srl impresa), movimenti di 3 mesi generati, bonifico solo da rubrica, carte, mutuo,
  impresa (POS, fido, scadenze, CSV), notifiche, impostazioni con "Reset demo". Uscita dopo 5 minuti di
  inattività. Filigrana DEMO fissa, `noindex`, fuori dalla sitemap. Nessuna chiamata di rete verso l'esterno
  (verificato con Playwright): tutto in localStorage (`credito-cittadella-area`).

## Regole

- Font SOLO Source Serif 4 e Public Sans (self-hosted in `src/app/fonts/`; i TTF in `public/fonti/` servono ai PDF).
- Colori: notte #12263F, ottone #B08D57 (testo: #7A5F33 su avorio), avorio #F7F3EA, salvia #6F8F7A (stati
  positivi), mattone #A8432F (solo avvisi), grafite #2A2A2A. Token in `src/app/globals.css`, alto contrasto incluso.
- Icone solo Phosphor, peso light. Niente foto stock: hero e consulenti sono disegnati (SVG).
- Dati SOLO in `data/*.ts` (filiale, orari, consulenti, motivi, mutuo, servizi, coda, area clienti).
- Motion: GSAP (ScrollTrigger, SplitText, Flip) + Lenis; Framer Motion solo nei passaggi interni.
  `prefers-reduced-motion` e "Riduci animazioni" (footer e impostazioni) fermano tutto.
- Non usare `data-rivela` dentro componenti sotto Suspense/useSearchParams (errore di idratazione).

## Comandi

```bash
npm run dev      # sviluppo
npm test         # vitest: rata mutuo, slot appuntamenti, coda, movimenti
npm run build
```

## Vercel

Progetto `credito-cittadella`, root directory `credito-cittadella`. Deploy automatici spenti
(`vercel.json`): si pubblica con `create_deployment`.
