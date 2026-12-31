# Apex Media

## Instagram skills (`/ig-*`)

The voice profile lives in the repo at `.claude/instagram/voice.md`. The skills
look for it at `~/.claude/instagram/voice.md`, which does not survive between
cloud sessions. Before running any `/ig-*` skill:

```bash
mkdir -p ~/.claude/instagram && cp -n .claude/instagram/*.md ~/.claude/instagram/
```

After a skill writes or updates `voice.md`, `swipe.md` or `log.md` in
`~/.claude/instagram/`, copy the file back into `.claude/instagram/` and commit
it.

`hookscore.py` is tuned on English: for Italian hooks use it only to discard
obviously weak options, not to pick the winner.

## YBD Studio (`ybd-studio/`)

Brand separato di Alex: video animati in abbonamento ("Your Brand, Dynamic"). Sito Next.js nella
cartella `ybd-studio/`, progetto Vercel `ybd-studio` (root directory `ybd-studio`), dominio previsto
ybdstudio.it. Leggi `ybd-studio/README.md` prima di toccarlo. Colori: Inchiostro #16121F, Panna
#F6F1E7, Lime #D4FF3A (poco), Corallo #FF5A4E, Lilla #B9A8FF; su Panna lime/corallo/lilla mai
come testo. Titoli Bricolage Grotesque, testi Inter Tight. Logo: proposta 3 (D con scia lime) in
`src/components/Logo.tsx`. I video del portfolio li manda Alex: non generarli. Niente recensioni o
numeri inventati: la leva è "posti fondatori". Home in `src/components/home/`: telefoni e
laptop disegnati in CSS (originali, niente marchi Apple) con i video veri dentro, animati
in 3D CSS con GSAP (laptop che si apre, telefoni a ventaglio). Sezione "Il metodo YBD" (`home/Metodo.tsx`): triplo hook, promessa, open loop, payoff, una sola azione, loop finale. Ogni testo entra con un effetto diverso: `data-entra` in `Movimento.tsx`.
Scartati da Alex: scena WebGL 3D e home "sala di montaggio" con timeline. Prezzi: Start 190,
Growth 290, Pro 490 (tetto dei piani social; video da 30 o 60 s a scelta, senza costi in più: un tasto nel modulo, `SceltaDurata.tsx`), pacchetto premium YouTube 1.990 (8 video oltre 10 min, `YOUTUBE` in `offerta.ts`), il resto "su richiesta" (`SU_RICHIESTA`).

## Nolo Studio (`nolo-studio/`)

Brand di Alex: siti web, landing page e app su misura a rate ("Il tuo sito, a rate come uno
smartphone"). Sito Next.js nella cartella `nolo-studio/`, progetto Vercel `nolo-studio` (root directory
`nolo-studio`), dominio previsto nolostudio.it. Leggi `nolo-studio/README.md` prima di toccarlo.
Colori: fondo #060405 con bagliori rossi, rosso #E23B33 (gradiente con #B82A24), bianco, grigio caldo
#A9A3A3. Titoli Archivo 900 enormi (righe normali e larghe 125, parola rossa in corsivo), testi Manrope.
Logo NOLO in SVG in `src/components/Logo.tsx`. Prezzi, pacchetti, FAQ e testi SOLO in
`src/lib/offerta.ts`: Lancio 300 € o 50 € + 12 × 27 €, Crescita 500 € o 50 € + 12 × 45 € ("la scelta
furba"), Fuori Scala 700 € o 50 € + 12 × 65 €; prezzi finali, mai "+ IVA". Posti del mese da
`NEXT_PUBLIC_POSTI_LIBERI`/`_TOTALI`, scadenza vera a fine mese. Prenotazioni nella tabella
`nolo_richieste` + email con Resend. Niente numeri, recensioni o clienti inventati; niente volti generati
finché non c'è la foto di Alex. Le immagini dell'hero le ha mandate Alex (`public/img/`).

## Farmacia Bovone (`farmacia-san-rocco/`)

Sito dimostrativo per il portfolio Apex Media: e-commerce di una farmacia di quartiere inventata ad Alessandria
(Via San Rocco 18; titolare Dott. Carlo Bovone). Fino al 30/12/2026 si chiamava "Farmacia San Rocco": cartella,
progetto Vercel, slug `farmacia`, chiave `sr-carrello` e codici `SR-` restano quelli. Catalogo, scheda prodotto,
carrello e cassa finta, servizi prenotabili; Next.js 16 + GSAP, niente database (localStorage, .ics vero). Rifatto
il 30/12/2026 come "il banco della farmacia": apertura verde col nome grande, ricerca e confezioni ed erbe
ritagliate sul bordo, reparti a scaffale, firma = croce a led che scrive APERTA/CHIUSA (`Insegna.tsx`). Titoli di
sezione corti e normali ("Reparti", "Dove siamo"), niente slogan. Prodotti in `src/lib/negozio.ts`, tutti "Linea
Bovone" (confezioni SVG): niente marchi reali, recensioni o stelline, niente viola, online solo prodotti senza
ricetta. Leggi `farmacia-san-rocco/README.md` prima di toccarlo. Colori: verde croce #0A8F4E (sopra solo bianco
grande), verde azione #07793F, verde scuro #06402B, limone #FFE566, rosa #FFC9D6, cielo #C9E8FF, pomodoro #F2452D
solo prezzi scontati, inchiostro #14201A. Gabarito + Albert Sans in `src/app/fonts/` (tolti Fraunces e Instrument
Sans). Ritagli Higgsfield in `public/ritagli/` (`CREDITS.md`). Contenuti in `src/lib/dati.ts`. Sito `noindex`,
indirizzo previsto farmacia-bovone.vercel.app. Progetto Vercel `farmacia-san-rocco` (root `farmacia-san-rocco`).

## Star Clean (repo `apexmedia-sites`, cartella `star-clean/`)

Cliente vero: impresa di pulizie ad Alessandria. ATTENZIONE: la cartella `star-clean/` di QUESTO repo è una versione vecchia, non toccarla:
il codice vero è nel repo `faniaalexanderaz-sketch/apexmedia-sites` (va aggiunto con `add_repo`), dove i deploy automatici sono ancora accesi e
un push su `main` ripubblica anche il gestionale. Rifatto il 31/12/2026 come "le macchine al lavoro" (ramo `claude/laughing-keller-9d55er`):
lavasciuga che attraversa l'apertura e lascia il pavimento lucido, una scena a tutta larghezza per servizio con la sua macchina ritagliata.
Colori dal logo: petrolio #003B4C, turchese #2BCBDD, giallo #FFC81A solo preventivo. Font Paytone One e Nunito Sans. Area riservata `/admin`
invariata. Senza database né chiave Resend il modulo passa a WhatsApp col messaggio pronto. Leggi il suo README prima di toccarlo. Mai "30 anni",
"impresa di famiglia" o il nome del titolare nei testi; foto dei lavori vere, "prima" ricostruiti sempre con la nota.
Progetto Vercel `star-clean`, online su star-clean-gamma.vercel.app, nel portfolio (slug `starclean`).

## AURUM NOIR (`aurum-noir/`)

E-commerce gourmet di lusso (caviale, ibérico, eccellenze) per un cliente: Next.js 16 + Shopify headless.
Leggi `aurum-noir/README.md` prima di toccarlo. Senza variabili Shopify gira in modalità dimostrativa.
Vietati: recensioni o numeri di clienti inventati, finta scarsità, prodotti alcolici, loghi dei produttori.
Dati societari, CITES, prezzi e testi legali sono segnaposto (`src/lib/site.ts`, `data.ts`, `legale.ts`).
Progetto Vercel `aurum-noir` (root directory `aurum-noir`), dominio aurumnoir.it aggiunto ma ancora da
registrare (DNS: A @ 216.198.79.1, CNAME www → 61bd43ed40254e43.vercel-dns-017.com).

## Forno Zingarelli (`forno-zingarelli/`)

