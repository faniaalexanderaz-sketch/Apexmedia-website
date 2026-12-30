# Cascina Valbrina (demo Apex Media)

Demo per il portfolio di Apex Media: cantina **inventata** a Vignale Monferrato (AL), famiglia Cerrato
dal 1931, 14 ettari in 8 parcelle. Un solo sito per racconto del territorio, e-commerce dei vini e
prenotazione delle visite. Cantina non reale: footer, badge "Demo · Apex Media" e ogni conferma lo dicono.

Rifatta il 30/12/2026 come **"etichette"**: ogni vino ha la sua tinta piatta e la sua bottiglia ritagliata.

| Pagina | Rotta | A cosa serve |
| --- | --- | --- |
| Home | `/` | Apertura con le sei bottiglie in fila e "Compra il vino"; sei manifesti (uno per vino, nell'ordine in cui si assaggiano) con prezzo e "Aggiungi al carrello"; cassa da 6; degustazioni; **mappa incisa delle parcelle** con tre date; come arrivare e domande |
| Shop | `/shop` | 6 vini + "Componi la tua cassa da 6" (−10% a cassa piena) |
| Scheda vino | `/vini/[slug]` | Riquadro nella tinta del vino con bottiglia e annata, dati tecnici, note, abbinamenti, schema.org Product |
| Cassa | `/cassa` | 3 passi finti, conferma maggiore età obbligatoria, "Demo: nessun pagamento" |
| Visita | `/visita` | 3 esperienze, calendario con capienza vera (12 per turno), biglietto, file .ics vero; `#eventi` richiesta eventi privati |
| Wine club | `/wine-club` | Abbonamento finto 3 o 6 bottiglie a trimestre |
| Minori | `/arrivederci` | Pagina di cortesia se al gate si risponde "No" |

## Dove sta cosa

- **Dati**: SOLO in `data/` (`cantina.ts`, `vini.ts`, `parcelle.ts`, `esperienze.ts`, `spedizioni.ts`,
  `racconto.ts`, `club.ts`). Importi in centesimi interi. In `vini.ts` ogni vino ha anche `tinta`,
  `suTinta` (colore del testo sopra), `ritaglio` e l'ordine della home (`VINI_IN_ORDINE`).
- **Logica** in `src/lib/`: `carrello.ts` (cassa da 6, spedizione 12 € gratis da 90 €, date di consegna),
  `disponibilita.ts` (giorni chiusi, stagionalità, posti per turno), `ics.ts`, `date.ts` (ora di Roma),
  `store.ts` (Zustand + localStorage `cascina-valbrina-demo`), `terreno.ts` (colline, curve di livello,
  parcelle generate nel codice), `puntini.ts`.
- **Test**: `npm test` (vitest): carrello, sconti cassa, spedizione, capienza, file .ics.
- **Home** in `src/components/home/`: `Apertura`, `Manifesti`, `CassaDaSei`, `Degustazioni`, `Vigne`, `Info`.
- **Bottiglie** (`src/components/Bottiglia.tsx`): il ritaglio è un webp trasparente con l'ombra dentro e
  l'etichetta vuota; nome e annata sono testo vero messo sopra con le misure di `RITAGLI` in `data/vini.ts`.
  Se cambi un ritaglio rilancia `python3 scripts/misura-ritagli.py` e copia i numeri. L'altezza la decide
  chi la usa (`className="h-40"` o un contenitore alto).
- **Mappa**: il terreno inciso è servito statico da `/mappa/terreno.svg`; `src/components/mappa/`. Non è più
  bloccata allo scroll: le parcelle si vedono subito, il tratto si disegna una volta sola.
- **Immagini**: origine e prompt in `CREDITS.md`. Ritagli in `public/foto/ritagli/`, foto Pexels preparate
  con `scripts/foto.mjs`. Mai bottiglie con etichette di marchi veri, mai scritte generate.
- **Bollino "Demo · Apex Media"**: linguetta verticale sul bordo sinistro a metà schermo (`BadgeApex.tsx`,
  `.bollino` in `globals.css`). In basso copriva i tasti: non rimetterlo lì.

## Regole

- Font SOLO Marcellus (titoli, sempre maiuscoli e spaziati, da `next/font/google`) e Switzer (testo, tasti,
  annate e prezzi con cifre tabellari `.num`). Niente corsivi nei titoli, niente etichettina sopra i titoli.
- Colori: una tinta per vino (Metodo classico #E7E0CC, Cortese #D9C56A, Grignolino #C8503F, Dolcetto
  #3B2A3A, Barbera #6B1422, Barbera Superiore #3A0D15), carta #F4F0E6, inchiostro #161311, verde vigna
  #3F5228 solo per degustazioni e mappa. Tinte piatte, nessuna sfumatura. Icone solo Phosphor Light.
- Un solo tasto pieno per schermata. Nei manifesti il tasto ha il colore del testo e la scritta carta o
  inchiostro (mai la tinta: sul giallo non si leggeva).
- I ritagli non passano sopra tasti e testi: bottiglie sul bordo alto dei manifesti, grappolo accanto al
  nome, foglia sull'angolo della cassa.
- Vietati: gradienti viola-blu, glassmorphism, emoji, recensioni o medaglie inventate, calici stock,
  frasi fatte ("un viaggio nei sapori"), inviti a bere troppo.
- Gate età in localStorage (`cv-eta`), "Riduci animazioni" nel footer (`cv-movimento`).
- Animazioni solo transform/opacity con GSAP (`useScena`, costruito su `useGSAP`); il contenuto si vede anche
  se lo script non parte. Lenis resta per lo scorrimento.
- Classi CSS proprie dentro `@layer components` in `globals.css` (fuori dai livelli solo la regola della
  scelta selezionata, che deve vincere sulle classi di colore).
- Sito `noindex` salvo `INDICIZZA=1`. `vercel.json` con deploy automatici spenti.
- Tolti e da non rimettere: foto "nel bicchiere", Erode e i corsivi, hero con foto all'alba, racconto a
  scorrimento orizzontale, sezione Stagioni in home, mappa bloccata allo scroll, pillole tonde.
