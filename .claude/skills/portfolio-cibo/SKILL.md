---
name: portfolio-cibo
description: Regole anti-slop per rifare la parte visiva dei siti dimostrativi del portfolio Apex Media (cibo, bar, cantine, hotel, botteghe). Usala prima di toccare forno-zingarelli, vetro-bar, tondo, cascina-valbrina, colata, forno-alba, banco-galimberti, palazzo-gaia o un nuovo demo dello stesso tipo. Contiene le regole, gli script per ritagliare le foto, fotografare le pagine e rifare le immagini del portfolio.
---

# Portfolio cibo: ogni sito sembra fatto da uno studio diverso

Questi demo servono a vendere siti a pizzerie, bar, cantine e botteghe vere. Chi li guarda decide in
pochi secondi se "sembra fatto con l'AI". La domanda di controllo per ogni scelta è una sola:
**fa capire più in fretta cosa si vende e cosa toccare?** Se no, si toglie.

Le direzioni decise per gli otto siti (difetti di partenza, font, colori, apertura, ordine delle
sezioni) sono in `direzioni.md`: leggile prima di cominciare e non uscirne.

## 1. Le dodici regole

1. **Il prodotto vero, ritagliato e grande.** Almeno 3 foto ritagliate (sfondo trasparente) per sito,
   più grandi di quanto sembra prudente: escono dai bordi, passano sopra i titoli, attraversano il
   confine tra due sezioni. Mai un disegno vettoriale al posto del cibo, mai una foto di repertorio
   generica (calici in un ristorante qualsiasi) al posto del prodotto.
2. **Tre secondi.** Sul telefono, senza scorrere: cosa vende, dove, e un solo tasto. Il titolo dice
   la cosa ("Pizza napoletana a legna, Alessandria"), non uno slogan. Un prezzo vero nella prima
   schermata quando si compra o si ordina.
3. **Una sola azione principale per schermata.** Il secondo tasto, se serve, è un link di testo.
   Niente tasto fisso che ripete quello già visibile.
4. **Niente etichettina sopra ogni titolo.** Al massimo due in tutta la pagina, e solo se dicono un
   fatto (un orario, un prezzo), non il nome della sezione.
5. **Niente card tutte uguali in fila.** Un elenco è un elenco (righe con prezzo allineato), un
   prodotto di punta è grande e diverso dagli altri. Niente carosello di card.
6. **Non tutto centrato, non tutto a sinistra.** Ogni sezione ha una composizione sua; due sezioni
   vicine non hanno la stessa griglia.
7. **Vietati:** sfumature viola-blu, vetro sfocato (`backdrop-filter`), fondo quasi nero con un solo
   colore acido, crema + serif + parola in corsivo colorata come unica idea, pillole ovunque, emoji
   come icone, adesivi e clipart incollati negli angoli, conti alla rovescia, numeri in grande con
   etichetta piccola.
8. **Frasi vuote vietate:** "eleva", "esperienza unica", "scopri di più", "passione", "eccellenza",
   "qualità senza compromessi". Ogni frase contiene un fatto: un numero, un'ora, un ingrediente, una via.
   Niente punti esclamativi. I tasti sono verbo + oggetto ("Prenota un tavolo", "Aggiungi al cartone").
9. **Niente di inventato che sembri una prova:** recensioni, stelline, clienti, premi, "più venduto",
   numeri di ordini. Resta sempre l'avviso "Attività non reale / sito dimostrativo Apex Media" e il `noindex`.
10. **Niente schermi vuoti.** Una sezione agganciata (pin) deve essere piena in ogni momento dello
    scorrimento, a 390 e a 1440. Lo script `foto.cjs` segnala le fasce vuote: vanno a zero.
