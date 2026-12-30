# Colata · demo Apex Media

Gelateria artigianale inventata in Via dei Guasco 18 ad Alessandria. Rifatta il 30/12/2026 come **"banco
bianco"**: una pagina normale che scorre in verticale, fondo bianco latte, inchiostro cioccolato, e il colore
arriva solo dal gelato fotografato, più una fascia fragola e una pistacchio piatte. Foto ritagliate grandi che
escono dai bordi delle sezioni. Demo realizzata da Apex Media, attività non reale, `noindex`.

Scartato in questo rifacimento: il bancone a schermo unico che scorreva di lato, il fondo caramello sfumato,
il logo lucido che colava (shader WebGL `melt.js`, tolto: su una pagina bianca e piatta stonava), la barra con
8 pillole, il loader, il cursore finto e "Salta l'esperienza" (ora la pagina stessa è la versione semplice).

## Ordine delle sezioni
1. **Apertura**: stato aperto/chiuso vero, la parola Colata enorme, il cono a tre gusti che esce dal bordo e
   finisce nella sezione sotto, frase con indirizzo e prezzi veri, un solo tasto "Ordina una vaschetta".
2. **18 gusti**: le vaschette ritagliate in fila su una mensola; la fila scorre da sola (`overflow-x` nativo
   con `scroll-snap`, frecce, trascinamento col mouse). Filtri = tre caselle (senza lattosio, vegani, senza
   frutta a guscio) che nascondono le vaschette. Toccando una vaschetta il gusto si apre a tutto schermo sul
   colore del gusto.
3. **Fascia fragola "Si scioglie."**: il laboratorio in tre orari veri, foto del mantecatore, cono caduto che
   scavalca il bordo, bordo che cola (SVG piatto).
4. **Coppetta o cono**: prezzi, "Componi la coppetta" (fisica vera), consiglio del meteo.
5. **Fascia pistacchio "A casa"**: tre misure di vaschetta, ogni riga apre l'ordine in 4 passi.
6. **Torte gelato** (la torta scavalca il bordo della fascia), 7. **Orari e domande**, 8. chiusura
   cioccolato "A domani." con avviso demo, suono (spento di default) e "Torna su".

## File
- `src/data.js`: TUTTI i contenuti (gusti, prezzi, laboratorio, meteo, vaschette, torte, orari, FAQ e i testi
  della pagina in `TESTI`). Si cambia solo qui.
- `src/pagina.js`: costruisce l'HTML di tutta la pagina dai dati. `vite.config.js` lo scrive dentro
  `index.html` al posto di `<!--pagina-->` durante la build: i contenuti si leggono anche se lo script non parte.
- `src/misure.js`: larghezza e altezza vere di ogni immagine (per `width`/`height`). Da rifare se cambia un file.
- `src/main.js`: stato aperto/chiuso sull'ora di Roma, filtri, frecce e trascinamento della fila, meteo,
  apertura dei pannelli (caricati solo quando servono), suono, movimento.
- `src/gusto.js`: gusto in primo piano (la vaschetta vola dal suo posto, descrizione, allergeni, precedente e
  successivo). `src/banco.js`: coppetta con matter.js (palline che cadono, si impilano, si lanciano; prezzo e
  allergeni dal vivo). `src/palline.js`: palline ritagliate e ricolorate. `src/ordine.js`: vaschetta in 4
  passi, codice COL-xxxx, file .ics; niente viene inviato (`localStorage colata:ordini`).
  `src/sound.js`: "plop" sintetizzato.
- `src/style.css`: un solo foglio, prima il telefono, poi `min-width: 900px`.

## Stile
- Font: **Modak** solo per parole grandi e corte (nome, titoli di sezione, codice dell'ordine); **Chivo** 400,
  700, 800 per tutto il resto. File in `public/assets/fonts/`.
- Colori: latte #FFFBF3, cioccolato #2E1B14, fragola #EE5A6F e pistacchio #9DB05C (una fascia ciascuno),
  panna #F4EADA per i fondi tranquilli. Niente sfumature dietro al testo, niente effetti lucidi.
- Tasti: uno pieno cioccolato per l'azione della schermata, il resto link sottolineati. Niente pillole.
- Ritagli in `public/assets/img/ritagli/` (vedi `CREDITS.md`). Niente `filter: drop-shadow` sulle vaschette:
  l'ombra, dove c'è, è dentro il file.
- Movimento (GSAP, solo transform e opacity, solo senza "movimento ridotto"): il cono entra oscillando, poi
  piccoli spostamenti legati allo scroll su cono, cialda e cono caduto. Nessun elemento parte invisibile.

## Comandi
`npm ci`, `npm run dev`, `npm run build` (Vite, uscita in `dist/`), `npx vite preview --port 4105`.
Non ci sono test automatici nel progetto.

## Vercel
Progetto `apex-demo-colata`, root directory `colata`, framework Vite, dominio colata-gelato.vercel.app.
Deploy automatici spenti (`vercel.json`): si pubblica con `create_deployment`.
