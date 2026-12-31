# Direzioni degli otto siti (30 dicembre 2026)

Fotografati tutti a 390×844 e 1440×900 prima di cominciare. Difetti comuni: etichettina sopra ogni
titolo, titoli con mezza frase in corsivo colorato, schermi interi vuoti nelle sezioni agganciate,
nessuna foto del prodotto grande, due o tre tasti nella prima schermata. Forno Zingarelli e Vetro
avevano lo stesso font dei titoli (Anton); Cascina, Forno Alba e Palazzo Gaia la stessa ricetta
"fondo crema o nero + serif elegante + parola in corsivo".

Regola tra i siti: **nessuna apertura uguale, nessun font dei titoli uguale, nessun ordine delle
sezioni uguale, nessun fondo principale uguale.**

| Sito | Font titoli | Font testi | Fondo principale | Apertura |
|---|---|---|---|---|
| forno-zingarelli | Bevan (slab da insegna) | Libre Franklin | bianco farina + rosso pomodoro | pizza vera enorme che esce a destra e in basso |
| vetro-bar | Krona One (largo, maiuscolo) | Albert Sans | giorno: verde vetro chiaro · notte: verde bottiglia scuro | un bicchiere al centro che cambia con l'interruttore |
| tondo | Barlow Condensed 800 corsivo | Onest | giallo segnale + nero + cartone | si ordina subito: pizza dall'alto con prezzo e tasto |
| cascina-valbrina | Marcellus (maiuscole incise) | Switzer | un colore pieno per ogni vino | sei bottiglie in fila, grappolo sopra il titolo |
| colata | Modak (grasso, colante) | Chivo | bianco latte, colore solo dal gelato | cono gigante che cola nella sezione sotto |
| forno-alba | Vollkorn 900 | Commissioner | il cielo dell'ora: celeste alba, farina, azzurro, pesca, blu sera, notte | pagnotta tagliata dal bordo, crosta a tutto schermo |
| banco-galimberti | Figtree 800 | Figtree + Spline Sans Mono | carta da banco bianca + rosso affettatrice | salumi e formaggi visti dall'alto attorno ai due ingressi, cartellini coi prezzi |
| palazzo-gaia | Cormorant Garamond | Jost | giallo palazzo + verde persiana | facciata ritagliata intera: ogni fila di finestre porta al suo piano |

---

## 1. forno-zingarelli

Difetti: (1) pizza piccola e coperta da un timbro, titolo in due colori ammassato; (2) uno schermo
intero vuoto nella sezione dell'impasto; (3) menu in una cornice doppia con un tasto "+ Asporto"
sotto ogni pizza e nessuna foto di pizza; (4) adesivi disegnati (pomodoro, foglia) e foto storte con
lo scotch; (5) etichette mono sopra tutto e blocchi rosso/verde/arancio da bandiera.

