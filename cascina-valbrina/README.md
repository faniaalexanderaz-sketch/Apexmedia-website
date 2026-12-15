# Cascina Valbrina (demo Apex Media)

Demo per il portfolio di Apex Media: cantina **inventata** a Vignale Monferrato (AL), famiglia Cerrato
dal 1931, 14 ettari in 8 parcelle. Un solo sito per racconto del territorio, e-commerce dei vini e
prenotazione delle visite. Cantina non reale: footer, badge "Demo · Apex Media" e ogni conferma lo dicono.

| Pagina | Rotta | A cosa serve |
| --- | --- | --- |
| Home | `/` | Hero all'alba, Origini (3 annate, scorrimento orizzontale), **mappa incisa delle parcelle**, Stagioni, Vini, Visita, Wine club, Info e FAQ |
| Shop | `/shop` | 6 vini + "Componi la tua cassa da 6" (−10% a cassa piena) |
| Scheda vino | `/vini/[slug]` | Dati tecnici, note di degustazione, abbinamenti, schema.org Product |
| Cassa | `/cassa` | 3 passi finti, conferma maggiore età obbligatoria, "Demo: nessun pagamento" |
| Visita | `/visita` | 3 esperienze, calendario con capienza vera (12 per turno), biglietto-cartolina, file .ics vero; `#eventi` richiesta eventi privati |
| Wine club | `/wine-club` | Abbonamento finto 3 o 6 bottiglie a trimestre |
| Minori | `/arrivederci` | Pagina di cortesia se al gate si risponde "No" |

## Dove sta cosa

- **Dati**: SOLO in `data/` (`cantina.ts`, `vini.ts`, `parcelle.ts`, `esperienze.ts`, `spedizioni.ts`,
  `racconto.ts`, `club.ts`). Importi in centesimi interi.
- **Logica** in `src/lib/`: `carrello.ts` (cassa da 6, spedizione 12 € gratis da 90 €, date di consegna),
  `disponibilita.ts` (giorni chiusi, stagionalità, posti per turno), `ics.ts`, `date.ts` (ora di Roma),
  `store.ts` (Zustand + localStorage `cascina-valbrina-demo`), `terreno.ts` (colline, curve di livello,
  parcelle generate nel codice), `puntini.ts` (transizione a puntini su canvas).
- **Test**: `npm test` (vitest): carrello, sconti cassa, spedizione, capienza, file .ics.
- **Mappa**: il terreno inciso è servito statico da `/mappa/terreno.svg` e caricato quando la mappa si
  avvicina; `src/components/mappa/`.
- **Foto**: Pexels (licenza libera), ritoccate con `scripts/foto.mjs` (toni caldi, colori pieni, grana
  leggerissima). Ogni vino ha la sua foto "nel bicchiere" (`foto` in `data/vini.ts`): sezione Vini, shop e
  scheda. Mai bottiglie con etichette di marchi veri. Unsplash blocca i download automatici.
- **Colori delle sezioni**: Vini su rosso Barbera, Visita su verde vigna, Wine club su rosso: il sito
  deve sembrare acceso, non beige.

## Regole

- Font SOLO Erode (titoli, corsivo per le annate) e Switzer (testo e UI), cifre tabellari `.num`.
- Colori: rosso Barbera #5E1A24, tufo #C9A57A, verde vigna #4B5A2E, carta #F2EBDD, inchiostro #1C1714,
  oro #D9B65B solo per dettagli. Icone solo Phosphor Light.
- Vietati: gradienti viola-blu, glassmorphism, emoji, recensioni o medaglie inventate, calici stock,
  frasi fatte ("un viaggio nei sapori"), inviti a bere troppo.
- Gate età in localStorage (`cv-eta`), "Riduci animazioni" nel footer (`cv-movimento`).
- Animazioni solo transform/opacity (GSAP + Lenis, caricati in differita).
- Classi CSS proprie dentro `@layer components` in `globals.css`.
- Sito `noindex` salvo `INDICIZZA=1`. `vercel.json` con deploy automatici spenti.