11. **Movimento leggero e utile.** Solo `transform` e `opacity`. Un momento orchestrato per pagina
    (di solito il ritaglio dell'apertura), poi piccole risposte al tocco. Niente comparsa a
    dissolvenza su ogni sezione. **Il contenuto si vede anche se lo script non parte:** mai
    `opacity: 0` nel CSS in attesa di JavaScript; gli stati di partenza li mette GSAP (`gsap.from`,
    `gsap.set` dentro `matchMedia`), e con `prefers-reduced-motion` non parte niente.
12. **Non rompere quello che funziona.** Ordini, prenotazioni, carrelli, calcoli, test, file .ics:
    si cambia l'aspetto, non la logica. I dati restano dove dice il README del sito.

## 2. Ritagli: come si fanno

Riusa prima le foto che ci sono nel sito. Se mancano, genera con Higgsfield (`generate_image` o
`generate_image_batch`, `model: "auto"`, `use_case: "product"`, `aspect_ratio` adatto al soggetto),
**massimo 6 immagini finali per sito e 10 tentativi in tutto**. Se i crediti finiscono: foto libere
(Unsplash, Pexels) e si scrive in `CREDITS.md`.

Prompt che funziona (in inglese, un solo soggetto):

> `<soggetto preciso, intero dentro l'inquadratura con margine attorno>`, `<angolo: directly above /
> straight-on eye level / three-quarter>`. Isolated on a seamless plain light grey studio background,
> soft even daylight from top left, soft natural contact shadow. Real food photography, sharp, no
> hands, no text, no labels, no props.

- Fondo **grigio chiaro uniforme**: il ritaglio viene pulito. Per vetro e bicchieri chiedi fondo
  grigio medio e "glass with visible rim and liquid", poi controlla che il vetro non sparisca.
- **Niente scritte nell'immagine**: le etichette delle bottiglie si chiedono "blank plain label" e il
  nome si scrive in HTML sopra, oppure si lascia l'etichetta vuota. Scritte storte o inventate = scartata.
- **Niente mani e niente persone** nei ritagli. Se una mano serve, si controlla dito per dito.
- Stessa luce (da in alto a sinistra) per tutti i ritagli dello stesso sito.

Poi:

```bash
S=.claude/skills/portfolio-cibo/scripts          # dalla radice del repo
python3 $S/ritaglia.py foto.png sito/public/img/ritagli/pizza.webp --max 1600 --ombra piatta 2>/dev/null
#   --ombra piatta  oggetto visto dall'alto (pizza, tagliere, piatto)
#   --ombra base    oggetto in piedi (bottiglia, cono, bicchiere, pagnotta)
#   --ombra no      oggetto che vola o che sta sopra un titolo (foglia, chicco, chiave)
```

Lo script scrive anche `*.controllo.jpg`: **va aperto e guardato** (ritaglio su chiaro, scuro e
colore, più quattro dettagli del bordo). Si scarta e si rifà se: bordo con alone chiaro o
seghettato, pezzi mancanti, mani o dita strane, scritte, riflessi tagliati, soggetto mozzato dal
bordo della foto. Poi il file di controllo si cancella (non va nel repo).

Nel sito:

- `<img>` con `width`/`height` veri, `alt` che descrive, `loading="lazy"` sotto la prima schermata,
  `fetchpriority="high"` per quello dell'apertura. Peso: sotto 250 KB l'uno (abbassa `--max`).
- L'ombra è già nel file: **niente `filter: drop-shadow`** su immagini grandi o che si muovono.
- Il ritaglio che esce dallo schermo sta in un contenitore con `overflow: clip` (non allarga la pagina).
- Sopra un titolo: il titolo resta leggibile (il ritaglio copre al massimo una o due lettere, mai una
  parola intera) e resta testo vero, non immagine.
- Un ritaglio che attraversa due sezioni si aggancia a quella sopra con margine negativo o
  `translate`, e la sezione sotto ha lo spazio per riceverlo.

## 3. Prima il telefono

Si disegna a 390×844 e poi si allarga. Controlli fissi: testo base 16px, tasti alti almeno 44px,
niente scorrimento laterale, niente testo sopra altro testo, barra fissa in basso solo se porta
l'unica azione del sito e non copre contenuto (padding in fondo alla pagina).

## 4. Controlli obbligatori per ogni sito

```bash
node $S/foto.cjs http://localhost:PORTA/ /percorso/scratchpad/sito dopo     # 390 e 1440, fogli, difetti
```

1. Build, controllo dei tipi (`tsc --noEmit`), lint e test del sito: tutto verde.
2. `foto.cjs`: zero scorrimento laterale, zero errori, zero immagini rotte, zero parti vuote.
3. Percorso principale completo con Playwright a 390 e a 1440 (ordine fino alla conferma, oppure
   prenotazione fino al codice): si arriva in fondo senza errori.
4. Guardare i fogli da critico severo, correggere, rifare le foto. **Almeno due giri.**
   Domande: in 3 secondi si capisce cosa vende? Cosa tocco? C'è una sola azione? Il ritaglio è
   grande davvero? C'è qualcosa che riconoscerei come "fatto con l'AI"? Lo confondo con un altro
   sito della lista (stessa apertura, stesso font, stessi colori)? Se sì, si rifà.
5. `node $S/portfolio.cjs <url> <slug>` rifà le tre immagini in `apex-media-site/public/work/` e
   stampa l'altezza da scrivere in `apex-media-site/src/data/portfolio.ts`.
6. README del sito e sezione del sito in `CLAUDE.md` aggiornati (font, colori, struttura nuovi).

## 5. Cosa si è imparato rifacendoli

- Le sezioni agganciate con lo scorrimento orizzontale lasciavano schermi interi vuoti: o sono
  piene sempre, o diventano una fila che scorre da sola (`overflow-x: auto` + `scroll-snap`).
- Un titolo con la seconda metà in corsivo colorato su ogni sezione è la firma dell'AI: una volta
  sola per pagina, o mai.
- Un sito tutto in una colonna stretta a sinistra su 1440 sembra rotto: a 1440 la composizione usa
  tutta la larghezza.
- La prima schermata non è una soglia (età, "salta l'esperienza", scelta del ruolo): anche lì si
  vede il prodotto.