Direzione "insegna di pizzeria": bianco farina `#FBF6EC`, rosso pomodoro `#CF2E1D` (blocchi e
titoli), nero forno `#1A1512`, crosta `#C8894A` solo filetti, basilico `#2E6B3B` pochissimo.
Titoli Bevan in minuscolo, grandi; testi Libre Franklin; prezzi in Libre Franklin tabellare.
Apertura: la margherita vera (ritaglio già pronto, vedi sotto) larga più dello schermo, che esce a
destra e in basso e gira piano con lo scorrimento; foglie di basilico, un pomodoro San Marzano
aperto e un pezzo di fior di latte ritagliati attorno e sopra il titolo. Titolo: "Pizza napoletana
a legna." + riga dei fatti (48 ore di impasto, 90 secondi di forno, Via Milano 41). Un tasto:
"Prenota un tavolo"; "Ordina da asporto" link di testo.
Ordine: apertura → menu (righe con prezzo, tre pizze di punta con ritaglio grande che attraversa
il bordo) → prenota il tavolo → impasto in tre tempi (foto del forno, senza pin vuoto) → Totò e
Carmela → dove e quando. Movimento: la pizza che ruota (scrub), ingredienti che si spostano di
pochi pixel; nient'altro.
Ritaglio pronto: `/tmp/claude-0/s/150720321921/scratchpad/rtest/pizza.png` (margherita dall'alto, 2048px).

## 2. vetro-bar

Difetti: (1) nero + fucsia + verde acido + foto viola: il locale notturno "da AI"; (2) stesso
font di Forno Zingarelli; (3) schermi vuoti nella sezione dello spazio e a metà pagina; (4) il
giorno è solo la notte ricolorata, e da bere c'è un bicchiere disegnato a linee: nessun drink
vero; (5) serate in card tutte uguali, etichetta sopra ogni titolo, conto alla rovescia.

Direzione "vetro di bottiglia": il colore del marchio è il verde del vetro, e le due atmosfere
nascono da lì. Giorno: carta fredda `#EEF1EA`, verde vetro `#BFD9CB`, inchiostro `#15201B`,
arancio spritz `#F0641E` (azioni). Notte: verde bottiglia `#0B1F19`, vetro scuro `#12352B`, ambra
`#F2A93B` (azioni, testo scuro sopra), rosso bitter `#D8342A` piccolo, testo `#E9EFE6`. Niente
fucsia, niente verde acido, niente viola. Titoli Krona One maiuscolo (parole corte, corpo che si
adatta: mai una parola che esce dallo schermo), testi Albert Sans, orari in Albert Sans tabellare.
Apertura: un solo bicchiere ritagliato grande al centro su una riga d'orizzonte; di giorno un
cappuccino in tazza (con cornetto accanto), di notte un negroni con ghiaccio; l'interruttore
Giorno/Notte li scambia con una tendina (clip/transform) e cambia fondo, titolo, tasto. Giorno:
"Bar caffetteria in Via Vochieri" / tasto "Prenota un tavolo". Notte: "Venerdì e sabato si balla"
/ tasto "Mettiti in lista". Ritagli: tazza di cappuccino, cornetto, spritz, negroni, coppa da
cocktail, highball. Ordine giorno: apertura → cosa si beve e si mangia (listino a righe con i
ritagli in mezzo) → lo spazio (foto) → prenota → dove. Ordine notte: apertura → prossime serate
(elenco a righe, la prossima grande) → cocktail → tavoli e privé → regole e dove.
L'interruttore, `?modo=notte`, lista, tavoli, biglietto PNG e .ics restano come sono.

## 3. tondo

Difetti: (1) pizza disegnata in vettoriale: nessun cibo vero in tutto il sito; (2) arcobaleno di
blocchi pastello con bordi smerlati; (3) card uguali in carosello e pillole dappertutto; (4) uno
schermo blu vuoto e due azioni in apertura (cerchio rosso + "Scegli dal menu"); (5) la prima
schermata vende uno slogan, non una pizza con prezzo e tasto.

Direzione "corriere della pizza": giallo segnale `#FFCB1F`, nero `#141414`, cartone `#C9A26E`,
bianco carta `#FFFDF6`, pomodoro `#D93A22` solo dentro le foto e negli avvisi. Titoli Barlow
Condensed 800 corsivo maiuscolo (velocità), testi Onest, prezzi Onest tabellare grassetto.
Apertura = ordine: una pizza vera dall'alto enorme (metà schermo, tagliata dal bordo), nome,
prezzo, tasto nero "Aggiungi al cartone"; frecce o swipe passano alla pizza dopo (la pizza ruota e
cambia). Sotto, a filo, la barra "Ritiro alle 19:45" con il carrello. Poi: il menu completo a righe
fitte con "+" a destra → il cartone d'asporto ritagliato che si apre con dentro il riepilogo e il
configuratore ("Componi la tua") → consegna (CAP) → tessera 10 timbri → impasto 72 ore (breve) →
orari. Ritagli: 4 pizze vere dall'alto (stagionali), cartone chiuso dall'alto, cartone aperto.
Configuratore, cassa in 4 passi, fasce del forno, tracking, tessera, test: restano e si rivestono.

## 4. cascina-valbrina

Difetti: (1) la prima cosa è una soglia d'età vuota; (2) due schermi di carta vuota nella mappa,
pagina alta 16.000 px; (3) i vini sono foto di repertorio di calici in ristoranti e le bottiglie
sono francobolli; (4) crema + serif + mezza frase in corsivo + etichetta sopra ogni titolo;
(5) storia orizzontale in apertura con una foto minuscola e nessuna azione.

Direzione "etichette": ogni vino ha il suo colore pieno e la sua bottiglia enorme. Barbera
`#6B1422`, Barbera Superiore `#3A0D15`, Grignolino `#C8503F`, Dolcetto `#3B2A3A` (prugna scura,
piatta), Cortese `#D9C56A`, Metodo classico `#E7E0CC`; carta `#F4F0E6`, inchiostro `#161311`, verde
vigna `#3F5228` per visite e mappa. Titoli Marcellus maiuscolo con spaziatura larga, testi Switzer
(c'è già), annate e prezzi in Switzer tabellare. Niente corsivi nei titoli.
Soglia d'età: resta obbligatoria ma mostra già la fila di bottiglie dietro, in ombra.
Apertura: le sei bottiglie ritagliate in fila su una linea, alte quasi quanto lo schermo, il nome
CASCINA VALBRINA dietro e un grappolo di Barbera con una foglia che scende sopra il titolo; un
tasto "Compra il vino"; "Prenota una degustazione" link. Poi sei manifesti, uno per vino: fondo del
suo colore, bottiglia che attraversa il bordo della sezione, annata, due righe, prezzo, "Aggiungi".
Poi cassa da 6 → degustazioni (verde vigna, foto della cantina) → mappa incisa delle parcelle
(senza schermi vuoti) → come arrivare. Ritagli: 6 bottiglie (stessa forma di vetro per i rossi,
etichetta bianca vuota: il nome si scrive in HTML sopra l'etichetta), grappolo, foglia di vite.
"Bevi responsabilmente", cantina non reale, cassa, turni delle degustazioni, test: restano.

## 5. colata

Difetti: (1) marrone caramello sfumato con logo lucido che cola, e tutto il sito chiuso in uno
schermo solo con il tasto "Salta l'esperienza"; (2) barra a pillole con 8 voci, filtri a pillole,
tasto del suono: nessuna azione principale; (3) vaschette belle ma niente coni né coppette, e
nessun prezzo; (4) sul telefono il titolo copre il testo; (5) testo sopra sfumature.

Direzione "banco bianco": bianco latte `#FFFBF3`, cioccolato `#2E1B14` per il testo, e il colore
arriva solo dal gelato; una fascia fragola `#EE5A6F` e una pistacchio `#9DB05C` piatte. Titoli
Modak (solo parole grandi), sottotitoli Chivo 800, testi Chivo. Pagina normale che scorre in
verticale: via "Salta l'esperienza" e la barra a pillole.
Apertura: un cono vero gigante (tre gusti) al centro in basso, tagliato dal bordo, che continua
nella sezione sotto; COLATA dietro; "Gelato fatto ogni mattina in Via dei Guasco 18"; prezzo del
cono; tasto "Ordina una vaschetta". Poi: la vetrina delle 18 vaschette come fila che scorre da sola
(scroll-snap), col gusto che si apre → componi la coppetta (matter.js resta, con coppetta vera
ritagliata) → vaschette d'asporto in 4 passi (.ics) → torte → orari. Ritagli nuovi: cono a tre
gusti, coppetta di carta, cono rovesciato che cola, vaschetta d'asporto, cucchiaino/cialda.
Niente `filter: drop-shadow` sulle vaschette.

## 6. forno-alba

Difetti: (1) sul telefono l'apertura è rotta: titolo sotto la testata e testi uno sopra l'altro;
(2) a 1440 tutto il sito sta in una colonna a sinistra e il resto è nero; (3) nero + arancio +
serif con parola in corsivo arancio; (4) prodotti piccoli in riquadri uguali, pastiglia dell'ora
sopra ogni titolo; (5) due tasti in apertura più un terzo fisso che li ripete.

Direzione "giornata del forno, alla luce": l'idea dell'orologio resta (è la firma), ma il sito è
chiaro quando è giorno e scuro solo nelle ore di notte. Farina `#F4EEE2`, crosta `#7A4A22`, mollica
`#E8D3AE`, notte `#14110E`, brace `#D4542A` solo azioni. Titoli Vollkorn 900 (niente corsivo
colorato), testi Commissioner, ore in Commissioner tabellare.
Apertura: una pagnotta vera enorme tagliata dal bordo in basso, con la crosta vicinissima e la
farina sopra il titolo; orologio in alto; "Pane a legna in Via Trotti 34. Lo ordini oggi, lo
ritiri domani dalle 7." Un tasto: "Preordina il pane". A 1440 la composizione usa tutta la
larghezza. Ordine: apertura → adesso in forno → il pane (pagnotta, filone, grissini: ritagli
grandi, diversi tra loro) → focaccia al metro → merenda e dolci del sabato → preordine col cestino
→ bottega e orari → chiusura. Riusa i ritagli che ci sono (pagnotta, filone, grissini, focaccia,
crostata, brioche, panettone, colomba); nuovi: pagnotta a tutto campo dall'alto, primo piano della
crosta, sacco di farina/spolvero.

## 7. banco-galimberti

Difetti: (1) l'ingresso non dice niente della gastronomia: uno scontrino finto e due card uguali;
(2) metà schermo vuota; (3) due scelte alla pari, nessuna principale; (4) aspetto da SaaS qualsiasi
(blu, crema, card arrotondate, icone in riquadri); (5) dentro, schermate fitte dove non si capisce
subito il totale e l'azione.

Direzione "carta da banco": bianco carta `#FFFFFF` e `#F6F3EC`, inchiostro `#1B2340`, rosso
affettatrice `#C4122F` (azioni), verde incassato `#2F7A55`, giallo evidenziatore `#F7E37A`, quadretti
bianco-rossi da carta alimentare solo in una fascia. Titoli Figtree 800, numeri Spline Sans Mono.
Ingresso: tagliere visto dall'alto con prosciutto crudo affettato, un trancio di parmigiano, salame,
olive, grissini, ritagliati attorno e sopra il titolo "Il banco di Bottega Galimberti"; tasto
principale "Entra come titolare", "Entra come commessa" secondario; lo scontrino DEMO resta piccolo.
Gestionale più chiaro: in cassa il totale è il numero più grande dello schermo e "Incassa" è
l'unico tasto pieno; righe più alte, meno bordi, una cosa per riquadro; stati con parola + colore.
DEMO su ogni documento, ruoli, calcoli e test: intoccabili. Icone solo Phosphor.

## 8. palazzo-gaia

Difetti: (1) a 1440 l'85% dello schermo è beige vuoto: la cabina è una finestrella in alto a
sinistra; (2) le camere, cioè quello che si vende, sono nascoste dietro il meccanismo e non c'è un
prezzo; (3) tasti d'ottone sfumati, pesanti; (4) crema + serif come Cascina; (5) testi lunghi,
azione debole.

Direzione "il palazzo in facciata": giallo palazzo `#E2B45C`, verde persiana `#2C4636`, bianco
lenzuolo `#FBF8F1`, ferro `#22201E`, ottone `#8A6B34` solo le chiavi. Titoli Cormorant Garamond
(grande, leggero), testi Jost. L'ascensore resta come modo di salire tra i piani (la pulsantiera è
il menu), ma più piccolo e piatto, senza sfumature d'ottone.
Apertura: la facciata del palazzo ritagliata (cielo tolto) su fondo giallo, alta quanto lo schermo;
"Dodici camere in un palazzo del 1871, in centro ad Alessandria", "da XX € a notte" (prezzo vero
dai dati), un tasto "Scegli le date". Poi le camere protagoniste: ogni camera una foto grande a
tutta larghezza con la sua chiave ritagliata (portachiavi con il numero scritto in HTML), prezzo e
"Prenota questa camera", composizioni alternate; arredi ritagliati (poltrona, lampada, vassoio
della colazione) tra una camera e l'altra. Poi colazione in cortile → il palazzo e i piani
(ascensore) → dove. Motore di prenotazione, tariffe, tassa di soggiorno, test: restano.
