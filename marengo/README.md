# Autoscuola Ravera · demo Apex Media

Autoscuola inventata ad Alessandria (Spalto Marengo 52, titolare Gianni Ravera). Demo realizzata da Apex Media,
attività non reale, `noindex`. Vite + GSAP, una pagina sola, niente database.

Fino al 30/12/2026 si chiamava "Autoscuola Marengo". Il nome è cambiato dove lo vede chi guarda; restano col nome
vecchio la cartella `marengo/`, lo slug del portfolio, il progetto Vercel e le chiavi `marengo:` di localStorage.
"Spalto Marengo" è la via: resta.

## Com'è fatta (dal 30/12/2026: "il foglio rosa")

Il sito è impaginato come il foglio rosa: carta rosa, blocchi color asfalto, arancio dei coni solo per le azioni.
Il titolo grande dell'apertura è il **nome**, "Autoscuola Ravera", con sotto una riga su cosa fa e dove. Accanto (sotto,
sul telefono) il **prezzo della patente B scritto enorme** (preso dai dati), cosa comprende, il tasto "Iscriviti alla B"
e un'auto ritagliata ferma davanti al prezzo, con tre coni sulla strada. In alto c'è solo il cono (il nome è già il
titolo); il logo intero sta nel piede.

Titoli delle sezioni corti e normali: "Patenti e prezzi", "Le tappe", "Quiz", "Lezioni di teoria", "Istruttori",
"Per i genitori", "Dove siamo", "Iscrizione". Niente frasi a effetto nei titoli.

Ordine delle sezioni (non cambiarlo: nel portfolio due demo non possono avere lo stesso ordine):

1. apertura col nome e col prezzo
2. patenti e prezzi: una tabella sola (patente, per chi è, guide ed età, prezzo, tasto); sul telefono ogni riga
   diventa un blocco, senza scorrimento laterale
3. la strada per la patente: le 7 tappe vere, con i coni come segnaposto; la tappa "Foglio rosa" è un foglietto rosa
4. quiz vero/falso ("scheda di prova")
5. orari della teoria e argomento di oggi
6. istruttori: nomi e ruoli, nessun volto
7. per i genitori
8. dove siamo (mappa disegnata in SVG)
9. iscrizione in 5 passi: il foglio rosa è in pagina, non in una finestra sopra
10. piede con avviso "attività non reale" e badge "Demo · Apex Media"

Una sola azione arancione per schermata. Dove una sezione non ha un suo tasto compare la barra "Iscriviti"
(in basso sul telefono, in alto sul computer); nelle sezioni che ce l'hanno già la barra sparisce.

## File

- `index.html`: lo scheletro, con i segnaposto `<!--@nome-->`.
- `src/render.js`: scrive le sezioni in HTML a partire da `src/data.js`. Gira **al build**
  (`vite.config.js` mette i pezzi al posto dei segnaposto): la pagina si legge tutta anche senza JavaScript
  e i numeri vengono da un posto solo.
- `src/data.js`: TUTTI i contenuti (patenti, prezzi, tappe, orari, istruttori, domande del quiz, fasce, cosa
  portare). Prezzi e testi si cambiano solo qui.
- `src/home.js`: stato della segreteria, argomento di oggi, barra, movimenti (GSAP + ScrollTrigger).
- `src/home.css`: tutto lo stile.
- `src/quiz.js`: motore del quiz (10 domande, 4:00, al massimo 1 errore: numeri in `QUIZ` di `data.js`;
  classifica di oggi in `localStorage marengo:classifica-…`). `src/picto.js`: i disegni delle domande.
- `src/iscrizione.js`: il foglio in 5 passi (patente, teoria, dati, quando, conferma), controlli sull'età,
  riquadro del genitore per i minorenni, codice `AR-AAAA-NNNN`, file `.ics` vero. Niente viene inviato:
  resta in `localStorage marengo:iscrizioni`. I tasti con `data-iscrivi="B"` portano al foglio con la
  patente già segnata.

## Stile

- Font: **Bowlby One** (titoli, prezzi, sigle) e **Rubik** (testi), file in `public/assets/fonts/` presi da
  `@fontsource`. Il simbolo € accanto al prezzo enorme è in Rubik: quello di Bowlby One è disegnato male.
- Colori: rosa carta `#F9C9D4`, rosa chiaro `#FDE6EB`, asfalto `#1B1B1E`, arancio cono `#FF5A12` (solo tasti,
  con testo nero sopra), bianco. Testo secondario `#5A2E3A`, errori e timbri `#A82B00`.
- Ritagli con sfondo trasparente in `public/assets/img/` (auto, tre coni, scooter, cartello di stop, casco,
  chiave): origine e prompt in `CREDITS.md`.
- Movimento: solo `transform` e `opacity`, dentro `gsap.matchMedia('(prefers-reduced-motion: no-preference)')`.
  I ritagli non partono mai invisibili: se lo script non parte si vede tutto.
- Il foglio d'iscrizione è un modulo inventato: non copiare moduli, timbri o stemmi della Motorizzazione.

## Tolto il 30/12/2026

La strada 3D (`strada.html`, `src/world.js`, `signs.js`, `content.js`, `libretto.js`, `sound.js`, `main.js`,
dipendenza `three`), la versione "segnaletica" (`src/segnali.js`, `src/style.css`, cartelli blu), i font Overpass,
il loader con chiave e lancette. `/strada.html` e `/strada` rimandano alla home (`vercel.json`).
Alex non vuole che il sito parta in strada né un sito in 3D sulla strada: non rimetterli.

## Comandi

`npm run dev`, `npm run build` (Vite, uscita in `dist/`), `npx vite preview` per vedere la versione costruita.
Non ci sono test automatici né lint in questo progetto.

## Vercel

Progetto `apex-demo-marengo`, root directory `marengo`, framework Vite, dominio autoscuola-ravera.vercel.app
(prima autoscuola-marengo.vercel.app).
Deploy automatici spenti (`vercel.json`): si pubblica con `create_deployment`. `X-Robots-Tag: noindex` su tutto.
