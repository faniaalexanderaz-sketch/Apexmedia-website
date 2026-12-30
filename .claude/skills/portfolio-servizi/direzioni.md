# Direzioni dei nove siti (dicembre 2026)

Fotografati tutti a 390x844 e 1440x900 prima di cominciare. Per ognuno: i 5 difetti peggiori e la
direzione nuova. Regola: due siti non hanno la stessa apertura, lo stesso font dei titoli o lo stesso
ordine delle sezioni.

## Tabella di controllo

| Sito | Idea | Apertura | Font titoli / testi | Colore che domina | Ritagli |
|---|---|---|---|---|---|
| farmacia-san-rocco | il banco della farmacia | ricerca + prodotti ed erbe sul banco | Gabarito / Albert Sans | bianco e verde croce, blocchi limone, rosa, cielo | confezioni, erbe, sacchetto |
| officina-bormida | il cartello del gommista | campo targa + gomma gigante | Barlow Condensed corsivo / Barlow | cemento chiaro, nero gomma, rosso minio | gomma, disco freno, auto, ricambi |
| studio-moro | luce di studio | persona in camice + primi posti liberi | Hedvig Letters Serif / Hedvig Letters Sans | bianco e cielo chiaro, inchiostro blu | persone, specchietto, strumenti |
| credito-cittadella | il confronto sul bancone | tabella di confronto dei prodotti | Funnel Display / Funnel Sans | notte, cinabro, zafferano (restano) | coppia, carte, chiavi, oggetti |
| tanaro-case | la bacheca delle chiavi | scegli la tua chiave | Wix Madefor Display / Wix Madefor Text | bianco, carbone, cobalto | chiavi, facciate di case |
| diottria | il banco di prova | volto con occhiali + lente leggera | League Spartan / Instrument Sans | crema acetato, tartaruga, ambra, celeste | volti, montature |
| marengo | il foglio rosa | prezzo della patente B + auto e coni | Anybody (larga) / Figtree | rosa foglio rosa, asfalto, arancio cono | auto, coni, segnali, scooter |
| tempo-perso | sul banco, vicinissimo | orologio enorme tagliato dal bordo + i cinque orologi | Besley / Mulish | acciaio chiaro, nero, blu brunito | orologi, ingranaggi |
| stanza-17 | un giallo | copertina gialla con disco rosso | Abril Fatface / Spectral | giallo, nero, rosso | chiave, lucchetto, lente, torcia |

Font: tutti su npm come `@fontsource/<nome>` (Anybody anche `@fontsource-variable/anybody`). Si
ospitano nel sito, niente chiamate a Google Fonts. In Next.js si può usare `next/font/local` con i file
woff2 presi dal pacchetto.

---

## 1. farmacia-san-rocco

**Difetti**
1. Crema, serif in corsivo, salvia e corallo: è la faccia standard dei siti fatti con l'AI.
2. Le confezioni sono disegni SVG: sembra una bozza, non un negozio con prodotti veri.
3. Ogni sezione è la stessa griglia di 4 card pastello identiche.
4. Etichettina maiuscola sopra ogni titolo ("OFFERTE DELLA SETTIMANA", "RITIRO IN FARMACIA", "IN FARMACIA")
   e striscia numerata 1-2-3-4 dei vantaggi.
5. Sul telefono la prima schermata ha tre azioni in gara (Carrello, Vedi le offerte, Tutto il negozio) e i
   prodotti si vedono solo scorrendo.

**Direzione: il banco della farmacia.** Negozio di quartiere vivace e ordinato: fondo bianco, verde
croce pieno, reparti a blocchi di colore diversi tra loro, prodotti ed erbe fotografati e ritagliati che
escono dai blocchi e passano sopra i titoli.
- Apertura: titolo corto e grande a sinistra (cosa vende + ritiro in 2 ore + via), **campo di ricerca
  grande come azione principale**, sotto i reparti come scorciatoie. Un gruppo di confezioni senza
  scritte (flacone ambrato, vasetto bianco, tubo, scatola) con rametti di camomilla e menta appoggiato
  sul bordo basso del blocco verde, che sconfina nella sezione dopo.
