---
name: portfolio-persona
description: Regole anti-slop per i siti demo del portfolio Apex Media. Da usare ogni volta che si rifà o si crea un sito dimostrativo (barberie, saloni, palestre, negozi...) perché non sembri fatto con l'AI e non somigli agli altri. Contiene il metodo (difetti, direzione, ritagli veri, verifiche, pubblicazione), gli script comuni e la tabella delle direzioni già assegnate.
---

# Portfolio persona

Ogni sito del portfolio deve sembrare fatto da uno studio diverso, per un cliente vero. Questa skill
raccoglie quello che abbiamo imparato rifacendo i nove demo a fine dicembre 2026 (vedi `audit.md`).

Regola madre, da rileggere davanti a ogni schermata: **in 3 secondi si deve capire cosa vende il sito
e cosa toccare.** Tutto quello che non aiuta a capirlo o a farlo si toglie.

## 1. Prima di toccare un sito

1. Leggi `CLAUDE.md` (la sua sezione) e il `README.md` del sito. Restano sempre valide le regole su
   dati, sicurezza, avvisi obbligatori ("Attività non reale", `noindex`, badge demo) e le idee che Alex
   ha già scartato. Aspetto, font, colori e struttura si possono cambiare.
2. Fotografa il sito com'è: `node .claude/skills/portfolio-persona/scripts/fotografa.cjs URL cartella/prima`.
3. Scrivi i **5 difetti peggiori** guardando gli screenshot (non il codice).
4. Scegli la direzione guardando la tabella in `audit.md`: **due siti non possono avere la stessa
   apertura, lo stesso font dei titoli, lo stesso fondo o lo stesso ordine delle sezioni.** Se la
   direzione che hai in mente somiglia a una riga della tabella, cambiala. Aggiorna la tabella.

## 2. La direzione: uno studio diverso ogni volta

Per ogni sito decidi e scrivi in una riga ciascuno:

- **Lo studio immaginario** che l'ha fatto (es. "tipografia che stampa manifesti", "rivista da edicola").
  Deve venire dal mondo del cliente (i suoi oggetti, la sua carta stampata, la sua insegna), non dal web.
- **L'apertura**: la cosa più caratteristica di quel mondo, con un ritaglio vero dentro. Mai "titolo +
  due righe + due bottoni + foto in riquadro".
- **Font**: uno per i titoli che nessun altro sito del portfolio usa, uno per i testi. Niente
  monospace come costume: solo per dati che si incolonnano.
- **Colori**: un fondo e un colore d'azione che non siano già di un altro sito. I tre vestiti dell'AI
  si evitano se il brief non li chiede: crema + serif + terracotta; nero + un accento acido;
  giornale a filetti. Niente viola-blu in sfumatura, mai.
- **Tipo di immagini**: un solo servizio fotografico (stessa luce, stesso fondo), non stock misto.
- **Movimento**: un solo momento pensato, legato al mestiere. Il resto fermo.
- **Ordine delle sezioni**: scritto, e diverso da quello degli altri.

## 3. Immagini ritagliate vere

Almeno 3 per sito, sopra titoli e bordi. Sono loro che tolgono l'aria da template.

- **Si generano già pensando al ritaglio**: soggetto intero, a fuoco, su fondo unito e chiaro (o di un
  colore lontano dal soggetto), luce da studio morbida, niente sfocato. Le foto stock con lo sfondo
  sfocato si ritagliano male (alone): meglio rifarle.
- Higgsfield: `generate_image`, `model: "auto"`, costa circa 1,5 crediti a immagine. **Massimo 6 per
  sito.** Se i crediti finiscono: foto libere (Unsplash/Pexels) scelte su fondo unito.
- Ritaglio: `python3 .claude/skills/portfolio-persona/scripts/ritaglia.py foto.png public/.../nome.webp --ombra appoggio|terra`
  (uno alla volta: lo script si mette in fila da solo). Scrive anche `nome-ombra.webp` e `nome-prova.jpg`.
- **Guarda sempre `nome-prova.jpg` ingrandito.** Si scarta e si rifà se: mani con dita sbagliate,
  scritte o loghi inventati, alone chiaro sul bordo (riprova con `--erodi 2`), pezzi mangiati
  (capelli, lame sottili), oggetti impossibili.
- **Ombra credibile**: mai `filter: drop-shadow()` su cose che si muovono. Si usa l'immagine d'ombra
  già pronta, sotto al ritaglio, stessa misura (`appoggio` per oggetti visti dall'alto, `terra` per
  chi sta in piedi). Chi è tagliato dal bordo della sezione (un busto) non ha ombra: esce dal bordo.
- Il ritaglio deve **toccare qualcosa**: coprire un pezzo di titolo, uscire dal suo riquadro, stare a
  cavallo di due sezioni. Il titolo coperto deve restare leggibile (si copre al massimo una lettera o
  due, mai la parola che dice cosa vende il sito).
- `width`/`height` sempre dichiarati, `loading="lazy"` sotto la piega, la prima immagine con priorità.
  Peso: un ritaglio sta sotto i 150 kB (di solito 40-90).

