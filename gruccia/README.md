# GRUCCIA – Maison

Demo per il portfolio Apex Media: boutique di lusso inventata in Corso Roma 112 ad Alessandria, con linea
d'atelier (cappotti, sartoriale uomo e donna, cashmere, camicie, pelletteria) fatta da piccoli laboratori
italiani, shopping privato su appuntamento e sartoria. E-commerce e appuntamenti finti ma completi.
**Attività e collezione non reali.** Nessun dato inviato, nessun pagamento.

## L'idea (rifatta il 30/12/2026)

**Campagna in studio e capi appesi alla stanga.** Fondali di carta a tinta unita, due figure intere ritagliate davanti
al nome GRUCCIA enorme, poi una stanga d'ottone che attraversa la pagina con i 16 capi appesi (e le due borse su un
piano). Ordine: campagna → collezione (tre stanghe su avorio, tortora e rosso + pelletteria) → il Marengo da vicino →
il nome e i laboratori → la scatola → boutique e appuntamento.

Scartati prima: lo "specchio a tre ante" (Alex: lento, foto poco leggibili) e la versione di Natale 2026.
Alex aveva chiesto di copiare Gucci: NON si fa (marchio vero). Niente loghi, monogrammi o segni di maison reali.

Scorrimento NATIVO: niente Lenis, niente cursore finto. Le figure e i capi entrano di lato (solo transform e opacity);
senza JavaScript o con movimento ridotto è tutto già al suo posto. Sul telefono ogni stanga si scorre col dito.

## Pagine

- `/` home (`src/components/home/`: `Home`, `Stanga`, `Gancio`), testi in `data/inverno.ts`, ancore `/#collezione`, `/#laboratori`, `/#boutique`
- `/capi/[slug]` scheda: tre viste (profilo, davanti, spalle), taglie, Trova la tua taglia, borsa, Prenota la prova (max 4), misure per taglia, 3 dettagli da vicino, capo successivo
- `/cassa` 3 passi (consegna, confezione con biglietto, riepilogo); la conferma è l'apertura della scatola (`Scatola.tsx`: coperchio, velina in due falde, biglietto con numero GR-XXXX)
- `/su-appuntamento` shopping privato, prova, modifiche, su misura; riga di giorni, ore come parole, invito con .ics e WhatsApp precompilato (senza numero)
- 404 "Questo capo è già stato venduto"

## Dati

Tutto in `data/`: `collezione.ts` (18 capi, laboratori, misure), `inverno.ts` (home: testi, misure dei ritagli, posizione dei ganci), `maison.ts`, `servizi.ts`. Borsa e prove in
localStorage (`gruccia-demo`, `src/lib/borsa.ts`). Test: `npm test`.
I giorni prenotabili (`src/lib/giorni.ts`) saltano domeniche e feste.

## Stile (non cambiare)

- Font SOLO Bodoni Moda (titoli, nomi; `opsz` 26-34, altrimenti i tratti sottili spariscono) e Schibsted Grotesk
  (testi). Se Bodoni non arriva c'è "Riserva Bodoni" in `globals.css`: il nome resta dentro lo schermo.
- Colori: rosso #9A1A1F con testo avorio, avorio #F4F1EA, nero #0F0F0E, tortora #BFB5A7 come fondale, ottone solo
  per stanga e ganci. Niente etichette maiuscole spaziate; testi da 15-17 px in su.
- Niente angoli arrotondati, icone (tranne la freccia a mano `Freccia.tsx`), badge, stelline. Gradienti solo come velo scuro sulle foto.
- Niente cifre tabellari: in Schibsted rendono larghi punti e virgole.
- Motion: home solo CSS (la classe `fuori` la mette lo script sotto la prima schermata); GSAP solo in scheda, cassa e appuntamento (ingressi, niente scroll-jacking).
  Tutto ha il fallback con `prefers-reduced-motion`.

## Immagini

I WebP in `public/img/` generate con Higgsfield e passate dal preset unico. Prompt e lavorazione in
`CREDITS.md`. Per rifarle: `scripts/taglia_trittici.py` (divide il trittico di ogni capo in tre lastre) e
`scripts/preset.py <raw> public/img src/lib/manifesto.json`.
I ritagli stanno in `public/img/ritagli/`; se ne cambi uno aggiorna `w`, `h` e `gancio` in `data/inverno.ts`.

## Pubblicazione

Progetto Vercel `apex-demo-gruccia` (root directory `gruccia`). Deploy automatici spenti (`vercel.json`):
si pubblica con `create_deployment` sullo SHA completo. Sito `noindex` salvo `NEXT_PUBLIC_INDICIZZA=1`.
