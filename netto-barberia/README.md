# Netto Barberia — demo Apex Media

Sito dimostrativo per il portfolio di Apex Media: barberia **inventata** in Corso Roma 88 ad Alessandria,
due barbieri (Luca, forbici, dal 2012; Matteo, sfumature, dal 2018), solo su appuntamento.
È il "Sito B" delle barberie: calmo, preciso, da studio di architettura. L'opposto di Barberia Trentasei.

## Stack

Next.js 16 (App Router) + Tailwind 4 + GSAP/ScrollTrigger + Lenis. Nessun database:
le prenotazioni finte stanno nel `localStorage` del browser (`netto-prenotazioni`), il file `.ics` è vero.

```bash
npm install
npm run dev          # http://localhost:3000
npx next build && npx next start -p 3102
```

## Dove sta cosa

- `data/` — TUTTI i contenuti: `locale.ts` (indirizzo, telefono finto, regole, prodotti),
  `orari.ts` (orari, chiusure, passo 15', preavviso 30'), `servizi.ts` (listino), `barbieri.ts`
  (turni e quanto è piena l'agenda finta per giorno), `contenuti.ts` (come funziona, lavori, FAQ).
- `src/lib/tempo.ts` — ora di Roma; `src/lib/agenda.ts` — agenda finta deterministica, posti liberi,
  codice `NB-XXXX`, file calendario; `src/lib/gsap.ts` — GSAP e Lenis caricati dopo il primo disegno.
- `src/components/` — una sezione per file. `Prenota.tsx` è il modulo in pagina (servizio → barbiere o
  "il primo libero" → giorno e ora → nome e telefono → conferma con codice e .ics).
  `Movimento.tsx` gestisce tutte le animazioni allo scroll tramite attributi:
  `data-righe` (titoli che salgono riga per riga), `data-apri` (foto che si aprono con clip-path),
  `data-sale` (blocchi che affiorano), `data-parallasse` (foto dell'hero), `data-mappa` (vie disegnate).
  L'ingresso dell'hero è solo CSS (parte anche senza JavaScript).
- `src/app/globals.css` — token e tutto lo stile. `opengraph-image.tsx` usa i TTF in `src/lib/og/`.

## Stile

- Colori: carta `#F4F1EC`, pietra `#D9D3C9`, carbone `#1B1B1A`, oliva `#5B6B4F` (pochissimo: pallino,
  numeri dei passaggi, puntino del logo). Una sola sezione scura: la prenotazione.
- Font: Instrument Serif (titoli, anche corsivo), Geist (testi), Geist Mono (numeri ed etichette).
- Griglia a 12 colonne, linee da 1 px, niente card, niente ombre, niente gradienti.
- Foto: Unsplash, desaturate e scaldate (`public/img/*.webp`). Da sostituire con quelle vere del cliente.
- `prefers-reduced-motion`: niente animazioni, niente Lenis.

## Regole della demo

- Disclaimer "Attività non reale" nel piede e badge "Demo · Apex Media" (apre il rimando a infoapex.eu).
- `noindex` salvo `NEXT_PUBLIC_INDICIZZA=1`. Schema.org `HairSalon` in `page.tsx`.
- Niente recensioni, stelline o numeri inventati.

## Vercel

Progetto previsto `netto-barberia`, root directory `netto-barberia`. `vercel.json` ha i deploy automatici
spenti (`"git": { "deploymentEnabled": false }`): si pubblica a mano con `create_deployment`.