## 4. Vietato (sono i segni dell'AI)

- Etichettina maiuscola spaziata sopra ogni titolo; numerini 01 / 02 / 03 che non sono una sequenza vera.
- Tutto centrato. Titolo, sottotitolo e due bottoni uguali uno accanto all'altro.
- Card tutte uguali in fila (icona + titolo + testo). Card dentro card.
- Sfumature viola-blu, vetro sfocato, testo in sfumatura, aloni colorati.
- Foto in riquadri con gli angoli tondi tutte della stessa misura.
- Parola gigante in grigio chiaro dietro al contenuto come decorazione.
- Emoji come icone. Icone a tratto messe per riempire.
- Frasi vuote: "eleva", "esperienza unica", "scopri di più", "il tuo ... di fiducia", "passione",
  "qualità", "a 360 gradi". Ogni frase deve contenere un fatto: un prezzo, un orario, una via, una durata.
- Recensioni, stelline, clienti, premi o numeri inventati. Finta urgenza.
- La stessa azione ripetuta tre volte nella stessa schermata; due azioni principali insieme.
- Seconda riga del titolo in corsivo colorato (era su tre siti su nove).

## 5. Obbligatorio

- **Prima il telefono** (390 px). Si disegna lì e poi si allarga, non il contrario.
- Prima schermata: cosa vende, dove, un prezzo o un orario vero, **una sola azione principale**.
- Prezzi e orari si leggono senza cercare; i numeri in cifre tabellari.
- Bersagli da toccare di almeno 44 px. Testo corrente da 16 px sul telefono. Contrasto 4,5:1.
- Niente scorrimento laterale. Niente parti vuote. Fuoco da tastiera visibile.
- **Contenuti sempre visibili anche se lo script non parte**: lo stato di partenza nel CSS è quello
  finale; le animazioni partono da JavaScript (`gsap.from`) solo dopo che la pagina c'è. Mai
  `opacity: 0` nel CSS in attesa di uno script.
- Animazioni solo con `transform` e `opacity`; `prefers-reduced-motion` le spegne. Niente
  scroll-jacking. Niente blur su parti che scorrono.
- Non rompere quello che funziona: prenotazioni, carrelli, calcoli, file .ics, test.
- "Attività non reale" e `noindex` restano. Nessun marchio vero copiato.

## 6. GSAP in breve (dalle skill ufficiali)

- `gsap.registerPlugin(ScrollTrigger)` una volta. In React: `useGSAP` con `scope`, oppure
  `gsap.context()` + `ctx.revert()` nel cleanup. Mai GSAP durante il rendering sul server.
- `gsap.matchMedia()` per separare telefono, computer e "riduci movimento".
- ScrollTrigger sulla timeline, non sui tween figli; `ease: "none"` per lo scorrimento orizzontale
  finto; `ScrollTrigger.refresh()` dopo che immagini e font hanno cambiato l'altezza.
- Sul telefono niente pin lunghi: le sezioni pinnate diventano liste normali.
- `gsap.quickTo` per ciò che segue il dito o il cursore. `will-change` solo su ciò che si muove davvero.

## 7. Verifiche, nell'ordine

1. Build, controllo dei tipi (`npx tsc --noEmit` dove c'è TypeScript), `npm test` se esiste, lint.
2. `fotografa.cjs` sulla build vera (non sul dev server) a 390 e 1440: niente scorrimento laterale,
   niente errori, niente immagini rotte.
3. Percorso principale completo con Playwright a 390 e 1440 (prenotazione o ordine fino alla conferma).
4. **Due giri da critico severo** sugli screenshot: cosa toglierebbe un art director? Cosa farebbe
   dire "template"? Lo confonderei con un altro sito della tabella? Se sì, si rifà quel pezzo.
5. Immagini del portfolio: `python3 .claude/skills/portfolio-persona/scripts/portfolio.py SLUG --desktop ... --mobile ... --intera ...`
   e altezza nuova in `apex-media-site/src/data/portfolio.ts`.
6. README del sito e la sua sezione in `CLAUDE.md` aggiornati (font, colori, struttura, cosa è stato scartato).

## 8. Pubblicare

1. `git fetch origin main && git merge origin/main` (se c'è un conflitto si tiene anche il lavoro degli
   altri), poi il commit del sito, poi `git push origin HEAD:main`. Mai force push. Se il push viene
   rifiutato: di nuovo fetch + merge + push.
2. `create_deployment` (team `team_76TjVM9kEcqtcwGL5ch9oIkN`) solo sul progetto toccato, `target:
   "production"`, `gitSource` `{ type: "github", org: "faniaalexanderaz-sketch", repo:
   "Apexmedia-website", ref: "main", sha: <SHA completo> }`.
   **Lo SHA è quello dell'ultimo commit che tocca la cartella del sito** (`git log -1 --format=%H -- cartella`),
   non quello del merge: alcuni `vercel.json` saltano il build se il commit non tocca la cartella.
3. Controlla lo stato del deploy finché è `READY`, poi apri l'indirizzo pubblico con `fotografa.cjs`.
   Non si dice "fatto" senza averlo visto online.