- Ordine: apertura → reparti come scaffale (ripiani, riquadri di misure diverse) → offerte della
  settimana (un prodotto grande + righe con cartellino del prezzo) → ritiro in 2 ore (sacchetto
  ritagliato) → servizi in farmacia (listino prenotabile) → classici del banco (elenco compatto) → il
  farmacista risponde → orari e mappa → domande → piede.
- Colori: bianco #FFFFFF, verde croce #0A8F4E, verde scuro #06402B, limone #FFE566, rosa #FFC9D6, cielo
  #C9E8FF, pomodoro #F2452D solo prezzi scontati, inchiostro #14201A.
- Firma: la croce a led della farmacia (puntini verdi, lampeggia a scatti come l'insegna, dice APERTA o
  CHIUSA con l'ora vera) al posto della croce a 5 quadrati; le confezioni che "si posano" sul banco al
  caricamento.
- Catalogo: le confezioni SVG restano nelle card del catalogo (32 prodotti non si rigenerano), ma card
  meno uguali: fondo bianco, cartellino del prezzo, niente pastello ovunque.
- Ritagli da fare (max 6): gruppo di confezioni senza scritte; flacone ambrato con contagocce; vasetto e
  tubo di crema bianchi; mazzetto di camomilla; menta ed eucalipto; sacchetto di carta della farmacia.

## 2. officina-bormida

**Difetti**
1. Il titolo racconta la famiglia; il preventivo è la terza cosa e sul telefono il campo targa non si vede.
2. Carta millimetrata, "TAV. 02/06", monospace ovunque: costume tecnico, etichettina su ogni blocco.
3. Nessuna auto o gomma vera: solo disegni al tratto e piccole foto in bianco e nero.
4. Ombre dure spostate sotto i blocchi gialli e blu.
5. Sul telefono due barre fisse, linguetta verticale "DEMO" e card tagliate: affollato, testi minuscoli.

**Direzione: il cartello del gommista.** Manifesto da officina: pezzi fotografati a colori, ritagliati
e grandissimi, titoli stretti in corsivo maiuscolo, prezzi enormi.
- Apertura: "Preventivo in 1 minuto" + via e città + **campo targa con il bottone Calcola** (porta al
  configuratore con la targa già scritta). Una gomma con cerchio enorme, tagliata dal bordo destro, che
  passa sopra il titolo.
- Ordine: apertura con targa → listino a righe grandi con il pezzo ritagliato accanto a ogni gruppo
  (disco e pinza per i freni, filtro e tanica per il tagliando, gomma per le gomme) → segui la tua auto
  (fascia nera con la pratica di esempio) → come lavoriamo (4 stazioni, è una sequenza vera) → officina
  dal 1962 (breve) → auto sostitutiva → orari e mappa → domande → piede.
- Colori: cemento #E7E5E0, bianco #FFFFFF, nero gomma #141414, rosso minio #E5431A (azioni, testo nero
  sopra). Niente giallo, niente carta millimetrata, niente ombre dure.
- Firma: la gomma che gira legata allo scroll (solo rotazione) e rotola dentro al caricamento.
- Ritagli da fare (max 6): gomma con cerchio di tre quarti; disco freno con pinza rossa; utilitaria
  generica di tre quarti SENZA stemmi; filtro olio e tanica senza scritte; chiave dinamometrica; pila di
  quattro gomme. Le foto in bianco e nero esistenti restano solo nella storia.

## 3. studio-moro

**Difetti**
1. Modello "clinica": fondo crema, macchia salvia dietro una foto arrotondata, bottoni corallo a pillola.
2. La foto dello studio è uno stock con una palma: non sembra Alessandria ed è sgranata.
3. Etichettina sopra ogni titolo, striscia di 3 icone, sezioni chiare e verde scuro alternate.
4. Pagina lunga 17.000-21.000 px, con una sezione buia quasi vuota per il dente: la prenotazione si perde.
5. Ritratti stock scompagnati attribuiti a dentisti con nome e cognome.

