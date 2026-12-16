# Solco · demo Apex Media

Negozio di dischi usati e ristampe inventato ad Alessandria (Via Faà di Bruno 27), 1.200 dischi in negozio,
84 nelle cassette online. E-commerce **senza griglia di prodotti**: al centro una cassetta di legno vista di 3/4,
i dischi si sfogliano come in negozio. Attività non reale, `noindex`, nessun ordine viene inviato.

## Ossatura
- `src/crate.js`: le sei cassette (generi) in CSS 3D. `layoutRecs()` è il cuore: dato `pos` (indice
  frazionario) ogni disco davanti si inclina in avanti e si appoggia al bordo della cassetta (si vede il retro
  della busta), quello che guardi si alza un po'. Input: trascinamento verticale con inerzia (GSAP
  InertiaPlugin), rotella/trackpad con aggancio elastico, frecce; trascinamento o rotella orizzontale cambia
  cassetta con scivolamento e rimbalzo (`setGenre`). Le copertine si disegnano solo per la cassetta attiva e le
  vicine.
- `src/covers.js`: copertine originali disegnate su canvas (9 composizioni astratte + tipografia, solo i 4
  colori del negozio, grana e anello d'usura) e il vinile con etichetta. Mai copertine reali.
- `src/detail.js`: "Tira fuori": la busta vola dalla cassetta al primo piano, il vinile esce e scivola sul
  piatto e gira, la puntina si appoggia quando premi "Ascolta un estratto". Scheda con condizioni Goldmine,
  prezzo, carrello, desideri, "avvisami quando arriva" per i venduti.
- `src/audio.js`: estratto finto: un loop di 4 battute generato con OfflineAudioContext per ogni disco (bpm,
  scala e timbro dal genere, fruscio di vinile), forma d'onda dai picchi veri e animata con l'AnalyserNode.
- `src/sfx.js`: rumori sintetizzati (copertina sfogliata, cassetta, puntina), spegnibili dal tasto Suono.
- `src/cart.js`: carrello e desideri (cassetto a destra), cassa finta in 3 passi: consegna (spedizione 8 €,
  gratis sopra 70 €, o ritiro in negozio), dati, pagamento demo senza campi carta. I dischi ordinati
  risultano venduti su quel dispositivo.
- `src/catalog.js`: "Elenco" (salta la cassetta): tutti i dischi con cerca, generi, ordine, solo disponibili;
  il negozio con orari, scala Goldmine, spedizione, domande.
- `src/store.js`: stato in localStorage (`solco-demo`). `src/data.js`: TUTTI i contenuti (dischi, generi,
  negozio, FAQ).

Link diretto a un disco: `/?disco=SOL-0105`; a una cassetta: `/#jazz`.

Font SOLO Darker Grotesque (500/700/900) e Space Mono (400/700), in `public/assets/fonts/`.
Colori: cartone #C9B79C, nero vinile #111110, bianco busta #EFEBE3, un solo arancio #D9622B (testo nero sopra).
Cursore a forma di puntina solo con mouse. Foto: vedi `CREDITS.md`.

## Comandi
`npm run dev`, `npm run build` (Vite, uscita in `dist/`), `npx vite preview --port 4180`.
Foto nuove: `node scripts-img.mjs <cartella con i png>` (WebP -l 1600, -s 800).

## Vercel
Progetto `solco`, root directory `solco`, framework Vite. Deploy automatici spenti (`vercel.json`): si
pubblica con `create_deployment`.
