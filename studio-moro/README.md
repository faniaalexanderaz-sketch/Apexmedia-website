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

- `data/` – tutti i contenuti: `studio.ts` (indirizzo, orari, chiusure), `equipe.ts` (persone, turni;
  nessuna foto attribuita ai nomi), `motivi.ts` (motivi di prenotazione e durate), `trattamenti.ts`
  (prezzi indicativi, opzioni, rate), `faq.ts`, `dente.ts` (i 4 testi del dente in sezione).
- `src/lib/agenda.ts` – slot liberi (funzioni pure, testate): turni di ciascuno, appuntamenti finti
  stabili (hash), prenotazioni fatte dal sito, preavviso, "il primo disponibile", prossimo posto libero.
- `src/lib/rate.ts` – rata a quota costante: TAN 0% fino a 12 mesi, poi TAN di esempio (6,9%).
- `src/components/Stato.tsx` – stato in `localStorage` (`studio-moro-demo`): prenotazioni e
  "Riduci animazioni". Uno slot prenotato diventa occupato ovunque e i posti liberi si aggiornano.
- `src/components/Prossimo.tsx` – `PostiLiberi` (i primi tre posti veri per una prima visita, da
  toccare: aprono la prenotazione già ai dati), `BarraMobile` (compare solo quando il bottone
  dell'apertura è uscito dallo schermo), `BottonePrenota`.
- `src/components/Sezioni.tsx` – Paura, Persone (elenco con i turni della settimana), Percorso, Studio,
  Domande. `Preventivo.tsx` è il calcolatore di prezzi e rate, `Trattamenti.tsx` l'elenco apribile (Flip).
- `src/components/dente/` – `Tavole.tsx` è la tavola SVG del dente in sezione (versione principale);
  `Dente3D.tsx` (React Three Fiber, LatheGeometry) si scarica solo se tocchi "Guarda il dente in 3D".
- `src/components/prenota/Cassetto.tsx` – prenotazione in 5 passi, file `.ics` vero (`src/lib/ics.ts`).
- `src/components/Movimento.tsx` – solo GSAP ScrollTrigger: i ritagli con `data-deriva` si muovono di
  pochi gradi con lo scroll (transform). L'entrata dell'apertura è CSS. Niente Lenis, niente SplitText.
- `public/ritagli/` – i 5 ritagli con fondo trasparente (origine e prompt in `CREDITS.md`).

## Ordine della pagina

Apertura con i posti liberi → prezzi e rate → paura del dentista → trattamenti → chi c'è e in che
giorni → dente in sezione → percorso in 4 tappe → studio, orari e contatti → domande → piede.

## Regole

- Direzione "luce di studio" (rifatto il 30/12/2026): bianco e cielo, niente card in fila, niente
  etichette sopra i titoli, ritagli grandi che escono dai blocchi con ombra morbida.
- Font SOLO Hedvig Letters Serif (titoli) e Hedvig Letters Sans (testi), ospitati in
  `src/app/fonts/` (da `@fontsource`, licenza OFL). Hanno solo il peso 400: la gerarchia si fa con la
  misura, mai con `font-weight` (in CSS c'è `font-synthesis: none`).
- Colori: bianco #FFFFFF, cielo #D6E9F8, cielo pieno #A9CFEE, cielo tenue #EEF6FC, inchiostro
  #12233A (testo e bottoni), secondario #44556B, burro #FFDF7A SOLO per i posti liberi. Token in
  `src/app/globals.css` (`@theme`).
- Una sola azione principale per schermata: "Prenota la prima visita · 60 €" (bottone inchiostro).
- Icone solo Phosphor Light (`src/components/Icone.tsx`).
- Comunicazione sanitaria sobria: prezzi "da", sempre "il preventivo definitivo dopo la visita".
  Vietati: foto prima/dopo, promesse di risultato, recensioni, sconti, denti clipart.
- Le persone nelle foto sono generate e dimostrative: sempre con "Foto dimostrativa", mai accanto a
  nome e cognome dei professionisti. La sezione "Chi c'è" è un elenco senza volti.
- Animazioni: solo transform e opacity; tutto resta visibile senza script e con "Riduci animazioni".
- Sito `noindex` salvo `NEXT_PUBLIC_INDICIZZA=1`. Disclaimer e badge "Demo · Apex Media" obbligatori.

## Deploy

Progetto Vercel `studio-moro`, root directory `studio-moro`. Deploy automatici spenti
(`vercel.json`): si pubblica a mano con `create_deployment`.
