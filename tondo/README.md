# Tondo · Pizza Contemporanea (demo Apex Media)

Demo per il portfolio di Apex Media: una pizzeria d'asporto **inventata** ad Alessandria.
Il sito è prima di tutto una macchina per ordinare: componi la pizza, la ordini, segui
l'ordine e raccogli i timbri. Attività non reale: il footer e il badge "Demo · Apex Media" lo dicono.

| Pagina | Rotta | A cosa serve |
| --- | --- | --- |
| Home | `/` | La prima schermata è già l'ordine: pizza ritagliata, prezzo, "Aggiungi al cartone", frecce per cambiare pizza. Poi menu con filtri e allergeni, componi, zone di consegna, tessera, impasto, info e FAQ |
| Componi | `/componi` | Configuratore: impasto → base → fino a 6 ingredienti → a crudo → nome sul cartone. `?pizza=<id>` parte da una pizza del menu, `?riga=<id>` modifica una pizza nel carrello |
| Cassa | `/cassa` | 4 passi: asporto/consegna con verifica zona, orario a fasce da 15' (forno pieno = fascia spenta), dati con validazione, pagamento finto |
| Ordine | `/ordine/[id]` | Tracking con il cartone che avanza (circa 60 s fino a "Consegnato", più "Avanza (demo)") |
| I miei ordini | `/ordini` | Storico e "Riordina" con un tocco |
| Fedeltà | `/fedelta` | 10 timbri, al decimo un codice pizza gratis che vale davvero in cassa; "Aggiungi alla Home" (PWA) |

## Dove sta cosa

- **Dati** (prezzi, ingredienti con provenienza, menu, zone, orari, FAQ): SOLO in `src/data/`.
  Prezzi in centesimi interi.
- **Logica** in `src/lib/`: `pizza.ts` (prezzo riga per riga, limite 6 ingredienti, avvisi),
  `carrello.ts` (totali, consegna, pizza gratis), `zone.ts`, `tempo.ts` (ora di Roma, aperto/chiuso,
  fasce del forno da 12 pizze ogni 15'), `timbri.ts`, `pizzaiolo.ts` ("Fai decidere al pizzaiolo"),
  `ordini.ts` (fasi del tracking), `store.ts` (Zustand + localStorage, chiave `tondo-demo`).
- **Test**: `src/lib/__test__/logica.test.ts` (`npm test`): prezzi al centesimo, limite, sconti,
  consegna, zone, fasce, timbri, codici, tracking, 400 proposte del pizzaiolo.
- **Pizza disegnata**: `src/components/pizza/` (SVG, solo nel configuratore). Le foto ritagliate della home stanno in
  `public/img/ritagli/` e si dichiarano in `src/data/foto.ts` (prompt in `CREDITS.md`).
- Occupazione del forno finta ma stabile (hash di data e fascia): le 20:30 sono sempre piene,
  nel weekend anche 20:15 e 21:00.

## Regole

- Aspetto "corriere della pizza" (dicembre 2026). Font: SOLO Barlow Condensed 800 corsivo (titoli) e Onest, via `next/font`.
- Colori: giallo #FFCB1F, nero #141414, cartone #C9A26E, carta #FFFDF6; rosso piccolo #B02A16. Il colore del cibo arriva
  solo dalle foto. Sulla barra nera del ritiro, in basso a sinistra, resta libero il posto del badge Demo.
- Vietati: gradienti viola-blu, glassmorphism, emoji come icone, recensioni o stelline,
  frasi fatte. Allergeni sempre chiari ("La cucina non è certificata per celiaci").
- Classi CSS proprie dentro `@layer components` in `globals.css`, altrimenti battono le utility Tailwind.
- Animazioni solo transform/opacity, `prefers-reduced-motion` rispettato. GSAP caricato in differita.
- Sito `noindex` salvo `INDICIZZA=1`. `NEXT_PUBLIC_SITE_URL` per l'URL canonico.

## Comandi

```bash
npm install
npm run dev      # http://localhost:3000
npm test
npm run build
```

Vercel: progetto `tondo`, root directory `tondo`, deploy automatici spenti (`vercel.json`).
