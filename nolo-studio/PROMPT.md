Costruisci da zero il sito di NOLO STUDIO, il mio nuovo brand: un piccolo studio (una mini agenzia di marketing) che vende siti web, landing page e app su misura con pagamento a rate. Rispondimi in italiano, in modo semplice: non sono uno sviluppatore e lavoro spesso dal telefono.

================================================
0. DOVE E COME
================================================
- Il sito va nella cartella nolo-studio/ di questo repo. Dentro ci sono già le foto (nolo-studio/public/img/) e questo file: tienili.
- Usa la stessa struttura di ybd-studio/: Next.js 16 + Tailwind 4 + GSAP. Prima leggi CLAUDE.md, ybd-studio/README.md e ybd-studio/AGENTS.md: questa versione di Next.js ha le guide in node_modules/next/dist/docs/.
- Non toccare apex-media-site/, ybd-studio/ né le altre cartelle dei clienti.
- Crea un progetto Vercel separato "nolo-studio" (root directory: nolo-studio) con lo stesso vercel.json di ybd-studio, così si ricostruisce solo quando cambia questa cartella.
- Metti TUTTI i prezzi, i pacchetti, i servizi, le FAQ e i testi dell'offerta in un solo file: src/lib/offerta.ts. Devo poter cambiare un prezzo in un punto solo.
- Alla fine aggiungi a CLAUDE.md una sezione "Nolo Studio (nolo-studio/)" come quella di YBD Studio, e scrivi nolo-studio/README.md con: dove sta cosa e le variabili su Vercel.

================================================
1. STILE: USA I 3 SCREENSHOT CHE TI ALLEGO
================================================
Gli screenshot sono di un altro sito (Direzione Uno). Prendi lo STILE, non il contenuto: niente testi, logo, foto o frasi copiate. Il risultato deve dare la stessa sensazione ma essere originale e nostro.

Cosa riprendere identico come sensazione:
- Fondo quasi nero #060405, con bagliori rossi sfumati (radial gradient) dietro titolo e foto, grana leggera e vignettatura.
- Rosso principale #E23B33 (pulsanti, parole chiave, bordi), rosso scuro #B82A24 per i gradienti dei pulsanti, testo bianco #FFFFFF, testo secondario grigio caldo #A9A3A3.
- Titoli ENORMI, pesantissimi, con interlinea stretta (circa 0.9) e lettere strette (letter-spacing negativo). Il titolo deve occupare quasi tutta la larghezza del telefono: è questo che lo fa sembrare fatto da un'agenzia e non da un'AI.
- Font: Archivo da Google Fonts, variabile, con asse larghezza (wdth) caricato via next/font.
  - Logo "NOLO" e numeri grandi: Archivo peso 900, larghezza 125 (molto largo), bianco con sfumatura argento leggera e alone rosso dietro.
  - Titolo principale: Archivo 900 in larghezza normale per le righe bianche; la parola in rosso in corsivo (Archivo Black Italic). Alcune righe in larghezza 125 come "come un film." negli screenshot: alterna larghezza normale e larga.
  - Etichette piccole sopra il logo e sotto ("STUDIO", "SITI WEB | LANDING PAGE | APP"): maiuscolo, rosso, spaziatura lettere molto larga (0.35em), con una linea rossa sottile ai lati.
  - Testi normali e interfaccia: Manrope 400/500/700. Le parole chiave nei paragrafi vanno in rosso, i grassetti in bianco.
- Parole in rosso con un leggero bagliore (text-shadow rosso morbido).
- Pulsante principale: pillola rossa piena larga quanto lo schermo, freccia a sinistra del testo, gradiente leggero dall'alto e ombra rossa. Pulsante secondario: pillola scura con bordo sottile e un'icona tonda con bordo rosso.
- Riquadro dei numeri: bordo rosso con bagliore, angoli molto arrotondati, 3 righe separate da linee sottili, numero grande rosso a sinistra (Archivo largo) ed etichetta maiuscola grigia a destra.
- Mobile first: progetta prima per 390px di larghezza, poi adatta al desktop (1440px), che deve essere altrettanto spettacolare, non solo la versione mobile allargata.

================================================
2. BARRA FISSA IN ALTO (sempre visibile)
================================================
- A sinistra: puntino rosso che pulsa + "2 su 5 posti liberi" e sotto, piccolo: "chiude tra 21g 08h".
- I posti e la scadenza devono essere VERI: i posti rimasti si leggono dalla variabile NEXT_PUBLIC_POSTI_LIBERI (e il totale da NEXT_PUBLIC_POSTI_TOTALI); il conto alla rovescia arriva alla fine del mese corrente, poi riparte. Mai un timer finto che si azzera a ogni visita.
- A destra: pulsante rosso "Prenota il tuo sito" + pulsante tondo con il menu (hamburger) che apre un menu a schermo intero.
- In basso su mobile: barra fissa con il pulsante rosso "Prenota il tuo sito" + pulsante tondo WhatsApp (numero da NEXT_PUBLIC_WHATSAPP). Compare dopo che l'utente ha superato il primo pulsante dell'hero.

