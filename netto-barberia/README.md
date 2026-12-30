# Netto Barberia — demo Apex Media

Sito dimostrativo per il portfolio di Apex Media: barberia **inventata** in Corso Roma 88 ad Alessandria,
due barbieri (Luca, forbici, dal 2012; Matteo, sfumature, dal 2018), solo su appuntamento.
È l'opposto di Barberia Trentasei: un catalogo di oggetti, uno per schermata, con tanto vuoto intorno.

## Stack

Next.js 16 (App Router) + Tailwind 4 (solo la base) + GSAP/ScrollTrigger, stile in un solo file. Nessun database: le prenotazioni finte stanno nel
`localStorage` del browser (`netto-prenotazioni`), il file `.ics` è vero.

```bash
npm install
npm run dev          # http://localhost:3000
npx next build && npx next start -p 4102
```

## Dove sta cosa

- `data/`: TUTTI i contenuti. `locale.ts` (indirizzo, telefono finto, regole), `orari.ts` (orari, chiusure, passo 15',
  preavviso 30'), `servizi.ts` (listino), `barbieri.ts` (turni e quanto è piena l'agenda finta), `contenuti.ts` (domande).
- `src/lib/tempo.ts`: ora di Roma; `src/lib/agenda.ts`: agenda finta deterministica, posti liberi, codice `NB-XXXX`,
  file calendario; `src/lib/gsap.ts`: GSAP caricato dopo il primo disegno.
- `src/components/`: una sezione per file, in quest'ordine: `Apertura`, `Listino`, `Prenota`, `Barbieri`, `Posto` (orari,
  indirizzo, domande). `Prenota` è il modulo in pagina (servizio → barbiere o "il primo libero" → giorno e ora → dati →
  conferma). `Stato` tiene ora e prenotazioni ed esporta `TastoPrenota`, che porta al modulo già compilato (senza script
  resta un link). `Oggetto` disegna un ritaglio con la sua ombra; `Movimento` lo fa ruotare scorrendo (`data-gira` =
  gradi totali). `Fissi`: barra Prenota del telefono e badge demo (in fondo alla prima schermata, non fisso).
- `src/app/globals.css`: token e tutto lo stile. `opengraph-image.tsx` usa font e immagine in `src/lib/og/`.

## Stile (rifatto il 30/12/2026)

- Un solo oggetto per schermata. Se ne aggiungi uno, non deve comparire insieme a un altro.
- Colori: fondo `#E9EBEA`, bianco `#FAFAF8` (solo la prenotazione), grafite `#1C1D1F` (testi, tasti, piede). Nessun
  colore d'accento: lo portano gli oggetti.
- Font: solo Hanken Grotesk (titolo 300, testi 400, evidenze 500), cifre tabellari.
- Scartati: la versione crema con serif corsivo, i numerini "01", le foto stock in riquadro, la galleria lavori.
- Oggetti: cinque immagini Higgsfield (stessa luce, fondo unito) ritagliate con rembg, ritaglio e ombra separati in
  `public/oggetti/`. Gli originali non sono nel repo.
- Con `prefers-reduced-motion` gli oggetti stanno fermi. Senza JavaScript si legge tutto, dettagli del listino compresi.

## Regole della demo

- Disclaimer "Attività non reale" nel piede e badge "Demo · Apex Media" (apre il rimando a infoapex.eu).
- `noindex` salvo `NEXT_PUBLIC_INDICIZZA=1`. Schema.org `HairSalon` in `page.tsx`.
- Niente recensioni, stelline o numeri inventati.

## Vercel

Progetto previsto `netto-barberia`, root directory `netto-barberia`. `vercel.json` ha i deploy automatici
spenti (`"git": { "deploymentEnabled": false }`): si pubblica a mano con `create_deployment`.
