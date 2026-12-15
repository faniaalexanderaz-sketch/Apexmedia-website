# Studio Dentistico Moro & Associati (demo)

Demo per il portfolio di Apex Media: studio dentistico **inventato** ad Alessandria (Corso Roma 41),
4 dentisti e 2 igieniste. Obiettivo: fiducia costruita con la chiarezza e prenotazione facilissima.
Nomi, numeri, prezzi e iscrizione all'albo sono finti; nessuna prenotazione viene inviata.

## Comandi

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # agenda (slot) e rate del preventivo
npm run build
```

## Dove sta cosa

- `data/` – tutti i contenuti: `studio.ts` (indirizzo, orari, chiusure), `equipe.ts` (persone, turni),
  `motivi.ts` (motivi di prenotazione e durate), `trattamenti.ts` (prezzi indicativi, opzioni, rate),
  `faq.ts`, `dente.ts` (i 4 testi del dente in sezione).
- `src/lib/agenda.ts` – slot liberi (funzioni pure, testate): turni di ciascuno, appuntamenti finti
  stabili (hash), prenotazioni fatte dal sito, preavviso, "il primo disponibile", prossimo posto libero.
- `src/lib/rate.ts` – rata a quota costante: TAN 0% fino a 12 mesi, poi TAN di esempio (6,9%).
- `src/components/Stato.tsx` – stato in `localStorage` (`studio-moro-demo`): prenotazioni e
  "Riduci animazioni". Uno slot prenotato diventa occupato ovunque e il "prossimo posto libero" si aggiorna.
- `src/components/dente/` – l'elemento firma. `Dente3D.tsx` costruisce il dente con LatheGeometry
  (smalto, dentina, polpa, radice, poi impianto con filetto ad elica) in React Three Fiber; si scarica
  solo quando la sezione è vicina (~230 KB gzip). `Tavole.tsx` è il fallback SVG (movimento ridotto,
  telefoni deboli, niente WebGL).
- `src/components/prenota/Cassetto.tsx` – prenotazione in 5 passi, file `.ics` vero (`src/lib/ics.ts`).
- `src/components/Movimento.tsx` – Lenis + GSAP (SplitText, ScrollTrigger); `Trattamenti.tsx` usa Flip.

## Regole

- Font SOLO Red Hat Display (titoli) e Red Hat Text (testi), cifre tabellari con `.num`.
- Colori: bosco #0F2E25, porcellana #F4F1EC, salvia #C9D8CC, corallo #E98A6B solo per le azioni
  (testo grafite sopra), grafite #1F2421. Token in `src/app/globals.css` (`@theme`).
- Icone solo Phosphor Light (`src/components/Icone.tsx`).
- Comunicazione sanitaria sobria: prezzi "da", sempre "il preventivo definitivo dopo la visita".
  Vietati: foto prima/dopo, promesse di risultato, recensioni, sconti, denti clipart.
- Foto: Unsplash (licenza Unsplash), non ritraggono i professionisti descritti.
- Sito `noindex` salvo `NEXT_PUBLIC_INDICIZZA=1`. Disclaimer e badge "Demo · Apex Media" obbligatori.

## Deploy

Progetto Vercel `studio-moro`, root directory `studio-moro`. Deploy automatici spenti
(`vercel.json`): si pubblica a mano con `create_deployment`.