================================================
3. HERO
================================================
Dall'alto in basso:
1) Etichetta rossa con linee ai lati: "S T U D I O"
2) Logo NOLO gigante (Archivo 900, larghezza 125), largo quanto lo schermo, argento-bianco con alone rosso. Crea anche il logo vero in src/components/Logo.tsx (SVG) e la favicon.
3) Etichetta rossa: "SITI WEB | LANDING PAGE | APP"
4) La foto dell'hero: public/img/hero-mobile.webp su telefono, public/img/hero-desktop.webp su computer (vedi punto 9). Il logo si sovrappone un po' alla parte alta della foto, la parte bassa sfuma nel nero sotto il titolo.
5) Una linea rossa sottile e corta sopra il titolo, come negli screenshot.
6) Titolo, una parola o due per riga:
   Il tuo sito,
   a rate        (rosso, corsivo)
   come uno      (larghezza 125)
   smartphone.   ("smartphone" rosso, larghezza 125)
7) Sottotitolo: "Sito, landing page o app su misura, online in 7 giorni. Parti con 50 €, poi da 27 € al mese per 12 mesi. Hosting, dominio, modifiche e assistenza sono dentro. Alla fine il sito è tuo." Con "online in 7 giorni", "50 €" e "il sito è tuo" in rosso.
8) Riquadro numeri (3 righe):
   50 €      | PER PARTIRE
   27 €/MESE | TUTTO INCLUSO
   12 MESI   | POI IL SITO È TUO
   I numeri entrano con un conteggio veloce quando il riquadro appare.
9) Paragrafo: "Una mini agenzia di marketing che fa solo una cosa: siti, landing e app che portano clienti. Design, testi, tecnica e assistenza sotto un'unica regia. Al costo di un abbonamento al telefono."
10) Pulsante rosso "Prenota il tuo sito" + pulsante secondario "Vedi i 3 pacchetti" (scorre ai prezzi).

Prepara anche 2 titoli alternativi in offerta.ts per un test A/B (es. "Un sito che vende. 27 € al mese." e "Il tuo sito online in 7 giorni. Il resto a rate.").

================================================
4. LE ALTRE SEZIONI (in quest'ordine)
================================================
A) IL PROBLEMA: "Un sito fatto bene costa 2.000-3.000 € subito. Tu non vuoi bloccare la cassa, e un sito fai-da-te non vende." Poi 3 frasi brevi sui problemi classici (sito vecchio che non porta contatti, agenzie care e lente, freelance che spariscono).

B) I 3 PACCHETTI (il cuore del sito). Interruttore in alto "A rate / Pago subito", attivo di default su "A rate". Sotto ogni prezzo a rate: "oppure X € subito e risparmi Y €".
   La scheda del mezzo (Crescita) è quella su cui deve cadere la scelta: più grande, bordo rosso con bagliore, etichetta "LA SCELTA FURBA", e sopra il prezzo "con 18 € in più al mese di Lancio hai 10 funzioni in più". Su mobile mostrala per prima o centrata nello scorrimento orizzontale.
   I prezzi sono finali (ricevuta fuori campo IVA): non scrivere "+ IVA".

   LANCIO: 300 € subito, oppure 50 € + 12 rate da 27 € (totale 374 €)
   Per chi deve esserci online, bene e subito.
   - Sito su misura fino a 5 pagine
   - Design originale, niente template
   - Perfetto su telefono, tablet e computer
   - Testi scritti per vendere
   - Modulo contatti e pulsante WhatsApp
   - Mappa e orari
   - SEO di base per farti trovare su Google
   - Sito veloce e sicuro (HTTPS)
   - Privacy e cookie a norma
   - Online in 7 giorni

   CRESCITA: 500 € subito, oppure 50 € + 12 rate da 45 € (totale 590 €). LA SCELTA FURBA
   Il sito che lavora per te: raccoglie contatti, ti avvisa e cresce con la tua attività.
   Tutto di Lancio, più:
   - Email automatiche (conferme ai clienti, avvisi a te, newsletter)
   - Pannello di gestione: cambi testi, foto e prezzi da solo
   - Area riservata con accesso per i tuoi clienti
   - Struttura scalabile con database: cresce con te senza rifare il sito
   - Social collegati (feed Instagram, condivisioni, anteprime curate)
   - Prenotazioni e appuntamenti online
   - Blog o news per farti trovare su Google
   - Statistiche di visite e contatti in una pagina
   - Pixel Meta e Google Analytics con il tracciamento dei contatti
   - Una landing page per le tue campagne pubblicitarie

   FUORI SCALA: 700 € subito, oppure 50 € + 12 rate da 65 € (totale 830 €)
   Per chi vuole un'azienda digitale, non un sito.
   Tutto di Crescita, più 20 extra (lista lunga e impressionante: mostrane 8 e metti "Vedi tutti i 20 servizi" che apre il resto):
   1. App installabile sul telefono dei clienti, con la tua icona
   2. Notifiche push ai tuoi clienti
   3. Assistente AI in chat 24 ore su 24 che conosce la tua attività
   4. Pagamenti online con carta e portafogli digitali
   5. Negozio online con catalogo prodotti
   6. Abbonamenti e pagamenti ricorrenti per i tuoi clienti
   7. Tessera fedeltà digitale a punti
   8. Codici sconto e coupon
   9. CRM: tutti i contatti e i preventivi in un posto
   10. Preventivi automatici online
   11. Richiesta di recensioni Google in automatico
   12. Sito in più lingue
   13. Sequenze email automatiche (benvenuto, promemoria, carrello abbandonato)
   14. Dashboard in tempo reale di visite, contatti e vendite
   15. Test A/B delle pagine per vendere di più
   16. Animazioni 3D e video in pagina per l'effetto wow
   17. SEO avanzata e scheda Google Business ottimizzata
   18. 3 landing page per le campagne
   19. Catalogo collegato a Instagram e Facebook
   20. Assistenza prioritaria su WhatsApp e report mensile con consigli

   Sotto i pacchetti, uguale per tutti: "Sempre inclusi: hosting, dominio, modifiche, assistenza. Alla fine dei 12 mesi il sito è tuo: ci fai quello che vuoi."