Demo per il portfolio: pizzeria napoletana inventata ad Alessandria (Next.js 16 + GSAP, nessun database, prenotazione e
asporto finti in stato locale). Rifatta a dicembre 2026 come "insegna di pizzeria": pizza ritagliata enorme che esce dal
bordo e cade sul menu, tre pizze grandi con prezzo e tasto, ingredienti ritagliati. Leggi `forno-zingarelli/README.md`
prima di toccarlo. Contenuti, prezzi e orari SOLO in `src/lib/dati.ts`. Font SOLO Bevan e Libre Franklin. Colori: farina
#FBF6EC, rosso #CF2E1D (testo piccolo #A82414), nero #1A1512. Ritagli in `public/img/ritagli/` (`CREDITS.md`), mai sopra
i tasti. Progetto Vercel `forno-zingarelli` (root directory `forno-zingarelli`). Disclaimer "Attività non reale" obbligatorio.

## Officina Morandini (`officina-bormida/`)

Demo per il portfolio: officina meccanica e gommista inventata ad Alessandria, famiglia Morandini dal 1962
(fino al 30/12/2026 si chiamava Officina Bormida: cartella, slug `officina` e progetto Vercel non cambiano).
Rifatta il 30/12/2026 come "cartello del gommista": il titolo grande è il nome, sotto "Preventivo in 1 minuto" col
campo targa, gomma ritagliata che gira con lo scroll (mai sopra le lettere del nome), fascia rossa con gli orari,
listino a righe con prezzi enormi e pezzi ritagliati (`public/ritagli/`, Higgsfield, `CREDITS.md`). Titoli di
sezione corti e normali. Tolti: carta millimetrata, TAV., esplosi SVG, giallo e blu, ombre dure, slogan. Tre
funzioni finte in localStorage: preventivo con PDF vero (`/preventivo`, anche `?targa=`), prenotazione con .ics
(`/prenota`), stato con approvazione voce per voce (`/stato`; pratica di esempio OB-2412-0378 / GE482KT,
il prefisso OB resta). Leggi `officina-bormida/README.md` prima di toccarlo. Contenuti e listino SOLO in
`src/data/`. Font: Barlow Condensed corsivo maiuscolo e Barlow (Archivo e Plex solo nel PDF). Colori: cemento
#E7E5E0, bianco, nero gomma #141414, rosso minio #E5431A solo azioni con testo nero sopra. Classi CSS dentro
`@layer components`. Progetto Vercel `officina-bormida`, indirizzo previsto officina-morandini.vercel.app.
Disclaimer "Attività non reale" obbligatorio, tutto il sito `noindex`.

## Vetro Bar & Club (`vetro-bar/`)

Demo per il portfolio: bar caffetteria inventato ad Alessandria che venerdì e sabato diventa club (Next.js 16 + GSAP,
nessun database, lista e tavoli finti in stato locale con .ics e biglietto PNG). Rifatto a dicembre 2026 come "vetro di
bottiglia": un bicchiere solo in apertura, cappuccino di giorno e negroni di notte. Leggi `vetro-bar/README.md` prima di
toccarlo. Firma: interruttore Giorno/Notte nell'header, modalità scelta dall'ora di Alessandria, `?modo=notte` per
forzarla. Contenuti SOLO in `vetro-bar/data/*.ts`. Font SOLO Krona One e Albert Sans. Colori: giorno #EEF1EA, #BFD9CB,
arancio #F0641E; notte #0B1F19, #12352B, ambra #F2A93B (arancio e ambra solo azioni e disco). Progetto Vercel `vetro-bar`
(root directory `vetro-bar`), online su vetro-bar-plum.vercel.app. Disclaimer "Attività non reale" obbligatorio,
`noindex` salvo `INDICIZZA=1`.

## Barberia Trentasei (`barberia-trentasei/`)

Demo per il portfolio: barberia inventata ad Alessandria (Davide e Samir), rifatta il 30/12/2026 come
"manifesto da stampatore di boxe": carta #E8E0CC, inchiostro #111111, rosso #E0301E a sovrastampa, titoli
Anybody a larghezze diverse giustificati sulla riga (`Riga.tsx`), testi Libre Franklin. Teste, forbici,
rasoio e macchinetta ritagliati passano sopra titoli e bordi. Ordine: manifesto con prezzi e Prenota,
prezzi, "Davide contro Samir", lavori, dove, "Entra spettinato" tagliato dalle forbici. Prenotazione a
schermo intero in 5 passi (localStorage, .ics vero). GSAP solo per due gesti, niente Lenis. Scartato da
Alex: carte figurine colorate dei barbieri e sezioni a colori pieni. Leggi `barberia-trentasei/README.md`
prima di toccarlo. Contenuti SOLO in `barberia-trentasei/data/`. Disclaimer "Attività non reale", `noindex`.
Progetto Vercel `barberia-trentasei`, online su barberia-trentasei.vercel.app, nel portfolio (slug `barberia`).

## Netto Barberia (`netto-barberia/`)

Seconda demo barberia, volutamente opposta a Trentasei: Corso Roma 88 ad Alessandria, Luca e Matteo. Rifatta il
30/12/2026 come "catalogo di oggetti": UN solo oggetto ritagliato per schermata (forbici, rasoio, pettine,
macchinetta, poltrona in `public/oggetti/`) con la sua ombra e tanto vuoto. Una sola famiglia, Hanken Grotesk: niente
serif, corsivi, monospace, numerini di sezione, foto in riquadro. Colori: grigio freddo #E9EBEA, bianco #FAFAF8,
grafite #1C1D1F; il colore lo portano gli oggetti. Ordine: apertura → listino → prenotazione → barbieri → posto e
orari. Unico movimento: gli oggetti ruotano di pochi gradi scorrendo (GSAP, niente Lenis). Prenotazione in pagina in 4
passi (localStorage, codice NB-XXXX, .ics vero). Leggi `netto-barberia/README.md` prima di toccarlo. Contenuti SOLO in
`netto-barberia/data/`. Disclaimer "Attività non reale", `noindex`. Progetto Vercel `netto-barberia`, online su
netto-barberia.vercel.app, nel portfolio (slug `netto`).
Regola per demo della stessa categoria: stili, font, colori e struttura completamente diversi.

## Kinetica (`kinetica/`)

Demo per il portfolio: palestra boutique inventata ad Alessandria che mostra un SISTEMA collegato
(sito `/` che genera lead, area clienti PWA `/area`, gestionale/CRM `/gestionale`, accesso demo
`/accesso` senza password). Next.js 16 + Tailwind v4 + GSAP (sito) + Framer Motion (gestionale).
Niente database: Zustand + localStorage (`kinetica-demo`) seminato da `src/data/seed.ts`; i
componenti passano SEMPRE da `src/lib/repo/` (pronto per Vercel Postgres). Leggi
`kinetica/README.md` prima di toccarlo. Colori: cobalto #2340D9, arancio #FF5B1F (solo azioni e
stati, testo grafite sopra), cipria #F2C4CE (non sulla home), gesso #F7F7F2, grafite #16181D. Font di area e
gestionale: Syne e General Sans (cifre tabellari da `GeneralSansNum-*`, classe `.num`). Home rifatta il 30/12/2026
come campagna sportiva + tabellone: Kanit corsivo pesante + General Sans, atleti ritagliati che escono dai campi
di colore (`public/atleti/`), stile SOLO in `src/app/sito.css` dentro `.sito`; "oggi" si calcola dopo il montaggio
(`montato.ts`) per non far tornare l'errore React #418. Prezzi, corsi, orari e trainer
in `src/data/catalogo.ts`. WhatsApp senza numero per i contatti finti. Vietati: frasi da palestra
generiche, recensioni o stelline, gradienti viola-blu, glassmorphism. Progetto Vercel `kinetica`
(root directory `kinetica`), online su kinetica-demo.vercel.app, nel portfolio di infoapex.eu come slug
`kinetica`.

## Tondo (`tondo/`)

