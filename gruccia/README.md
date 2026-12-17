# GRUCCIA – Maison

Demo per il portfolio Apex Media: boutique di lusso inventata in Corso Roma 112 ad Alessandria, con linea
d'atelier (cappotti, sartoriale uomo e donna, cashmere, camicie, pelletteria) fatta da piccoli laboratori
italiani, shopping privato su appuntamento e sartoria. E-commerce e appuntamenti finti ma completi.
**Attività e collezione non reali.** Nessun dato inviato, nessun pagamento.

## L'idea (rifatta il 17/12/2026)

Alex ha scartato lo "specchio a tre ante" (lento, foto poco leggibili). Ora è una **maison di lusso a Natale**:
campagna a tutto schermo (cappotto rosso sotto i portici con le luci), idee regalo su fondo rosso, collezione
in griglia con filtri, lookbook dei cappotti (`Lookbook.tsx`: foto in formati diversi 2:3, 1:1, 3:2 sfalsate sopra la scritta GRUCCIA rossa ferma sullo sfondo, parallasse solo CSS con `animation-timeline: view()`; voci in `LOOKBOOK` di `natale.ts`), vetrina di sera, confezione regalo, shopping privato e piede rosso col marchio grande.
Alex aveva chiesto di copiare Gucci: NON si fa (marchio vero). Stessa categoria di sito, tutto originale:
niente loghi, monogrammi, righe verde-rosso-verde o altri segni di maison reali.

Scorrimento NATIVO: niente Lenis, niente Observer, niente cursore personalizzato. Le foto entrano con una
dissolvenza CSS (`data-entra` + IntersectionObserver in `Home.tsx`).

## Pagine

- `/` home (`src/components/home/`), testi in `data/natale.ts`, ancore `/#regali`, `/#collezione`, `/#boutique`
- `/capi/[slug]` scheda: trittico profilo/davanti/spalle, taglie, Trova la tua taglia, borsa, Prenota la prova (max 4), misure per taglia, 3 dettagli da vicino, capo successivo
- `/cassa` 3 passi (consegna, confezione con biglietto, riepilogo); la conferma è l'apertura della scatola (`Scatola.tsx`: coperchio, velina in due falde, biglietto con numero GR-XXXX)
- `/su-appuntamento` shopping privato, prova, modifiche, su misura; riga di giorni, ore come parole, invito con .ics e WhatsApp precompilato (senza numero)
- 404 "Questo capo è già stato venduto"

## Dati

Tutto in `data/`: `collezione.ts` (18 capi, laboratori, misure), `natale.ts` (home), `maison.ts`, `servizi.ts`. Borsa e prove in
localStorage (`gruccia-demo`, `src/lib/borsa.ts`). Test: `npm test`.

## Stile (non cambiare)

- Font SOLO Bellefair (titoli, nomi dei capi) e Schibsted Grotesk (testi, UI).
- Colori: rosso #9A1A1F (scuro #741216) per fondi, bottoni e filtro attivo, sempre con testo avorio sopra;
  avorio #F4F1EA, nero #0F0F0E, tortora #A39B90, ottone #8A7550 solo cornici del trittico nella scheda.
- Niente angoli arrotondati, ombre, icone (tranne la freccia a mano `Freccia.tsx`), badge, stelline. Gradienti solo come velo scuro sulle foto.
- Niente cifre tabellari: in Schibsted rendono larghi punti e virgole.
- Motion: home solo CSS; GSAP solo in scheda, cassa e appuntamento (ingressi, niente scroll-jacking).
  Tutto ha il fallback con `prefers-reduced-motion`.

## Immagini

80 WebP in `public/img/` generate con Higgsfield e passate dal preset unico. Prompt e lavorazione in
`CREDITS.md`. Per rifarle: `scripts/taglia_trittici.py` (divide il trittico di ogni capo in tre lastre) e
`scripts/preset.py <raw> public/img src/lib/manifesto.json`. Le 12 foto di Natale (con `natale-trio` 21:9 e `natale-bormida` per il lookbook) (`foto/natale-*`) passano
da `scripts/natale.py <cartella_png> public/img src/lib/manifesto.json` (senza grana, colori pieni; rifà anche `og.jpg`).

## Pubblicazione

Progetto Vercel `apex-demo-gruccia` (root directory `gruccia`). Deploy automatici spenti (`vercel.json`):
si pubblica con `create_deployment` sullo SHA completo. Sito `noindex` salvo `NEXT_PUBLIC_INDICIZZA=1`.
