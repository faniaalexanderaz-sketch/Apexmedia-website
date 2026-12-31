# Forno Alba · demo Apex Media

Panificio a legna inventato in Via Trotti 34 ad Alessandria. Attività non reale, `noindex`.

**Idea: il colore della pagina è il cielo di quell'ora.** Si parte alle 7 e si arriva alle 7 del giorno dopo: alba,
farina, mezzogiorno, merenda, sera, notte. Fondi in tinta piatta, mai sfumati.

## Sezioni, in ordine
1. **7:00** apertura: pagnotta ritagliata enorme, titolo, un tasto "Preordina il pane", prezzo. Poi la riga "Sono le … In forno: …" con l'ora vera di Alessandria.
2. **8:00** il pane: fette, grissini e filone ritagliati, ognuno con prezzo e "Metti da parte". Poi la crosta da vicino.
3. **11:00** focaccia sul righello: scegliendo mezzo metro si taglia. Sul telefono il righello sta in piedi.
4. **16:00** merenda e dolci del sabato (quelli fuori stagione restano solo come testo).
5. **20:00** chiusura degli ordini, col tempo che manca davvero.
6. **3:00** la stessa inquadratura del laboratorio alle 3, 4:30 e 7 (dissolvenza con lo scroll).
7. **7:00** dove, orari, domande.

L'orologio nella testata segue lo scroll e apre il menu a fasce colorate. `?ora=11:00` apre la pagina a quell'ora.

## Preordine
Giorno (da domani, o dopodomani dopo le 20; lunedì chiuso), fascia ogni 30', quantità, "tagliato a fette", nome.
Panettone e colomba solo di sabato in stagione (Natale 15/11–6/1; Pasqua, 4 settimane prima, calcolata). Conferma con
codice ALBA-XXXX e file .ics. Niente viene inviato: `localStorage` (`forno-alba:bozza`, `forno-alba:ordini`).

## File
- `src/data.js`: TUTTI i contenuti (orari, prezzi in centesimi, testi, FAQ).
- `src/scene.js`: HTML delle sezioni e del menu. Lo inserisce `vite.config.js` nel build: la pagina si legge senza script. `aggiornaVivi` riempie ciò che dipende dall'ora vera.
- `src/main.js`: orologio, scroll e ora, menu, taglio della focaccia, tasto fisso, foto di notte.
- `src/tempo.js`: ora di Roma, Pasqua, stagioni, giorni e fasce. `src/farina.js`: farina che si posa sul titolo.
- `src/preordine.js`, `src/cesto.js`: modulo e cestino (matter.js). `src/misure.json`: misure della pagnotta.

Font SOLO Vollkorn 900 e Commissioner 400/600. Colori in cima a `src/style.css`; brace #F0592F solo per le azioni.

## Comandi
`npm install`, `npm run dev`, `npm run build`, `npx vite preview --port 4180`.

## Vercel
Progetto `forno-alba`, root directory `forno-alba`, framework Vite, online su forno-alba-panificio.vercel.app. Deploy
automatici spenti: si pubblica con `create_deployment` e lo SHA dell'ultimo commit che tocca la cartella.
