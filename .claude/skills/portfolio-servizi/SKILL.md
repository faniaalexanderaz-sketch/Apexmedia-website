---
name: portfolio-servizi
description: Regole anti-slop per rifare i siti dimostrativi del portfolio Apex Media (farmacia, officina, dentista, banca, immobiliare, ottica, autoscuola, orologeria, escape room). Usala prima di toccare la parte visiva di uno di questi siti o di aggiungerne uno nuovo della stessa famiglia.
---

# Portfolio servizi: ogni sito sembra fatto da uno studio diverso

Ricavata da design-taste-frontend, frontend-design, high-end-visual-design, impeccable, ui-ux-pro-max
e dalle skill GSAP, più le regole di Alex. Dove le skill si contraddicono vale questa pagina
(esempio: high-end-visual-design chiede l'etichettina sopra i titoli e la barra di vetro: qui sono vietate).

La direzione di ogni sito (difetti di partenza, struttura, font, colori, immagini, movimento) è in
`direzioni.md`. Leggila prima di cominciare e non uscire dalla riga del tuo sito: font dei titoli,
apertura e ordine delle sezioni sono assegnati per non avere due siti uguali.

## 1. La prova dei 3 secondi (telefono, 390x844)

Nella prima schermata, senza scorrere, si deve capire:

1. **cosa vende** il sito (la cosa vera in foto, non un'atmosfera);
2. **cosa toccare** (una sola azione principale, piena, alta almeno 48 px; il resto è testo o contorno).

Si progetta prima a 390, poi si allarga. Barre fisse: al massimo una in alto e una in basso, mai
sopra il contenuto (padding con `env(safe-area-inset-bottom)`). Niente scorrimento laterale.
Testo dei paragrafi 16 px o più, righe di 35-60 caratteri sul telefono.

## 2. Immagini ritagliate vere

- Almeno 3 ritagli con sfondo trasparente per sito, **grandi**, che passano sopra titoli e bordi delle
  sezioni (il soggetto "esce" dal suo riquadro). Mai una foto in un rettangolo arrotondato con una
  macchia colorata dietro.
- Prima si riusano le foto che ci sono. Se mancano: Higgsfield (`generate_image`, modello `auto`),
  massimo 6 per sito. Prompt: soggetto intero, fondo unico chiaro e uniforme, luce morbida da studio,
  nessuna scritta, nessun marchio, nessun logo. Persone: mani fuori quadro o ferme e semplici.
- Lo sfondo si toglie con `python3 .claude/skills/portfolio-servizi/scripts/ritaglia.py foto.jpg
  public/ritagli/nome.webp --controllo` (rembg, modello birefnet-general già scaricato).
- **Ogni ritaglio si guarda ingrandito** (il file `-controllo.png`, su fondo magenta e nero): mani con
  dita sbagliate, scritte inventate, aloni chiari, bordi mangiati, pezzi di sfondo = si scarta e si rifà.
  I file di controllo non vanno nel repo.
- Ombra credibile: un'ellisse scura sfocata a terra sotto l'oggetto (elemento a parte, `opacity` bassa)
  oppure `filter: drop-shadow` SOLO su ritagli fermi. Mai drop-shadow su qualcosa che si muove.
- WebP, lato lungo 1400 px al massimo, `width`/`height` dichiarati, `alt` vero, `loading="lazy"` sotto la
  prima schermata, quella dell'apertura con `fetchpriority="high"`.
- Le persone generate sono sempre "foto dimostrativa": mai nome, frase o risultato attribuito a un volto.
- I prompt e le licenze vanno in `CREDITS.md` del sito.

## 3. Vietato (se compare, si rifà)

- Sfumature viola-blu, viola in generale, vetro sfocato (`backdrop-filter`) come decorazione.
- Card tutte uguali in fila (icona + titolo + testo), griglie 3x2 identiche, sezioni che alternano
  chiaro/scuro con la stessa struttura.
- Etichettina maiuscola sopra ogni titolo. Numeri 01/02/03 dove non c'è una vera sequenza.
- Tutto centrato. Striscia di tre numeri grossi sotto l'apertura. Bollini che galleggiano sulla foto.
- Emoji o caratteri unicode come icone. Monospace usato come costume "tecnico".
- Frasi vuote: "eleva", "esperienza unica", "scopri di più", "soluzioni su misura", "a 360 gradi",
  "passione", "eccellenza", "il tuo partner". Titoli in due frammenti "X. Y." su ogni sezione.
  Trattini lunghi a raffica, punti esclamativi.
- Recensioni, stelline, clienti, numeri o percentuali inventati. Conti alla rovescia e "ultimi posti".
- Le tre facce standard dell'AI: crema + serif + terracotta; nero + un solo accento acido;
  finto quotidiano con filetti. Se la direzione del sito non lo chiede, non ci si finisce.
- Ombre dure spostate (`4px 4px 0`), bordo colorato su un solo lato di una card, testo in sfumatura.
- Copiare marchi, loghi o impaginati di aziende vere.

## 4. Restano sempre

- Avviso "Sito dimostrativo di Apex Media. Attività non reale" nel piede e badge "Demo · Apex Media"
  dove c'era; `noindex` dove c'era.
- Dati, prezzi e testi nelle cartelle dati del sito (vedi il suo README): si cambia la vista, non i numeri.
- Quello che funziona non si rompe: ordini, prenotazioni, carrelli, calcoli, file .ics e PDF, test.
- Banca: mai campi per password, PIN, carte o IBAN; nessuna chiamata di rete verso l'esterno.
- Le idee che Alex ha già scartato (sono nel CLAUDE.md del repo, nella sezione di ogni sito).

## 5. Composizione

- Una sezione, un'idea, un'azione. Due sezioni vicine non hanno la stessa struttura.
- Allineamento a sinistra come regola; l'asimmetria si usa, il centrato è l'eccezione motivata.
- Scala dei titoli con salti netti (rapporto 1,3 o più). Titolo dell'apertura grande ma sotto 6rem,
  `text-wrap: balance`, spaziatura lettere mai sotto -0.04em. Controllare che nessun titolo vada a capo
  male a 390.
- Un solo stile di bottone principale per sito. Raggi coerenti (una scala sola).
- Elevazione dichiarata una volta: o bordo o ombra, non tutti e due.
- Colori come token CSS. Testo 4,5:1 almeno; su fondi colorati il testo secondario prende la tinta del
  fondo, non il grigio.
- Si personalizzano selezione del testo, focus visibile (`:focus-visible`), cifre tabellari nei prezzi.
- Ogni schermata a 1440 e a 390 deve avere qualcosa di disegnato: niente fasce vuote.

## 6. Testi

Italiano semplice, da negozio. Il titolo dice la cosa e per chi; un fatto vero (prezzo, orario, via)
nella prima schermata. I bottoni sono verbo + oggetto ("Prenota la visita", "Calcola il preventivo").
Si usano solo fatti presenti nei dati del sito.

## 7. Movimento (GSAP)

- Solo `transform` e `opacity` (alias GSAP: `x`, `y`, `scale`, `rotation`, `autoAlpha`). Mai `width`,
  `height`, `top`, `left`, `filter` animati.
- **Il contenuto è visibile anche se lo script non parte**: niente `opacity: 0` nel CSS in attesa del JS.
  Lo stato di partenza lo mette GSAP (`gsap.from`, `immediateRender`) dentro `gsap.matchMedia()` con
  `(prefers-reduced-motion: no-preference)`. Verifica: con JavaScript spento la pagina si legge tutta.
- Un momento firmato per sito (l'entrata dell'apertura o un oggetto legato allo scroll), non una
  dissolvenza uguale su ogni sezione. Niente scroll-jacking, niente sezioni fissate lunghe.
- ScrollTrigger: `gsap.registerPlugin` una volta; trigger creati dall'alto in basso; `scrub` oppure
  `toggleActions`, mai insieme; `ScrollTrigger.refresh()` dopo font e immagini; niente `markers`.
- React/Next: `useGSAP` di `@gsap/react` con `scope`, callback degli eventi dentro `contextSafe`, niente
  GSAP durante il rendering sul server. Vite: `gsap.context()` e `revert()` quando serve.
- `gsap.quickTo` per ciò che segue il puntatore. `will-change` solo su ciò che si muove davvero.
- Durate 0,2-0,6 s per i tocchi, ease `power3.out`/`expo.out`; mai `linear` sull'interfaccia.

## 8. Controlli prima di dire "fatto"

1. `npm run build`, controllo dei tipi (`npx tsc --noEmit` dove c'è TypeScript), test esistenti.
2. Playwright a 390x844 e 1440x900: percorso principale completo fino alla conferma, nessun errore in
   console, `document.documentElement.scrollWidth <= innerWidth` su ogni pagina, nessuna zona vuota.
3. Screenshot guardati da critico severo, almeno due giri di correzioni. Domande: in 3 secondi si
   capisce? c'è una sola azione? i ritagli hanno bordi puliti? qualcosa sembra un modello pronto?
   se copro il logo, lo confondo con un altro sito della lista?
4. Immagini del portfolio rifatte in `apex-media-site/public/work/` (`<slug>-desktop.webp` 1600x1000,
   `<slug>-mobile.webp` 640x1385, `<slug>-full.webp` larga 1200) con
   `node .claude/skills/portfolio-servizi/scripts/portfolio.cjs <slug> <url>` e altezza di `full`
   aggiornata in `apex-media-site/src/data/portfolio.ts`.
5. README del sito e la sua sezione in `CLAUDE.md` aggiornati (font, colori, struttura nuovi).
