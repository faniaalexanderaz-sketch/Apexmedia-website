# GRUCCIA – Maison

Demo per il portfolio Apex Media: boutique di lusso inventata in Corso Roma 112 ad Alessandria, con linea
d'atelier (cappotti, sartoriale uomo e donna, cashmere, camicie, pelletteria) fatta da piccoli laboratori
italiani, shopping privato su appuntamento e sartoria. E-commerce e appuntamenti finti ma completi.
**Attività e collezione non reali.** Nessun dato inviato, nessun pagamento.

## L'idea

Tutto il sito vive dentro uno **specchio da camerino a tre ante**: al centro il capo DAVANTI, a sinistra il
PROFILO, a destra le SPALLE. Lo scroll cambia capo nelle tre ante con una tendina verticale sfalsata
(centro → sinistra → destra, 0,1 s). Passando sopra un'anta questa si allarga (Flip) e compare la lente del
tessuto; al clic le ante laterali si chiudono come uno specchio vero e si apre la scheda, dove si riaprono.
Dopo i 18 capi lo specchio diventa "L'atelier", "Su appuntamento" (calendario al centro) e "Maison" (tre date,
una per anta). Sul telefono un'anta sola: scorri in verticale per il capo, in orizzontale per la vista.

## Pagine

- `/` lo specchio (`src/components/specchio/`), passi in `src/lib/passi.ts`, link diretti `/#atelier`, `/#appuntamento`, `/#maison`, `/#<slug>`
- `/capi/[slug]` scheda come pagina di rivista: trittico, taglie, Trova la tua taglia, borsa, Prenota la prova (max 4), misure per taglia, 3 dettagli da vicino, capo successivo
- `/cassa` 3 passi (consegna, confezione con biglietto, riepilogo); la conferma è l'apertura della scatola (`Scatola.tsx`: coperchio, velina in due falde, biglietto con numero GR-XXXX)
- `/su-appuntamento` shopping privato, prova, modifiche, su misura; riga di giorni, ore come parole, invito con .ics e WhatsApp precompilato (senza numero)
- 404 "Questo capo è già stato venduto"

## Dati

Tutto in `data/`: `collezione.ts` (18 capi, laboratori, misure), `maison.ts`, `servizi.ts`. Borsa e prove in
localStorage (`gruccia-demo`, `src/lib/borsa.ts`). Test: `npm test`.

## Stile (non cambiare)

- Font SOLO Bellefair (titoli, nomi dei capi) e Schibsted Grotesk (testi, UI).
- Colori SOLO avorio #F4F1EA, nero #0F0F0E, tortora #A39B90, ottone brunito #8A7550 (solo cornici dello specchio).
  Unica eccezione: la firma Apex Media (badge in basso a sinistra).
- Niente angoli arrondati, ombre, icone (tranne la freccia a mano `Freccia.tsx`), gradienti, badge, stelline.
- Niente cifre tabellari: in Schibsted rendono larghi punti e virgole.
- Motion: GSAP (CustomEase "sipario", Flip, Observer, SplitText, ScrollTrigger) + Lenis sulle pagine che scorrono.
  Tutto ha il fallback con `prefers-reduced-motion`.

## Immagini

80 WebP in `public/img/` generate con Higgsfield e passate dal preset unico. Prompt e lavorazione in
`CREDITS.md`. Per rifarle: `scripts/taglia_trittici.py` (divide il trittico di ogni capo in tre lastre) e
`scripts/preset.py <raw> public/img src/lib/manifesto.json`.

## Pubblicazione

Progetto Vercel `apex-demo-gruccia` (root directory `gruccia`). Deploy automatici spenti (`vercel.json`):
si pubblica con `create_deployment` sullo SHA completo. Sito `noindex` salvo `NEXT_PUBLIC_INDICIZZA=1`.