C) COME FUNZIONA (4 passi numerati grandi), con accanto la foto public/img/telefono.webp: 1. Prenoti e scegli il pacchetto. 2. Chiamata di 15 minuti per capire la tua attività. 3. In 7 giorni il sito è online. 4. Paghi a rate e intanto lo aggiorniamo noi.

D) LAVORI: i siti veri che ho fatto, con screenshot presi con Playwright dai progetti in questo repo (bagnarino, bagnarino-coworking, essenza-oriente, evasioni-di-moda, fioreria, star-clean, arabesque). Prima di pubblicarli chiedimi conferma della lista. Mostrali dentro computer e telefoni disegnati in CSS (originali, niente marchi Apple), con scorrimento orizzontale su mobile.

E) CONFRONTO (tabella): Agenzia classica / Freelance / Fai-da-te / Nolo Studio. Righe: costo iniziale, tempi, modifiche incluse, assistenza, il sito alla fine è tuo, pensato per vendere. Nolo Studio con le spunte rosse e la colonna evidenziata.

F) CHI C'È DIETRO: breve testo su Alex e su Apex Media ("Nolo Studio è un progetto di Apex Media", con link a infoapex.eu). Lascia il posto per una mia foto: finché non c'è, niente volti generati o foto stock di persone.

G) FAQ (fisarmonica), con queste risposte esatte:
   - Cosa succede se salto una rata? "Hai 2 giorni di tolleranza dopo la scadenza: se la rata scade il 31 e paghi il 2, nessun problema. Se non paghi entro il secondo giorno, dal giorno dopo il sito va in pausa finché non paghi. Appena paghi torna online, senza perdere niente."
   - Il sito alla fine è mio? "Sì. Dopo 12 rate il sito è tuo e ci fai quello che vuoi."
   - Cosa è incluso? "Hosting, dominio, modifiche e assistenza per tutti i 12 mesi, in tutti i pacchetti."
   - Posso pagare tutto subito? "Sì: 300, 500 o 700 € e risparmi rispetto alle rate."
   - Posso passare a un pacchetto più grande? "Sì, in qualsiasi momento: paghi solo la differenza." (segnalo da confermare in offerta.ts)
   - Quanto ci vuole? "7 giorni dalla chiamata, se mi mandi i materiali in tempo."
   - Devo sapere qualcosa di tecnico? "No. Ci pensiamo noi a tutto."
   - E se poi voglio cambiare qualcosa? "Le modifiche sono incluse: scrivi su WhatsApp e le facciamo."

H) CHIUSURA: sfondo public/img/grafico.webp molto scurito, titolo gigante "Il tuo sito. Da 27 € al mese." + posti rimasti del mese + pulsante "Prenota il tuo sito".

I) FOOTER: logo, link legali (privacy, cookie, condizioni: bozze in pagine separate, con i miei dati da variabili NEXT_PUBLIC_TITOLARE_NOME e NEXT_PUBLIC_TITOLARE_DATI, mai scritti nel codice perché il repo è pubblico), WhatsApp, Instagram.