**Direzione: luce di studio.** Bianco, aria, blocchi cielo chiaro; persone in camice e strumenti
ritagliati grandi; la prenotazione è la prima cosa.
- Apertura: titolo sui prezzi chiari + **"Primo posto libero" con tre orari veri da toccare** (dall'agenda;
  il tocco apre la prenotazione già sull'orario) e il bottone "Prenota la prima visita" col prezzo. Una
  dentista in camice ritagliata che esce dal blocco cielo e passa dietro o sopra il titolo.
- Ordine: apertura con i posti liberi → prezzi e rate (calcolatore) → paura del dentista (igienista
  ritagliata) → trattamenti (elenco apribile) → le persone dello studio (elenco con nome, ruolo e giorni,
  SENZA volti attribuiti) → il dente in sezione (compatto, resta in lazy) → il percorso in 4 tappe →
  studio, orari e contatti → domande → piede. Obiettivo: meno di 9.000 px a 1440.
- Colori: bianco #FFFFFF, cielo #D6E9F8, cielo pieno #A9CFEE, inchiostro #12233A (bottoni e testo),
  burro #FFDF7A solo per "posto libero", testo secondario #44556B.
- Firma: gli orari liberi come gettoni nella prima schermata; strumenti (specchietto, sonda) ritagliati
  che attraversano i bordi tra le sezioni.
- Vietati come prima: prima/dopo, promesse di risultato, recensioni, sconti.
- Ritagli da fare (max 6): dentista donna in camice a mezzo busto; igienista con mascherina abbassata;
  dentista uomo di tre quarti; specchietto e sonda; lampada o poltrona; spazzolino e filo. Sempre "foto
  dimostrativa", mai collegati a un nome.

## 4. credito-cittadella

**Difetti**
1. L'apertura parla della filiale; i prodotti (il motivo della visita) sono più giù e non si confrontano.
2. Etichettina rossa maiuscola sopra ogni titolo.
3. Sul telefono la prima schermata è solo testo, con tre fasce in alto che mangiano 165 px e due azioni.
4. Elenchi di righe tutte uguali con freccia nel cerchio; stelle a filo come ornamento.
5. Bollini che galleggiano sulla foto ("0 €", "-0,30%"): numeri senza contesto.

**Direzione: il confronto sul bancone.** I prodotti affiancati subito, con oggetti e persone ritagliati.
I colori accesi voluti da Alex il 15/12 restano.
- Apertura: titolo che dice "confronta e scegli" + **tabella di confronto** (Conti | Carte | Prestiti e
  mutuo): due o tre colonne con le righe che contano prese da `data/prodotti.ts`, differenze in evidenza.
  Sul telefono si confrontano due prodotti alla volta, senza scorrimento laterale. Azione principale:
  "Prenota un appuntamento". La coppia ritagliata e le carte sbucano sopra la tabella.
- Ordine: apertura con confronto → cosa devi fare oggi (4 strade, fasce grandi diverse) → oggi in filiale
  (orari e coda) → mutuo: la rata in 10 secondi (chiavi ritagliate) → carte → filiale comoda per tutti →
  piede.
- Colori (restano): notte #12263F, cinabro #E8462A (testo #C2341B), rosso pieno #D23A1F, zafferano
  #FFC53D, sole #FFF1C7, pesca #FFE3D8, cielo #DFEAFF, avorio #F7F3EA. Mai il rosso di banche vere.
- Sicurezza: area clienti solo col bottone demo, MAI campi per password, PIN, carte o IBAN, nessuna
  chiamata di rete in uscita, filigrana DEMO, banner demo sempre visibile (su telefono una riga sola).
- Ritagli (max 6, `coppia.webp` c'è già): carta senza numeri né loghi in due colori; chiavi di casa con
  portachiavi di legno; signora sui 70 anni sorridente; salvadanaio di terracotta; biglietto della coda
  senza scritte.

## 5. tanaro-case

**Difetti**
1. L'ingresso è un elenco di card uguali e una planimetria qualsiasi: niente dice "agenzia immobiliare".
2. Testi piccoli e chiari (12-13 px grigio su beige): si legge male, soprattutto sul telefono.
3. Petrolio, beige e serif: aspetto generico.
4. Ritratti stock scompagnati per gli agenti.
5. Nel gestionale tabelle fitte, poca gerarchia, numeri che non spiccano.

**Direzione: la bacheca delle chiavi.** L'ingresso è la bacheca dell'agenzia: ogni agente è una chiave
con la targhetta del suo colore; sotto, una fila di facciate ritagliate.
- Apertura: "Chi sei oggi?" + **quattro chiavi con targhetta** (nome, ruolo, visite di oggi) da toccare.
  Case ritagliate in fila in basso, un cartello VENDESI fatto in HTML.
- Gestionale più leggibile: testo base 16 px, nero su bianco, righe alte almeno 48 px, cifre tabellari
  grandi, meno grigi, una sola azione piena per schermata, barra in basso sul telefono con 5 voci.
- Colori: bianco #FFFFFF, nebbia #F3F4F6, carbone #17181A, cobalto #2346E8 (azioni); verde, ambra e rosso
  solo stati. Colori degli agenti: niente viola (cambiare Marco), sempre distinguibili da chi è daltonico.
- Ritagli (max 6): chiave con targhetta bianca vuota (il colore lo mette il CSS); tre facciate (palazzina
  ocra con persiane verdi, villetta, condominio anni '60); mazzo di chiavi con portachiavi a casetta.
- Dati sempre da `src/lib/repo/`, test del match intatti.

## 6. diottria

**Difetti**
1. Sul telefono la prima cosa che si vede è una foto sfocata con un cerchio: non si capisce che è un'ottica.
2. Rivista in orizzontale agganciata allo scroll: 13.800 px, difficile da girare, prenotazione lontana.
3. Maiuscole strette ovunque e tre riquadri di numeri sopra la foto.
4. In testata tre bottoni di servizio (Lente, Suono, Indice) e nessuna azione per il cliente.
5. Lente in WebGL pesante per un effetto solo.

**Direzione: il banco di prova.** Pagina verticale normale. Volti e montature ritagliati su campi di
colore pieni; la lente resta ma fatta con due immagini e `transform` (niente WebGL).
- Apertura: titolo minuscolo e pieno ("occhiali scelti uno per uno" + esame in 30 minuti) + **"Prenota
  l'esame della vista"**. Un volto con occhiali ritagliato grande; una lente tonda che segue il dito o il
  puntatore e mostra nitido quello che fuori è morbido.
- Ordine: apertura → prova le montature (resta) → collezioni (montature ritagliate grandi, fasce di
  misure diverse) → esame della vista → lenti → gioco "Quanto vedi?" → negozio e laboratorio → prenota →
  dove siamo e orari → piede.
- Colori: crema acetato #F5EEDD, tartaruga #2C190F, ambra #E79A2B, celeste lente #BFE5EC.
- Si toglie: scorrimento orizzontale, Lenis, `lente.js` WebGL, suono.
- Ritagli (max 6): i ritratti esistenti scontornati; tre montature di fronte (tartaruga tonda, nera
  squadrata, metallo sottile); se serve un secondo volto.

## 7. marengo

**Difetti**
1. Online il sito parte ancora nella strada 3D, che Alex non vuole.
2. La prima schermata ("Si guida.") non dice né patenti né prezzi.
3. L'aspetto low-poly sembra un giocattolo, non una scuola.
4. Volante, navigatore e pedale coprono lo schermo del telefono.
5. I contenuti stanno chiusi nei pannelli.

**Direzione: il foglio rosa.** Il permesso per esercitarsi in Italia si chiama foglio rosa: fondo rosa
carta, blocchi asfalto, arancio dei coni. Auto, coni e segnali fotografati e ritagliati.
- Apertura: **prezzo della patente B dai dati** scritto enorme + cosa comprende + "Iscriviti". Un'auto
  da scuola guida ritagliata che entra dal basso con tre coni davanti.
- Ordine: apertura col prezzo → patenti e prezzi (tabella chiara, cosa è compreso) → la strada per la
  patente (7 tappe vere, coni come segnaposto) → quiz → orari e argomento di oggi → istruttori (nomi,
  senza volti attribuiti) → per i genitori → dove siamo → iscrizione in 5 passi → piede.
- Colori: rosa #F9C9D4, rosa chiaro #FDE6EB, asfalto #1B1B1E, arancio cono #FF5A12 (azioni, testo nero
  sopra), bianco.
- Si toglie: la strada 3D (`strada.html`, three.js) anche dal piede.
- Ritagli (max 6): utilitaria generica senza stemmi; tre coni; segnale di stop su palo; scooter; casco;
  chiave dell'auto.

## 8. tempo-perso

**Difetti**
1. Nero, ottone e serif: lusso di maniera; micro-etichette monospace maiuscole dappertutto.
2. Per vedere i prodotti bisogna attraversare un palco fissato di 10.000 px: comprare è lento.
3. Ingranaggi sfocati sullo sfondo: effetto fangoso.
4. Sul telefono i due bottoni finiscono sotto la barra in basso; scorciatoie [N][R][C] come decorazione.
5. In home si vede un solo orologio: gli altri quattro no.

**Direzione: sul banco, vicinissimo.** Chiaro, color acciaio. Orologi e ingranaggi ritagliati così
vicini da essere tagliati dai bordi. I cinque orologi subito, con prezzo e "Aggiungi al carrello".
- Apertura: titolo (cinque orologi meccanici, da 890 €) + **"Scegli il tuo orologio"**; un orologio
  enorme tagliato dal bordo destro, ingranaggi che spuntano dal basso sopra la sezione dopo.
- Ordine: apertura → i cinque orologi (righe grandi di misure alterne, prezzo e acquisto diretto) →
  dentro il movimento (breve, tre ruote con i dati veri di `lib/treno.ts`, non fissato) → revisione →
  la bottega dal 1962 → contatti e orari → piede.
- Colori: acciaio chiaro #E4E6E8, bianco #FAFAFA, nero #101113, blu brunito #1F3C88 (azioni), ottone
  #A8894E solo dettagli.
- Le altre pagine (collezione, scheda, carrello, cassa, revisione) passano al tema chiaro dai token.
- Firma: le ruote ritagliate che girano con lo scroll, ognuna col suo rapporto vero.
- Ritagli: le foto degli orologi e delle ruote ci sono già (controllare `public/`); scontornare quelle,
  generare solo se manca qualcosa.

## 9. stanza-17

**Difetti**
1. Tutto buio: in 3 secondi non si capisce che è un'escape room da prenotare; niente prezzo, niente "Prenota".
2. La prenotazione è dietro una porta con tre enigmi (o "salta").
3. Sul telefono etichette tagliate e contenuti minuscoli.
4. Niente scroll verticale: navigazione insolita.
5. Font da macchina da scrivere e mirini: costume; testi a basso contrasto.

**Direzione: un giallo.** In Italia il mistero si chiama "giallo": copertina gialla, disco rosso,
titolo nero grasso. Disegno originale, nessun marchio editoriale copiato. Pagina verticale, prenotazione
sempre a portata.
- Apertura: copertina gialla a tutto schermo, "Stanza 17" enorme, riga con durata, persone e prezzo dai
  dati, **"Prenota la stanza"**. Nel disco rosso un oggetto ritagliato (chiave o lucchetto) che esce dal
  disco. Barra "Prenota" sempre visibile (in basso sul telefono).
- Ordine: copertina → le stanze come capitoli (oggetti ritagliati, difficoltà, prezzo) → come funziona
  (60 minuti) → un indizio gratis (il lucchetto e il cifrario come gioco facoltativo) → la stanza al buio
  (foto esistente con una torcia fatta in CSS, solo transform) → gruppi → regole e domande → dove siamo →
  prenotazione in 5 passi nella pagina → piede.
- Colori: giallo #FFD21A, nero #121212, rosso #D7261E, carta #FBF6E6.
- Si toglie: stanza panoramica come navigazione, `torch.js` WebGL, porta con enigmi obbligatori.
- Ritagli (max 6): chiave antica; lucchetto con catena; lente d'ingrandimento; torcia; orologio da
  tavolo; busta con ceralacca.
