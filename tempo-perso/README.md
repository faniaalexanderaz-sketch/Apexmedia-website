# Tempo Perso · orologiai dal 1962 · demo Apex Media

Orologeria di famiglia **inventata** ad Alessandria (Via San Lorenzo 27, famiglia Rossetti): una linea di cinque
orologi meccanici (Nebbia, Tanaro, Bormida, Cittadella, Marengo, 890–2.400 €) e revisione di orologi meccanici.
Demo realizzata da Apex Media, attività non reale, `noindex` (salvo `NEXT_PUBLIC_INDICIZZA=1`).

## Concept: "dentro il movimento"
La home è un palco fisso (`components/home/Movimento.tsx`): lo scroll è la corona. Si parte dall'orologio, si
attraversa il quadrante e la camera entra nel movimento, ruota dopo ruota. Ogni ingranaggio è un capitolo:
ruota di centro = La bottega, bilanciere = Come lo facciamo, ruota dei secondi = La collezione, bariletto =
Revisione, scappamento = Contatti.
- `components/home/scena.ts`: livelli (posizione, diametro, distanza `D`) e fermate della camera (tratti di scroll in
  cui la camera sta ferma, inquadratura per desktop e telefono). La scala di un livello è `F·k/(D − camZ)`: parallasse
  vera tra i piani.
- Profondità di campo: ogni ruota ha una copia sfocata a bassa risoluzione; si dissolvono in base alla distanza dal
  piano a fuoco (solo opacità e transform, niente `filter: blur` animato).
- `lib/treno.ts` (+ test): rapporti di trasmissione credibili (bariletto 1 giro/8 h, centro 1/h, secondi 1/min,
  scappamento 6 s, 18.000 alt/h, 2,5 Hz). Tutte le ruote derivano da un unico tempo simulato che accelera con la
  velocità dello scroll (Lenis), quindi restano in sincronia. Lo scappamento avanza a scatti.
- Riserva di carica sul bordo destro: ore che mancano alla fine della pagina, I–V per saltare ai capitoli.
- Movimento ridotto: niente camera, capitoli in colonna.

## Guscio (`components/guscio/`)
- Menu = quadrante (`Menu.tsx`, `Lancette.tsx`): lancette con l'ora reale del visitatore; passando su una voce la
  lancetta delle ore la indica. Tasto M.
- Scorciatoie fisse in basso: Negozio (N), Revisione (R), Contatti (C), Carrello. Sul telefono diventano la barra
  in basso (`--barra`).
- Iride: cambio pagina con maschera circolare dal punto del click. Cursore a lente da orologiaio (solo puntatore fine).
- Loader solo alla prima visita (`localStorage tempo-perso:visto`), 1,5 s.
- Badge "Demo · Apex Media" in alto a destra, nel menu e nel fondello.

## Negozio
- `/collezione`: vassoio orizzontale (pin GSAP su desktop, scroll-snap sul telefono) + tabella di confronto.
- `/orologi/[slug]`: "Al polso · lente" (ritaglio frontale + cinturino tinto dal vivo, lente 2,6×, cambio con
  wipe dalle anse e indicatori Flip) o "360°" (`Vista360.tsx`, three.js caricato in lazy: cassa tornita, quadrante
  dalla foto, fondello inciso in canvas). Incisione fino a 20 caratteri con anteprima a bulino (`Fondello.tsx`).
- Carrello (`lib/carrello.ts`, localStorage) e cassa finta in 3 passi: spedizione assicurata gratuita o ritiro in
  bottega con calendario e .ics, codice `TP-XXXX`. Mai campi per carte.
- Il bracciale in acciaio costa +240 € tranne sul Marengo, dove è di serie.

## Revisione
`/revisione`: tipo, problema, consegna (bottega con calendario e .ics, oppure kit di spedizione), dati; preventivo
indicativo dal vivo; codice `TP-R-XXXX`. `/revisione/stato`: fasi della riparazione, pratica di esempio `TP-R-0418`.

## Dati
TUTTI i contenuti in `data/`: `bottega.ts` (indirizzo, orari, capitoli), `orologi.ts` (modelli, cinturini, colori),
`revisione.ts` (tipi, problemi, fasi, fasce orarie). Font SOLO Gilda Display (titoli e testi) e Sometype Mono
(specifiche, prezzi, numeri). Palette SOLO ottone #B9A27A, acciaio #8D9096, nero #121314, avorio #F1ECE2
(i colori dei cinturini sono quelli del prodotto).

## Comandi
`npm run dev`, `npm run build`, `npm test` (vitest), `npx eslint src`.

## Vercel
Progetto `apex-demo-tempo-perso` (root directory `tempo-perso`, Next.js). Deploy automatici spenti
(`vercel.json`): si pubblica con `create_deployment` + gitSource sullo SHA completo di `main`.