Demo per il portfolio: pizzeria d'asporto contemporanea inventata ad Alessandria, sito che è una macchina per ordinare
(Next.js 16 + Tailwind v4 + GSAP + Framer Motion per configuratore e carrello, nessun database: Zustand + localStorage
`tondo-demo`). Rifatta a dicembre 2026 come "corriere della pizza": la prima schermata è già l'ordine (pizza ritagliata,
prezzo, "Aggiungi al cartone"). Configuratore con pizza SVG vista dall'alto (max 6 ingredienti, prezzo riga per riga),
cassa in 4 passi con fasce del forno (12 pizze ogni 15'), tracking, I miei ordini, tessera 10 timbri con codice pizza
gratis vero. Leggi `tondo/README.md` prima di toccarlo. Dati SOLO in `src/data/`, importi in centesimi, test in
`src/lib/__test__/`. Font SOLO Barlow Condensed 800 corsivo e Onest. Colori: giallo #FFCB1F, nero #141414, cartone
#C9A26E, carta #FFFDF6. Disclaimer "Attività non reale" e badge "Demo · Apex Media" obbligatori, `noindex` salvo
`INDICIZZA=1`. Progetto Vercel `tondo` (root directory `tondo`), online su tondo-pizza.vercel.app.

## Immobiliare Bellingeri (`tanaro-case/`)

Demo per il portfolio: CRM interno di un'agenzia immobiliare inventata ad Alessandria (4 agenti: Franco
Bellingeri titolare, Chiara, Marco, Elena). Fino al 30/12/2026 si chiamava Tanaro Case: cartella, slug, progetto
Vercel e chiavi di localStorage tengono il nome vecchio; nei testi visibili solo "Immobiliare Bellingeri" (titolo
grande dell'ingresso, con sotto una riga su cos'è e le quattro chiavi). Next.js 16 + Tailwind v4 + Framer Motion + dnd-kit, niente database: Zustand +
localStorage (`tanaro-case-demo`) seminato da `src/data/seed.ts`; i componenti passano SEMPRE da
`src/lib/repo/`. Firma: match automatico acquirente/immobile (`src/lib/match.ts`, con test) e planimetrie
SVG generate al posto delle foto mancanti. Leggi `tanaro-case/README.md` prima di toccarlo. Rifatto il
30/12/2026 come "bacheca delle chiavi": nell'ingresso ogni agente è una chiave ritagliata con targhetta del
suo colore, in fondo facciate ritagliate e cartello VENDESI in HTML (ritagli Higgsfield in `public/ritagli/`,
prompt in `CREDITS.md`). Gestionale più leggibile: testo 16 px, righe da 48 px, un solo tasto pieno per
schermata, barra in basso a 5 voci. Colori: bianco #FFFFFF, nebbia #F3F4F6, carbone #17181A, cobalto #2346E8
(azioni); verde, ambra, rosso solo stati; agenti Franco #01544D, Chiara #CC7A00, Marco #17181A, Elena #E942A2
(provati per daltonismo). Font SOLO Wix Madefor Display e Text (`@fontsource-variable`), cifre in colonna da
"Tanaro Num" (`scripts/cifre.py`), icone solo Lucide. Tolti: ritratti degli agenti, petrolio/albicocca/lilla,
Familjen Grotesk e Newsreader. Link WhatsApp senza numero. Vietati: gradienti viola-blu, glassmorphism, emoji
come icone, copy da "potenzia la tua agenzia". Sito `noindex`. Progetto Vercel `tanaro-case` (root directory
`tanaro-case`).

## Banco · Bottega Galimberti (`banco-galimberti/`)

Demo per il portfolio: cassa + fatturazione elettronica + conti per una gastronomia inventata ad
Alessandria. Next.js 16 + Tailwind v4 + Framer Motion, niente database (Zustand + localStorage
`banco-galimberti-demo` seminato da `src/data/seed.ts`; i componenti scrivono SOLO da `src/lib/repo/`).
Leggi `banco-galimberti/README.md` prima di toccarlo. Importi in centesimi interi, calcoli in
`src/lib/fiscal/` con test (`npm test`). DEMO obbligatorio su ogni scontrino, fattura, PDF, XML ed
export: niente invii veri allo SdI, non è un registratore telematico. Ruoli: titolare (tutto) e
commessa (solo cassa). Rifatto il 30/12/2026 come "il banco dall'alto": ingresso bianco con salumi e formaggi
ritagliati che escono dai bordi (`public/ritagli/`, `CREDITS.md`) e cartellini gialli coi prezzi veri del catalogo;
dentro menu inchiostro, articoli a tasto pieno del colore del reparto, totale enorme, "Incassa" unico tasto pieno.
Font SOLO Figtree e Spline Sans Mono; icone solo Phosphor. Colori: bianco, inchiostro #1B2340, rosso #C4122F solo
azioni (nel CSS "bordeaux"), verde #2F7A55 (incassato), rosso scuro #A01F18 (errori), giallo #F7E37A; grafici banco
#2F4BA8 / fatture #B07D12. Tolti: carta avorio, righe da registro, etichette maiuscole. Vietati: gradienti viola-blu,
glassmorphism, emoji, recensioni o numeri che non tornano. Sito `noindex`. Progetto Vercel `banco-galimberti` (root
directory `banco-galimberti`).

## Studio N°9 (`studio-nove/`)

Demo per il portfolio: salone di parrucchieri unisex inventato ad Alessandria (Via Dante 9), colore e
tagli. Rifatta il 30/12/2026 come "rivista da edicola": testata N°9 enorme coperta dal ritratto ritagliato,
strilli che sono link veri, sommario, una doppia pagina per tecnica con i capelli davanti al titolo.
Next.js 16 + CSS puro + GSAP (un solo movimento: la testata dietro la testa), nessun database
(prenotazioni e consulenze in localStorage, .ics vero, PNG del colore). Leggi `studio-nove/README.md`
prima di toccarlo. Agenda a fasi in `src/lib/agenda.ts` (durante la posa lo stylist è libero) con test
vitest (`npm test`). Contenuti SOLO in `studio-nove/data/`. Font SOLO Gloock e Figtree. Colori:
albicocca #F4B58A, burro #F2DC8D, salvia #BFD0B4, cielo #BCD0DE come fondali piatti, carta #FBF7F1,
inchiostro #17120F per testo e bottoni; niente lavanda. Ritratti in `public/ritagli/` (Higgsfield, origine in
`CREDITS.md`; team in bianco e nero da Unsplash). Disclaimer "Attività non reale" obbligatorio, sito
`noindex`. Progetto Vercel `studio-nove` (root directory `studio-nove`).

## Cascina Valbrina (`cascina-valbrina/`)

Demo per il portfolio: cantina inventata a Vignale Monferrato (Barbera, Grignolino, Dolcetto, Cortese,
metodo classico; 14 ettari in 8 parcelle). Rifatta il 30/12/2026 come "etichette": ogni vino ha la sua tinta
piatta e la sua bottiglia ritagliata. Apre con le sei bottiglie in fila e "Compra il vino", poi sei manifesti
con prezzo e "Aggiungi al carrello", cassa da 6, degustazioni, mappa incisa delle parcelle (generata nel
codice: `src/lib/terreno.ts`, `components/mappa/`, non più bloccata allo scroll), come arrivare. Next.js 16 +
Tailwind v4 + GSAP + Lenis, niente database (Zustand + localStorage `cascina-valbrina-demo`). Leggi
`cascina-valbrina/README.md` prima di toccarlo. Dati SOLO in `cascina-valbrina/data/`, importi in centesimi,
test con `npm test`. Font SOLO Marcellus (titoli maiuscoli) e Switzer, icone Phosphor Light. Colori: Metodo
classico #E7E0CC, Cortese #D9C56A, Grignolino #C8503F, Dolcetto #3B2A3A, Barbera #6B1422, Superiore #3A0D15,
carta #F4F0E6, inchiostro #161311, verde vigna #3F5228 solo degustazioni e mappa. Ritagli in
`public/foto/ritagli/` (`CREDITS.md`): etichette vuote, nome e annata sono testo vero (`Bottiglia.tsx`, misure
da `scripts/misura-ritagli.py`). Bollino Demo a linguetta sul bordo sinistro. Tolti: foto nel bicchiere, Erode
e corsivi, Stagioni, pillole. Gate età e "Bevi responsabilmente" obbligatori, disclaimer "Cantina non reale",
`noindex`. Progetto Vercel `cascina-valbrina` (root directory `cascina-valbrina`).

## Credito Cittadella (`credito-cittadella/`)