================================================
5. PRENOTAZIONE (modulo)
================================================
- Tutti i pulsanti "Prenota il tuo sito" aprono un modulo a passi a schermo intero, un passo per schermata, con una barra rossa di avanzamento:
  1) Cosa ti serve? Sito / Landing page / App / Non lo so, consigliami
  2) Che attività hai? (testo breve)
  3) Quale pacchetto? Lancio / Crescita (preselezionato) / Fuori Scala / Consigliami tu
  4) Nome, WhatsApp, email (email facoltativa)
- Se il pulsante premuto era dentro una scheda prezzi, quel pacchetto è già scelto.
- All'invio: salva nel database (Postgres da DATABASE_URL, tabella nolo_richieste creata da sola, come fa ybd-studio; senza database funziona lo stesso in demo), mandami un'email con Resend (RESEND_API_KEY, EMAIL_TITOLARE) e porta a una pagina /grazie con il pulsante "Scrivimi su WhatsApp" con il messaggio già compilato.
- Niente pagamenti online per ora.

================================================
6. ANIMAZIONI (GSAP, eleganti, non da circo)
================================================
- All'apertura: le lettere di NOLO salgono una alla volta, l'alone rosso si accende, la foto entra con un leggero zoom indietro.
- Titoli: entrata riga per riga dal basso con maschera. Numeri: conteggio. Schede prezzi: leggero inclinamento 3D sotto il dito o il mouse.
- Rispetta prefers-reduced-motion. Niente scroll bloccato, niente effetti che rallentano il telefono.

================================================
7. PRESTAZIONI E CONVERSIONI
================================================
- Obiettivo: Lighthouse mobile oltre 90 in Performance, LCP sotto 2,5 secondi su 4G. Immagini con next/image (priority sulla foto dell'hero), font con next/font, niente librerie pesanti oltre a GSAP.
- SEO: title, description, Open Graph con un'immagine generata (stile del sito), dati strutturati LocalBusiness, sitemap e robots.
- Tracciamento come in ybd-studio (traccia.ts, solo dopo il consenso cookie): click su ogni pulsante "Prenota", apertura del modulo, ogni passo, invio (evento Lead), click WhatsApp, passaggio A rate / Pago subito. Variabili NEXT_PUBLIC_META_PIXEL_ID e META_CAPI_TOKEN facoltative.

================================================
8. REGOLE SUI CONTENUTI
================================================
- Niente numeri, recensioni, clienti o risultati inventati. Le uniche cifre sono quelle dell'offerta (50 €, 27 €, 12 mesi, 7 giorni, i prezzi).
- Niente frasi da AI ("nel mondo digitale di oggi", "soluzioni innovative", "a 360 gradi"). Frasi corte, dirette, come parlerei io a un cliente.
- Niente marchi altrui: niente logo Apple, niente nomi di prodotti su computer e telefoni.

================================================
9. FOTO (GIÀ PRONTE, NON RIGENERARLE)
================================================
Le foto sono già fatte con Nano Banana 3 su Higgsfield e stanno in nolo-studio/public/img/:
- hero-mobile.webp (4:5): scrivania scura con luce rossa, computer centrale con il sito NOLO, portatile con il sito della fioreria, monitor con il sito di Arabesque. Hero su telefono.
- hero-desktop.webp (16:9): la stessa scena in largo. Hero su computer.
- telefono.webp (4:5): mano che tiene un telefono con il sito NOLO aperto. Sezione "Come funziona".
- grafico.webp (16:9): schermo con un grafico rosso in salita. Solo come sfondo scurito della chiusura: i numeri che si vedono nel grafico sono decorativi, non vanno mai citati come dati.
Usale così come sono. Se ne serve una nuova, generala con Higgsfield, modello nano_banana_3, risoluzione 2k, stesso stile (scuro, luce rossa #E23B33, niente loghi), con gli screenshot veri dei siti come immagini di riferimento, e convertila in WebP sotto 250 KB.

================================================
10. CONTROLLI E PUBBLICAZIONE
================================================
- npx tsc --noEmit, npx eslint, npm run build: tutto pulito.
- Prova con Playwright a 390x844 e 1440x900: fammi vedere gli screenshot di ogni sezione e confrontali con gli screenshot di riferimento. Correggi finché la sensazione è la stessa: titoli così grandi, stesso rosso, stessi bagliori.
- Pubblica e dammi il link online. Poi spiegami passo per passo, una cosa alla volta, cosa devo fare io su Vercel: collegare il database e Resend, inserire le variabili, comprare e collegare il dominio (proponimi nolostudio.it o simili e controlla se sono liberi).

================================================
FASE 2 (NON ORA, scrivila solo nel README)
================================================
- Pagamento online dell'anticipo da 50 € e rate automatiche con Stripe.
- Pausa automatica dei siti dei clienti dal terzo giorno di ritardo e riattivazione al pagamento.