Demo per il portfolio: filiale di una banca inventata nel centro di Alessandria (Palazzo Merlani) con
prenotazione consulenti (.ics + checklist PDF), coda digitale con tabellone, calcolatore mutuo e AREA CLIENTI
DEMO (`/area-clienti`). Next.js 16 + Tailwind v4 + GSAP/Lenis + Framer Motion, niente database (Zustand +
localStorage). Leggi `credito-cittadella/README.md` prima di toccarlo. Regole di sicurezza: nell'area clienti
si entra SOLO col bottone "Entra con il cliente demo", MAI campi per credenziali, carte o IBAN, nessuna
chiamata di rete in uscita, filigrana DEMO, `noindex` e fuori sitemap. Font SOLO Source Serif 4 e Public Sans,
icone solo Phosphor light. Colori (dal 15/12/2026, Alex lo voleva più acceso): notte #12263F, cinabro #E8462A
(nel CSS si chiama ancora "ottone"; testo #C2341B), rosso pieno #D23A1F per bottoni e blocchi con testo bianco,
zafferano #FFC53D (su notte e rosso), fondi pastello sole #FFF1C7, pesca #FFE3D8, cielo #DFEAFF, avorio #F7F3EA,
salvia solo stati positivi, mattone solo avvisi. Mai il rosso di banche vere. Foto di persone scontornate in
`public/img/` (coppia.webp, generata con kie.ai e scontornata con rembg), sempre con "Foto dimostrativa".
Prodotti (conti, Under 35, carte, Platinum, prestiti, deposito, agevolazioni) SOLO in `data/prodotti.ts`, calcoli
in `src/lib/prestito.ts` con test. Dati SOLO in `credito-cittadella/data/`. Banner demo sempre visibile,
sito `noindex`. Progetto Vercel `credito-cittadella` (root directory `credito-cittadella`).

## Antica Fioreria del Centro, rifacimento (`antica-fioreria/`)

Cliente vero: bottega di Alessandria, composizioni di fiori artificiali fatte a mano. Dal 28/12/2026 il rifacimento è
ONLINE su anticafioreriadelcentro.it: progetto Vercel `apexmedia-website` (root directory `antica-fioreria`, Next.js),
con chiave Stripe REALE e database vero. Leggi `antica-fioreria/README.md` prima di toccarlo. Il sito vecchio resta in
`fioreria/` (non più pubblicato); per tornare indietro: rollback a `dpl_4rnYxH9RAXYFBrkWEoW5DWLqKSwL`. Le prove si fanno
sull'anteprima, poi `create_deployment` su `apexmedia-website`. Mai ordini di prova sul dominio vero. Un ordine completo
pagato non è ancora stato provato. CSS puro, niente GSAP: home, catalogo, scheda prodotto, carrello a pannello, pagamento
(Stripe o contrassegno, ritiro in bottega), conferma, tracciamento, area clienti con link via email, su misura →
WhatsApp, pagine legali. I segnaposto `[DA CONFERMARE]` si vedono solo in anteprima.
Regole del brief: mai cambiare o mostrare le chiavi di pagamento, mai passare da prova a reale (il codice rifiuta
una chiave reale fuori dal dominio vero, `server/_ambiente.js`), database solo Postgres dallo Storage di Vercel
(niente Supabase), mai inventare dati (`[DA CONFERMARE]`), mai rigenerare o
ritoccare un prodotto con l'AI, niente pannello di amministrazione nuovo (quello vecchio è copiato in
`public/gestione/`), assistente automatico tolto dalla vista (`server/assistente.js` senza indirizzo). Catalogo
SOLO in `catalogo/prodotti.js` (nomi, prezzi, id invariati), dati della bottega in `src/lib/bottega.ts`, stagioni
con date in `src/lib/stagioni.ts` (Natale fino al 6/1/2027). Vietati: stelle e recensioni, occhielli sopra i
titoli, corsivi nei titoli, pillole, sfumature, reveal allo scroll, pop-up, pulsanti galleggianti, "Scopri di
più", punti esclamativi. Colori: gesso #F4F1EA, carta #FCFBF8, perla #E4E2DC, inchiostro #14110F, pietra #6B655D
(non su perla), blu notte #0F1C33, melagrana #B3202A solo acquisto e offerte, ottone #B88A3E solo filetti. Angoli
max 2 px, ombre solo sotto i ritagli. Titoli Boska Medium, testi Switzer: Fontshare vieta subset e archivi
pubblici, quindi i file si scaricano al build (`scripts/caratteri.mjs`) e non stanno nel repo. Ritagli dei 39
prodotti in `public/ritagli/` (rembg birefnet-general, misure in `catalogo/ritagli.json`); i 7 da rifare usano
la foto originale in riquadro. Test: `npm test` (conti dell'ordine). Anteprima: progetto Vercel
`antica-fioreria-anteprima` (root directory `antica-fioreria`, senza collegamento GitHub e SENZA variabili
d'ambiente: quelle del progetto vero valgono anche per le anteprime), online su
antica-fioreria-anteprima.vercel.app (tavola di stile su `/stile`).

## Studio (`/studio`)

L'area riservata del titolare: ufficio 3D degli agenti AI, conti, clienti e
lavori. Vive nel sito Next.js in `apex-media-site/` ed è online su
https://infoapex.eu/studio (password: variabile `STUDIO_PASSWORD` su Vercel).
Si pubblica con `create_deployment` sul progetto Vercel `apex-media-site` dopo il push su `main` (vedi le regole sui deploy più sotto).

Prima di toccarla leggi `apex-media-site/README.md`, sezione "Studio", e
`apex-media-site/AGENTS.md`: questa versione di Next.js (16.4) è diversa da
quella che conosci, le guide sono in `node_modules/next/dist/docs/`.

Dove sta cosa:

- `src/lib/studio/`: `agenti.ts` (pianta dell'ufficio, stanze, percorsi,
  agenti e istruzioni), `dati.ts` (lettura e tutte le azioni), `promemoria.ts`,
  `piano.ts` ("Prepara il mese"), `claude.ts` (chiamata all'AI: Claude se c'è
  `ANTHROPIC_API_KEY`, altrimenti Gemini con `GEMINI_API_KEY`, in `gemini.ts`),
  `regole.ts` (regole fisse del cervello e tono confidenziale con Alex),
  `calcoli.ts`
- `src/components/studio/`: `StudioApp` (guscio, campanella), `Ufficio`
  (scena, promemoria, reparto cliente), `Team` (elenco a sinistra e chat),
  `Conti`, `Lavori`, `Moduli`, `scena/` (3D: `Scena`, `Arredi`, `Stanze`,
  `Personaggio` e `corpo.ts` (persone: volto, mani, capelli, divisa, pose),
  `Scrivanie` (computer, portatili, schermi vivi), `schermi.ts` (le app
  disegnate sugli schermi), `Esterni` (giardino e spa), `base`, `Piante3D`
  per i modelli 3D, `Statico` che unisce gli oggetti fermi)
- modelli 3D: in `public/studio/3d/`, presi da Poly Haven (CC0) in versione 2k e compressi con
  `npx @gltf-transform/cli@4 optimize ... --compress meshopt --texture-compress webp --texture-size 1024 --simplify`;
  mentre caricano si vede la versione disegnata, gli oggetti piccoli non fanno ombra
- stile: `src/app/(studio)/studio.css`

Database: Postgres (Neon dal Marketplace di Vercel), letto da `POSTGRES_URL`
o `DATABASE_URL`. Le tabelle `studio_*` si creano e si aggiornano da sole al
primo accesso: una colonna nuova va aggiunta anche in `aggiungiColonne` di
`dati.ts`. Senza database parte la modalità demo (dati di esempio in
`src/db/demo.ts`). Gli agenti scrivono davvero solo con `ANTHROPIC_API_KEY` o
`GEMINI_API_KEY` (oggi c'è la seconda).

La telecamera si muove da sola solo quando il titolare sceglie una zona o una
persona: non agganciarla a dati che cambiano (agenti, fumo, giro del relax).
Lo studio è fermo, in prima persona: niente joystick, niente spostamenti né
spostamenti con le dita. Due dita (o la rotellina) fanno solo lo zoom della
visuale (`camera.zoom` da 1 a 5, torna a 1 quando si cambia zona). Si cambia stanza toccando le zone in basso (grandi e
sopra la barra dell'iPhone, perché lo usa come web app); trascinando si gira
solo lo sguardo a destra e sinistra, sul posto (`Regia` in `Scena.tsx`).

Fluidità sul telefono: il livello di qualità si decide all'apertura e non
cambia più. Non far dipendere luci, ombre, riflessi o materiali da qualcosa che
cambia mentre gira (es. `PerformanceMonitor`): ogni cambio ricompila tutti i
materiali e blocca il telefono per secondi. Quando i fotogrammi calano scende
solo il "carico" (pixel ed effetti finali). `Preriscalda` compila in anticipo
anche gli oggetti nascosti. Tele animate (schermi, TV, feed) si aggiornano solo
da vicino. Il gioco della TV è in `scena/gioco.ts`, le luci arcobaleno in
`scena/LedArcobaleno.tsx`, il mini cinema (a sinistra, porta sul corridoio
centrale, poltrone rosse, console dal design originale, tablet) in
`scena/Cinema.tsx` con le misure in `CINEMA` di `agenti.ts`.

Come lavorare con il titolare:

- Rispondi in italiano, diretto e pratico: non è uno sviluppatore e usa
  spesso il telefono. Spiega i passaggi su Vercel uno per uno.
- Aggiungi e migliora, non riscrivere da zero. Se una modifica tocca il sito
  pubblico o i pannelli `/admin` e `/jenny`, chiedi prima.
- Per ogni modifica: `tsc`, `eslint`, `next build`, prova nel browser con
  Playwright (1440×900 e 390×844, `STUDIO_PASSWORD` di prova in locale),
  poi push diretto su `main` (il titolare non vuole PR: va pubblicato
  subito) e controllo che la versione nuova sia online.
- Deploy (dal 15/12/2026): i deploy automatici da GitHub sono SPENTI in tutti i
  progetti (`"git": { "deploymentEnabled": false }` in ogni `vercel.json`, anche
  in quello della radice). Un push su `main` non pubblica niente. Dopo il push
  pubblica SOLO il progetto che hai toccato con `create_deployment` (team
  `team_76TjVM9kEcqtcwGL5ch9oIkN`, `project` = nome del progetto Vercel,
  `target: "production"`, `gitSource` github con `ref: "main"` e lo SHA
  completo del commit; quello corto viene rifiutato). Un deploy per progetto
  toccato, non di più: il piano gratuito ne permette 100 al giorno.
- Ogni progetto nuovo deve avere nel suo `vercel.json`
  `"git": { "deploymentEnabled": false }`, altrimenti riparte a ogni push.
- Il titolare non può scaricare né mandare file: tutto il lavoro lo fai tu,
  con modelli da librerie libere scaricabili senza account o costruiti nel
  codice.
- Niente copie di marchi o giochi esistenti (loghi Apple, PlayStation, GTA):
  design originali che danno la stessa sensazione.
- Il controllo Netlify `dulcet-raindrop` fallisce da prima dello Studio: non
  blocca il merge.

### Contatti di infoapex.eu (dicembre 2026)

Ogni link WhatsApp generico ha `data-scelta-contatto` e apre `SceltaContatto.tsx` (nel footer): WhatsApp oppure
"Oppure ti ricontattiamo noi" con nome e telefono (`Ricontatto.tsx`). Il modulo contatti ha solo nome, telefono e messaggio.
Tutto arriva nel gestionale (`inviaConRisposta` in `lib/richiesta.ts` aspetta la conferma). Nuovo link WhatsApp = metti
l'attributo.

### Home e prenotazione di infoapex.eu (rifatte il 31/12/2026)

Unico obiettivo: videochiamate prenotate; il tasto principale dice sempre "Prenota la videochiamata". Leggi le sezioni "Home"
e "Prenotazione della videochiamata" di `apex-media-site/README.md` prima di toccarle. Calendario mensile vero in
`components/prenota/` (stesso componente in home e in `/pacchetto-2027`), orari e giorni chiusi in `data/videocall.ts`, orari
presi nel database. Riga gialla dell'offerta: testi, prezzi e scadenza solo in `content/pacchetto-2027.ts`. Pagina CORTA e a colori
pieni: apertura blu, lavori lime (cinque dispositivi piccoli senza scritte + "Vedi tutti i progetti"), prenotazione blu
("Prenota la videochiamata di 20 minuti con noi", si parte da cosa serve: sito, app, gestionale, social, pacchetti, anche più
di uno), sei riquadri servizi colorati con disegni e loghi, metodo a quattro gradini colorati con foto ritagliate, test giallo,
contatti verdi. Colori: inchiostro #0B0C10, carta #F6F1E7, blu #1F3DF5, giallo #FFD21F, lime #D8F51F, arancio #FF5A1F, rosa
#FF4A73, prato #12B07A. Raggio unico 6 px. Sotto il logo c'è sempre scritto "Performance Agency", anche sul telefono. Scartati
da Alex: tre telefoni su fondo carta ("fa schifo"), lavori con le scritte sotto, servizi a righe spente, metodo bianco, "Scegli
quando ci sentiamo"; vuole colori accesi, persone e oggetti ritagliati, disegni, loghi. Vietati: cursore finto, orologio,
monospace, etichette maiuscole sopra i titoli, sfumature, ombre nere dietro i riquadri, grafici o notifiche finte, lineette
lunghe. Le anteprime di Vercel usano il database vero: prove solo in locale.

### Landing Pacchetto Partenza 2027 (`/pacchetto-2027`, dicembre 2026)

Landing per gli annunci dentro `apex-media-site/`: unico scopo, videocall gratuita di 20 minuti o richiamata. Leggi la
sezione omonima del README prima di toccarla. Testi, prezzi e scadenza (31/1/2027) SOLO in `content/pacchetto-2027.ts`
(sito con CRM 300 € invece di 1.000 €, 800 € il primo mese poi 500 €, 1.800 € invece di 2.500 €; budget pubblicitario
escluso; "48 ore" sempre con "dal pagamento e dalla consegna dei materiali"). Tre aperture con `?v=prezzo|48ore|clienti`
(rewrites in `next.config.ts`). Contatti nella tabella `pacchetto_contatti` + email Resend (`RESEND_API_KEY`) + gestionale.
Rifatta il 29/12/2026 (branch `landing-2027-impatto`): apertura con siti veri, grafico, loghi social e prezzo nella
prima schermata; fascia social; siti grandi; risultati da `content/risultati.ts` (solo veri e con permesso, altrimenti
"Dati di esempio"); due riquadri col prezzo; gestionale dentro un computer disegnato in CSS (`Gestionale.tsx`, senza
marchi). Stile in `pacchetto.css`, `apertura.css`, `sezioni.css`. Loghi social: solo file ufficiali
(`public/pacchetto-2027/loghi/ORIGINE.md`), mai ridisegnati. Materiale mancante = `Segnaposto` visibile solo in anteprima.
Vietati: conti alla rovescia finti, "ultimi posti", percentuali o recensioni inventate, punti esclamativi, card tutte
uguali, sfumature, angoli tondi. Le persone nelle foto sono illustrative: mai nomi, frasi o risultati. Il tema Tailwind
del sito non ha `white`/`black`: usare `surface`, `crema`, `ink`. Pagina `noindex`.

### Grafica dello Studio (fatto a novembre 2026)

Persone rifatte nel codice (`corpo.ts`: proporzioni da adulti, volto, mani,
nove tagli di capelli uguali ai ritratti, divisa con zip e tasche; pose
smorzate in `Personaggio.tsx`, telefono acceso ogni tanto), scrivanie con
computer tutto-in-uno e portatili, schermi con app leggibili (`schermi.ts`),
giardino con prato, albero e panchine, spa all'aperto sulla terrazza a destra
(`Esterni.tsx`, posti in `POSTI_RELAX` con attività `spa` e `sole`). Per
provare la qualità piena su un computer lento: `/studio?alta=1`. Sul telefono
i materiali sono più semplici e gli schermi si aggiornano solo da vicino:
tenerlo così.

### Ricevute (fatto a novembre 2026)

Il titolare non ha partita IVA: emette ricevute per prestazione occasionale
("fuori campo IVA"), niente XML/SdI. "Nuova ricevuta" (tasto € in alto e
"+ Ricevuta" in Conti) è in `components/studio/Ricevuta.tsx`: cliente (dalla
partita IVA si compila col registro VIES, `api/studio/piva`), pacchetti
`PACCHETTI` in `tipi.ts` (300/500/700 al mese, sito a prezzo libero, dominio),
azione `ricevuta.crea` in `dati.ts`. Il PDF (`lib/studio/pdf.ts`) rifà la sua
ricevuta originale: font e logo in `lib/studio/ricevuta/` (Inter dalla release
rsms 3.19: quello di Google Fonts perde lettere col subset di pdf-lib). I suoi
dati fissi (codice fiscale, residenza, IBAN, firme, numero di partenza) stanno
nella variabile `STUDIO_MODELLO` su Vercel, non nel codice (il repo è pubblico).

### Numeri ("Come sto andando")

Scheda "Numeri" dello Studio (`components/studio/Numeri.tsx`): soldi del mese
calcolati dalle ricevute (incassato, previsione, obiettivo, confronto col mese
scorso allo stesso giorno), "cosa fare adesso", numeri del sito e clienti che
rendono di più. Le visite di infoapex.eu le conta il sito stesso senza cookie:
`components/VisiteSito.tsx` (nel layout principale) e i contatti passati da
`track()` in `lib/track.ts` vanno a `api/track/sito`, tabella `sito_eventi`;
`lib/studio/andamento.ts` li riassume per `api/studio/numeri`. Il browser del
titolare non viene contato (lo Studio scrive `apex-titolare` in localStorage).
Instagram e social: non ancora collegati (servono gli account su Zernio).

## Studio Dentistico Maffei (`studio-moro/`)

Demo per il portfolio: studio dentistico inventato ad Alessandria (Corso Roma 41, 4 dentisti, 2 igieniste; fino al
30/12/2026 "Moro & Associati": cartella, slug `moro` e progetto Vercel restano). Stile "luce di studio": il titolo
dell'apertura è il nome dello studio, sotto una riga semplice, dentista ritagliata, i primi tre posti liberi veri da
toccare e "Prenota la prima visita · 60 €"; titoli di sezione corti ("Prezzi e rate", "Lo staff", "Dove siamo"), mai
slogan; staff in elenco coi turni, senza volti. Next.js 16 + Tailwind v4 + GSAP (ScrollTrigger, Flip); dente R3F solo
dal tasto "in 3D". Tolti Lenis, SplitText, foto stock, blob salvia e pillole corallo. Niente database: `localStorage`
(`studio-moro-demo`). Leggi `studio-moro/README.md` prima di toccarlo. Contenuti SOLO in `studio-moro/data/`, agenda e
rate in `src/lib/` con test (`npm test`). Font SOLO Hedvig Letters Serif e Sans (peso 400), icone Phosphor Light.
Colori: bianco, cielo #D6E9F8, cielo pieno #A9CFEE, inchiostro #12233A, burro #FFDF7A solo posti liberi. Ritagli
Higgsfield in `public/ritagli/` (`CREDITS.md`), persone sempre "Foto dimostrativa". Vietati: prima/dopo, promesse di
risultato, recensioni, sconti. Sito `noindex`. Progetto Vercel `studio-moro` (root directory `studio-moro`).

## Ago & Carta (`ago-e-carta/`)

Demo per il portfolio, rifatta a dicembre 2026: studio di tatuaggi inventato ad Alessandria. Il sito è
"il muro dello studio": un canvas trascinabile (inerzia, pinch, mini-mappa) con flash, foto, artisti e
cartello Prenota; ogni elemento si apre in primo piano. Vite + GSAP, WebGL a mano (inchiostro sulle foto,
prova sulla pelle). Dal 30/12/2026 parete verde bottiglia #1E3A32 con oggetti ritagliati veri (mano con macchinetta,
bobine, boccette, braccio), carta #F1E7D3, rosso #C1272D per le azioni; prima schermata del telefono composta
(`WALL.phone`), mai due Prenota insieme, niente `filter: drop-shadow`. Contenuti SOLO in `src/data.js` e `src/flash.js`. Foto Higgsfield in
`public/assets/img/`, prompt in `CREDITS.md`. Leggi `ago-e-carta/README.md` prima di toccarlo. Font Grenze
Gotisch + Grenze. Progetto Vercel `apex-demo-ago-e-carta` (root `ago-e-carta`), online su
ago-e-carta.vercel.app. Disclaimer "Attività non reale", `noindex`. Fa parte del rifacimento dei 5 demo
(ordine: Ago & Carta, Colata, Stanza 17, Diottria, Marengo): ogni sito ha un'ossatura diversa.

## Colata (`colata/`)

Demo per il portfolio, rifatta il 30/12/2026: gelateria inventata ad Alessandria (Via dei Guasco 18). "Banco bianco":
pagina verticale normale, fondo latte, il colore arriva solo dal gelato più una fascia fragola e una pistacchio piatte.
Apertura col nome enorme e il cono a tre gusti ritagliato che finisce nella sezione sotto, 18 vaschette in fila
(`scroll-snap`), filtri allergeni, coppetta con fisica vera (matter.js), ordine vaschette in 4 passi con .ics. Vite +
GSAP. Contenuti SOLO in `src/data.js`; `src/pagina.js` scrive l'HTML nel build. Font Modak (solo parole grandi) + Chivo.
Colori: latte #FFFBF3, cioccolato #2E1B14, fragola #EE5A6F, pistacchio #9DB05C. Ritagli in
`public/assets/img/ritagli/` (`CREDITS.md`). Leggi `colata/README.md` prima di toccarlo. Tolti: bancone di lato, titoli
che colano in WebGL, barra a pillole, "Salta l'esperienza". Niente sfumature né `filter: drop-shadow` sulle vaschette.
Disclaimer "Attività non reale", `noindex`. Progetto Vercel `apex-demo-colata` (root `colata`, senza collegamento
GitHub: si pubblica con `create_deployment` + gitSource), dominio colata-gelato.vercel.app.

## Stanza 17 (`stanza-17/`)

Demo per il portfolio, rifatta a dicembre 2026: escape room inventata ad Alessandria (Via dei Mercanti 17). "La
stanza è il sito": panorama buio esplorato in orizzontale con una torcia WebGL (`src/torch.js`), gli oggetti
(fascicolo, orologio, mappa, schedario, porta) aprono i contenuti, la porta si apre con 3 prove (lucchetto 7319,
cifrario con spostamento 17, chiave nascosta) o con "salta"; dietro c'è la prenotazione in 5 passi con .ics.
Contenuti SOLO in `src/data.js`. Font Courier Prime + Special Elite. Leggi `stanza-17/README.md`. Progetto Vercel
`apex-demo-stanza-17` (root `stanza-17`, senza collegamento GitHub), dominio stanza-17.vercel.app.

## Diottria (`diottria/`)

Demo per il portfolio, rifatta il 30/12/2026 come "banco di prova": ottica inventata ad Alessandria (Via Milano 41).
Pagina verticale normale (tolti rivista orizzontale, Lenis, lente WebGL, suono, indice ottotipico): l'h1 è il nome
"diottria" enorme con il volto ritagliato davanti (niente slogan; in testata solo la sigla "d"), montature ritagliate
su campi di colore pieni, lente di prova leggera sul volto (due immagini e `transform`, mai `filter` animato, `touch-action:
pan-y`), prova montature su ritratto, cinque fasce collezione, esame, lenti, gioco "Quanto vedi?",
prenotazione con .ics. Contenuti SOLO in `src/data.js`; l'HTML lo scrive `vite.config.js` da `src/pagine.js` (si legge
anche senza script). Font League Spartan (titoli minuscoli) + Instrument Sans. Colori: crema #F5EEDD, tartaruga
#2C190F, ambra #E79A2B (azioni), celeste #BFE5EC. Leggi `diottria/README.md`. Progetto Vercel
`apex-demo-ottica-diottria` (root `diottria`), dominio diottria.vercel.app.

## Autoscuola Ravera (`marengo/`)

Demo per il portfolio: autoscuola inventata ad Alessandria (Spalto Marengo 52, titolare Gianni Ravera; fino al 30/12/2026
si chiamava Autoscuola Marengo: cartella, slug e progetto Vercel tengono il nome vecchio). Rifatta come "il foglio rosa":
il titolo è il nome, accanto il prezzo della patente B enorme (dai dati), auto ritagliata e tre coni; poi patenti e prezzi
in una tabella sola, 7 tappe con i coni, quiz, teoria, istruttori senza volti, genitori, dove siamo, iscrizione in 5 passi
in pagina (codice AR-AAAA-NNNN, .ics). Titoli di sezione corti ("Le tappe", "Quiz", "Istruttori"). Vite + GSAP; l'HTML
nasce al build da `src/render.js`. Contenuti SOLO in `src/data.js`. Font Bowlby One + Rubik. Colori: rosa #F9C9D4 e
#FDE6EB, asfalto #1B1B1E, arancio #FF5A12 solo azioni (testo nero). Tolti e da non rimettere: strada 3D (three.js),
home "segnaletica", Overpass, loader. Leggi `marengo/README.md`. Progetto Vercel `apex-demo-marengo` (root `marengo`,
senza collegamento GitHub), dominio autoscuola-ravera.vercel.app.

## Solco (`solco/`)

Demo per il portfolio: negozio di dischi usati e ristampe inventato ad Alessandria (Via Faà di Bruno 27, 1.200
dischi, 84 online in 6 cassette-genere). "Frugare nella cassetta": niente griglia, una cassetta di legno in CSS 3D
di 3/4; i dischi si sfogliano trascinando (InertiaPlugin), con la rotella o le frecce e si appoggiano al bordo
mostrando il retro; di lato si cambia cassetta con rimbalzo. Il disco si "tira fuori": busta in primo piano,
vinile che esce e gira su un giradischi vero ritagliato, braccio che si appoggia, estratto finto generato con Web Audio
(`src/audio.js`, mai musica reale). Copertine originali disegnate su canvas (`src/covers.js`), artisti e titoli
inventati. Carrello, desideri, avvisami, cassa finta (spedizione 8 €, gratis sopra 70 €, ritiro in negozio).
Vite + GSAP, niente database (localStorage `solco-demo`). Leggi `solco/README.md` prima di toccarlo. Contenuti
SOLO in `src/data.js`. Rifatta il 31/12/2026: bancone di legno chiaro (foto `banco-*`) al posto del nero, cassetta grande
al centro, giradischi, vinile, braccio e cuffie ritagliati, un tasto principale "Tira fuori e ascolta". Font SOLO
Darker Grotesque e Space Mono (questo solo per prezzi, sigle, codici, tempi). Colori: legno #E3C79B, cartone, busta
#FBF6EA, inchiostro #17140F, arancio #EE6C2C solo sul tasto principale (testo nero sopra). Vietati: sfocature, scritte
fantasma, cursore finto, maiuscolo ovunque. Foto Higgsfield in `public/assets/img/`
(`CREDITS.md`). Disclaimer "Attività non reale", `noindex`. Progetto Vercel `solco` (root directory `solco`, senza collegamento GitHub), online su solco-vinili.vercel.app.

## Nebbia · Profumi d'Alessandria (`nebbia/`)

Demo per il portfolio: casa di profumi inventata ad Alessandria (Via San Lorenzo 21), sei profumi (Prima Nebbia,
Cittadella, Argine, Feltro, Sabato, Brina). "Organo del profumiere" (scartata da Alex la versione a colonna unica con
tasti a pillola), aspetto rifatto il 31/12/2026: banco di legno miele con sole basso, profumo scelto con nome, materia
prima ritagliata, prezzo e un solo tasto; sei flaconi di vetro con ombra colorata; 48 boccette su tre gradini (testa,
cuore, fondo; dati in `src/data/materie.ts`, geometria in `src/lib/organo.ts`: `disponiStretto` per il telefono, senza
scorrimento laterale); cassetti di legno (Componi l'accordo con `src/lib/accordo.ts`, Campioni, Regalo, Prova, Bottega)
e la formula che scorre da destra (route group `(banco)`). Ombre e ritagli con `scripts/ombre.py`. Tasti = cartellini
col foro (`.tag`), mai pillole. Velo di nebbia WebGL1 a mano (`src/lib/nebbia-motore.ts`). Next.js 16 + GSAP + Lenis +
zustand (localStorage `nebbia-demo`). Leggi `nebbia/README.md` prima di toccarlo. Testi e prezzi SOLO in `src/data/`,
importi in centesimi, test con `npm test`. Font SOLO Italiana, Alegreya Sans (testi) e Fragment Mono (solo prezzi e
tabelle). Colori: miele #CF9C5B, legno #B57F3E, carta #FBF3E3, inchiostro #24170F, ruggine #8C3F1E solo carrello e
cassa. Immagini Higgsfield (`CREDITS.md`). Disclaimer "Attività non reale", `noindex`. Progetto Vercel
`apex-demo-nebbia` (root `nebbia`), online su nebbia-profumi.vercel.app.

## Forno Alba (`forno-alba/`)

Demo per il portfolio, rifatta il 30/12/2026: panificio a legna inventato ad Alessandria (Via Trotti 34). "Il colore
della pagina è il cielo di quell'ora": si va dalle 7 del mattino alle 7 del giorno dopo, fondi in tinta piatta (alba,
farina, mezzogiorno, merenda, sera, notte), orologio nella testata che segue lo scroll e apre il menu a fasce
(`?ora=11:00` per aprire a un'ora). Apertura con la pagnotta ritagliata enorme e "Preordina il pane"; focaccia che si
taglia sul righello; la stessa foto del laboratorio alle 3, 4:30 e 7. Preordine con cestino fisico (matter.js), codice
ALBA-XXXX e .ics; panettone e colomba solo il sabato in stagione. Vite + GSAP, scorrimento nativo; l'HTML nasce nel
build da `src/scene.js`. Contenuti SOLO in `src/data.js`. Font SOLO Vollkorn 900 e Commissioner. Colori: alba #C6D9E4,
farina #F8F7F2, mezzogiorno #96C6DF, merenda #F4C9AC, sera #37456A, notte #11141C, brace #F0592F solo azioni. Tolti:
fondo WebGL, Lenis, quadrante, corsivi colorati. Leggi `forno-alba/README.md`. Ritagli in `CREDITS.md`. Progetto Vercel
`forno-alba` (root `forno-alba`, senza collegamento GitHub), dominio forno-alba-panificio.vercel.app. Disclaimer
"Attività non reale", `noindex`.

## Palazzo Gaia (`palazzo-gaia/`)

Demo per il portfolio: boutique hotel inventato ad Alessandria (Via Plana 21, palazzo del 1871, 12 camere). Rifatta il
30/12/2026 come "la facciata è il menu": palazzo giallo ritagliato intero, ogni fila di finestre porta al suo piano col prezzo
accanto; poi suite, affrescate, classiche a righe, colazione, mansarda, dove siamo, con chiavi numerate (`Chiave.tsx`, numero
in testo vero), limone, vassoio, poltrona e valigia ritagliati. Home in HTML statico (`page.tsx`, `home.css`), ascensore ridotto a
quattro tasti (`Piani.tsx`, solo computer). Pagine `/camere/[slug]` e motore `/prenota` (`components/ricevimento/`) invariati:
prezzi per notte, tariffe Flessibile / Non rimborsabile −12%, extra, tassa di soggiorno a parte, codice e .ics; la disponibilità
cambia davvero (zustand + localStorage `palazzo-gaia-demo`). Contenuti SOLO in `palazzo-gaia/data/`, calcoli in `src/lib/prezzi.ts`
e `disponibilita.ts` con test (`npm test`). Font SOLO Cormorant Garamond e Jost. Colori: giallo #E2B45C, verde persiana #2C4636,
bianco #FBF8F1, ferro #22201E. Tolti: cabina con cancello, quadrante, cursore a chiave, battenti, suono, loader, Lenis. Foto e
ritagli Higgsfield (`CREDITS.md`). Leggi `palazzo-gaia/README.md` prima di toccarlo. Disclaimer "Attività non reale", `noindex`
salvo `INDICIZZA=1`. Progetto Vercel `apex-demo-palazzo-gaia` (root directory `palazzo-gaia`).

## Cinema Moderno (`cinema-moderno/`)

Demo per il portfolio: sala d'essai inventata ad Alessandria (Via Trotti 27, 180 poltrone, dal 1938). Rifatta il
31/12/2026 come "cartellone del cinema" (tolta la versione a rulli con proiettore WebGL): la prima schermata è lo
schermo con gli orari di stasera e dei prossimi giorni, dietro una fila di poltrone ritagliate, un solo tasto "Scegli il
posto". Poi cartellone con le locandine di carta, programma sotto la pellicola, rassegne, cineforum con tessera socio,
prezzi, sala. Scorrimento normale, pagina leggibile senza script. Prenotazione: pianta 12×15 con corridoio e 4 posti
carrozzina, "vista dal posto", biglietto con QR finto e .ics, tessera 10 ingressi. Next.js 16 + GSAP solo nella
prenotazione, CSS puro, niente Lenis, niente database (localStorage). Leggi `cinema-moderno/README.md` prima di
toccarlo. Contenuti SOLO in `cinema-moderno/data/`, test con `npm test`. Font: Antonio (titoli), Work Sans (testi),
Azeret Mono solo per orari e codici. Colori: nero #0B0A09, velluto #4A0F14, bianco schermo #F2EFE8, muro #E3DDCF.
Film e locandine inventati; immagini Higgsfield (`CREDITS.md`). Disclaimer "Attività non reale", `noindex`.
Progetto Vercel `apex-demo-cinema-moderno` (root directory `cinema-moderno`).

## Tempo Perso (`tempo-perso/`)

Demo per il portfolio: orologeria di famiglia inventata ad Alessandria (Via San Lorenzo 27, famiglia Rossetti dal
1962) con cinque orologi meccanici in vendita (Nebbia, Tanaro, Bormida, Cittadella, Marengo, 890–2.400 €) e
revisione. "Dentro il movimento": la home è un palco fisso, lo scroll è la corona e la camera entra nel movimento
ruota dopo ruota (livelli e fermate in `src/components/home/scena.ts`, rapporti veri in `src/lib/treno.ts` con test).
Next.js 16 + GSAP + Lenis, three.js solo per la vista 360° (lazy). Niente database: carrello, ordine e revisione in
localStorage, .ics veri, codici TP-XXXX / TP-R-XXXX, pratica di esempio TP-R-0418. Leggi `tempo-perso/README.md`
prima di toccarlo. Dati SOLO in `tempo-perso/data/`. Font SOLO Gilda Display e Sometype Mono. Colori SOLO ottone
#B9A27A, acciaio #8D9096, nero #121314, avorio #F1ECE2. Foto Higgsfield (prompt in `CREDITS.md`), ogni immagine ha
una versione `-m` (e `-xs` per le teste) per il telefono. Disclaimer "Attività non reale", `noindex` salvo
`NEXT_PUBLIC_INDICIZZA=1`. Progetto Vercel `apex-demo-tempo-perso` (root directory `tempo-perso`), online su apex-demo-tempo-perso.vercel.app, nel portfolio (slug `tempo`).

## GRUCCIA – Maison (`gruccia/`)

Demo per il portfolio: boutique di lusso inventata in Corso Roma 112 ad Alessandria (linea d'atelier da sette
laboratori inventati, 18 capi 690–9.800 €, shopping privato e sartoria). Rifatta il 30/12/2026 come "campagna in
studio": fondale rosso pieno, due figure intere ritagliate davanti a GRUCCIA enorme, poi i capi appesi a una stanga
d'ottone che attraversa la pagina (`Stanga.tsx`, tre fondali: avorio, tortora, rosso), il Marengo da vicino, il nome e i
laboratori, la scatola, la boutique. Scartati: specchio a tre ante e versione di Natale. Alex voleva "una copia di
Gucci": NON si copiano maison vere. Scorrimento nativo (niente Lenis, niente cursore finto), GSAP solo in scheda, cassa
e appuntamento. Cassa in 3 passi con apertura della scatola, appuntamenti con .ics.
Next.js 16, niente database (localStorage `gruccia-demo`). Leggi `gruccia/README.md` prima di toccarlo. Dati SOLO
in `gruccia/data/` (home in `inverno.ts`), test con `npm test`. Font SOLO Bodoni Moda e Schibsted Grotesk. Colori:
rosso #9A1A1F (testo avorio sopra), avorio #F4F1EA, nero #0F0F0E, tortora #BFB5A7, ottone solo stanga e ganci.
Foto Higgsfield (`CREDITS.md`), ritagli in `public/img/ritagli/`. Disclaimer "Attività e collezione non
reali", `noindex`. Progetto Vercel `apex-demo-gruccia` (root directory `gruccia`), nel portfolio (slug `gruccia`).

## Ghilardi Viaggi (`ghilardi-viaggi/`)

Demo per il portfolio: agenzia di viaggi inventata ad Alessandria (piazza Garibaldi 31, dal 1986; consulenti Laura
Ghilardi, Stefano Ricci, Martina Bosio). "Il sito è il passaporto": copertina in tela bordeaux con il nome in oro che si
apre (R3F, scena in `src/components/scena/`), 18 pagine HTML posate sopra la carta 3D (`src/lib/misure.ts`), doppia
pagina sul computer e pagina singola con swipe e frecce sul telefono, 8 linguette come indice, 8 destinazioni come
timbri che aprono il viaggio nella pagina accanto, preventivo in 5 passi + contatti, appuntamento con .ics, lista nozze
a quote. Macchina del libro in `src/lib/libro.ts`; durante il volo la scena usa le istantanee in
`public/istantanee/` (rifarle con `node scripts/istantanee.cjs` dopo ogni modifica visibile a una pagina).
Fallback statico (`?statico=1`, niente WebGL, movimento ridotto) e pagine in colonna con zoom forte. Niente database:
localStorage `ghilardi-viaggi-demo`. Leggi `ghilardi-viaggi/README.md` prima di toccarlo. Contenuti SOLO in
`ghilardi-viaggi/data/`, test con `npm test`. Font SOLO Petrona, Cutive Mono e Stardos Stencil (solo timbri).
Colori: carta #EFEBE2, blu #1F3557, bordeaux #5C1F24, oro #B49654, feltro #0F131A. Foto solo Pexels con un preset
unico (`CREDITS.md`). Disclaimer "Sito dimostrativo realizzato da Apex Media. Attività, persone e prodotti non reali.",
`noindex`. Progetto Vercel `apex-demo-ghilardi-viaggi` (root directory `ghilardi-viaggi`).

## Essenza CRM (`essenza-crm/`)

Gestionale clienti per un cliente vero: Essenza d'Oriente, centro benessere ad Alessandria (titolare Jenny, legge
solo il cinese). PWA bilingue cinese semplificato + italiano (modalità 中+IT, 中文, IT per utente). Next.js 15 +
Tailwind 4 + Drizzle su Neon (Frankfurt) + Better Auth con passkey + Vercel Blob + next-intl. Leggi
`essenza-crm/README.md` prima di toccarlo. Testi SOLO in `messages/zh-CN.json` e `messages/it-IT.json` (stesse
chiavi, controllo con `npm run check:i18n`). Senza `DATABASE_URL` gira in modalità demo (PGlite in memoria, dati
di prova); i dati di prova non vanno MAI in produzione. Colori: pino #1F3D2E, crema #F7F4EE, inchiostro #1C1B19,
ottone #A8874F. Vietati: gradienti viola-blu, glassmorfismo, emoji, frasi da marketing. Messaggi WhatsApp solo
link wa.me, sempre in italiano, promozioni solo con consenso. Test: `npm run build && npm run test:e2e`.
Progetto Vercel `essenza-crm` (root directory `essenza-crm`, regione fra1), online su essenza-crm-eight.vercel.app.
Tasti a pillola (`rounded-full`) ovunque; tasto "+" unico per aggiungere (`shell/QuickAdd.tsx`); pagina
`/compleanni` con regalo per anno (tabella `birthday_gifts`); guida in app `/guida` con testi in `src/content/guida.ts`.
Appuntamenti `/appuntamenti` (tabella `appointments`, "È arrivata" → Registra visita già compilata) e Messaggi WhatsApp
pronti `/messaggi` (promemoria di domani, compleanni, clienti fedeli che non tornano, da richiamare, pacchetti quasi
finiti/in scadenza, buoni, grazie; "già mandato" in `message_log`). Barra del telefono: Home, Appuntamenti, +, Clienti,
Altro. In produzione senza database l'app NON parte (avviso "database non collegato"): mai dati di prova.

## Demo del portfolio: skill `portfolio-persona`

Prima di rifare o creare un sito demo leggi `.claude/skills/portfolio-persona/SKILL.md` (regole anti-slop, ritagli
veri con ombra, verifiche, pubblicazione) e la tabella in `audit.md` lì accanto: due demo non possono avere la stessa
apertura, lo stesso font dei titoli, lo stesso fondo o lo stesso ordine delle sezioni. Script comuni in `scripts/`:
`ritaglia.py` (toglie lo sfondo e prepara l'ombra), `fotografa.cjs` (390 e 1440 con controlli), `portfolio.py`
(le tre immagini di `apex-media-site/public/work`). Nei deploy lo SHA è quello dell'ultimo commit che tocca la cartella.
