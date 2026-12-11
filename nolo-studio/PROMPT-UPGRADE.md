# Prompt: Nolo Studio al massimo livello

Rendi il sito di NOLO STUDIO (cartella `nolo-studio/`) il miglior sito di un'agenzia web mai fatto in Italia: più lungo, più ricco, pieno di cose da toccare e di punti in cui prenotare. Chi arriva deve pensare "voglio un sito così" nei primi 3 secondi e trovare un pulsante per prenotare ovunque guardi.

Prima leggi `CLAUDE.md`, `nolo-studio/README.md` e `src/lib/offerta.ts`. Migliora quello che c'è, non riscrivere da zero.

## Regole che non cambiano

- Testi, prezzi, FAQ e nuove sezioni stanno SOLO in `offerta.ts`.
- Niente numeri, recensioni, clienti, risultati o "X persone stanno guardando" inventati. L'urgenza è solo quella vera: posti del mese da variabile e scadenza a fine mese.
- Niente marchi altrui (né Apple né loghi di prodotti) e niente volti generati.
- Colori e font del brand: fondo #060405 con bagliori rossi, rosso #E23B33/#B82A24, Archivo 900 enorme con la parola rossa in corsivo, testi in Manrope.
- Ogni testo nuovo che promette qualcosa (garanzie, tempi, condizioni) va scritto con `daConfermare: true` e me lo chiedi prima di pubblicarlo.

## 1. Barra in alto e navigazione

1. Barra dei posti più viva: puntino che pulsa, "2 su 5 posti liberi", conto alla rovescia con secondi che scorrono (giorni, ore, minuti, secondi) fino a fine mese.
2. Il pulsante "Prenota" in alto diventa rosso pieno quando scorri oltre l'hero.
3. Menu a schermo intero con le voci enormi in Archivo che entrano una dopo l'altra, più un pulsante Prenota e uno WhatsApp in fondo al menu.
4. Barra di avanzamento della pagina: una linea rossa sottile sotto l'header che si riempie mentre scorri.

## 2. Hero (prima schermata)

5. Il titolo entra lettera per lettera, la parola rossa in corsivo "si accende" con un bagliore, la grana del fondo si muove piano.
6. Bagliore rosso che segue il mouse su desktop e il dito o l'inclinazione del telefono su mobile.
7. Telefono disegnato in CSS con il cartellino "a rate" che si trasforma nel sito a rate: è il gancio del brand e deve vedersi subito.
8. Tre pulsanti in fila: "Prenota il tuo sito" (principale), "Calcola la tua rata" (porta al calcolatore), "Scrivimi su WhatsApp".
9. Sotto i pulsanti, tre pillole con le garanzie già vere: "Online in 7 giorni", "50 € per partire", "Prezzo finale, niente sorprese".
10. Una scritta che scorre continua sotto l'hero con le frasi del brand ("Sito pronto in 7 giorni · Paghi a rate · Il sito è tuo · …").

## 3. Calcolatore della rata (sezione nuova, la più importante)

11. Scelgo cosa mi serve con tessere grandi da toccare: landing page, sito vetrina, sito con prenotazioni, e-commerce, app.
12. Interruttori per gli extra (pagine in più, blog, multilingua, prenotazioni online, catalogo): il pacchetto giusto si accende da solo.
13. La rata cambia dal vivo con i numeri che scorrono: "50 € oggi, poi 45 €/mese" e accanto "oppure 500 € una volta".
14. Pulsante "Blocca questo prezzo": apre il modulo già compilato con le scelte fatte.
15. Pulsante secondario "Mandami il preventivo su WhatsApp": apre WhatsApp con il riepilogo delle scelte già scritto.

## 4. Problema (prima di Nolo, dopo Nolo)

16. Cursore da trascinare prima/dopo: a sinistra "il sito che hai adesso" (vecchio, lento, sul telefono non si legge), a destra un sito Nolo. Tutto disegnato in CSS, senza nomi veri.
17. Le frasi del problema arrivano come notifiche sul telefono ("Il cliente è andato dal concorrente", "Nessuna richiesta questa settimana").
18. Alla fine della sezione un pulsante: "Voglio smettere di perdere clienti → Prenota".

## 5. Pacchetti

19. Tessere più spettacolari: bordo rosso animato che gira sulla "La scelta furba", inclinazione 3D al passaggio del mouse, prezzo che "conta" quando entra nello schermo.
20. Interruttore "A rate / Pago subito" con un'animazione che fa vedere il risparmio vero calcolato da `offerta.ts`.
21. Ogni tessera ha due pulsanti: "Prenota [nome pacchetto]" e "Fammi una domanda" (WhatsApp con il pacchetto già scritto).
22. Tabella "Confronta i pacchetti" che si apre con un tocco, con le spunte voce per voce.
23. Le tre obiezioni principali proprio sotto i prezzi, in riquadri piccoli: "E se smetto di pagare?", "Il sito è mio?", "Posso cambiare pacchetto?" (le risposte da `offerta.ts`).
24. Riquadro garanzia accanto ai pacchetti (da confermare con me).

## 6. Come funziona

25. Sezione bloccata sullo schermo mentre scorri (ScrollTrigger con pin e scrub): un sito si costruisce davanti agli occhi in 4 passi, dal foglio bianco al wireframe, poi i colori, poi il sito online. Su mobile diventa uno swipe a schede.
26. Un calendario di 7 giorni che si colora mentre scorri, con il giorno del lancio in rosso.
27. A fine sezione: "Il tuo giorno 1 può essere domani → Prenota".

## 7. Lavori

28. Scorrimento orizzontale bloccato su desktop e swipe su mobile, con i siti veri dentro portatile e telefono disegnati in CSS: lo schermo scorre da solo e fa vedere tutta la pagina.
29. Filtri a pillola: Tutti, Ristoranti e negozi, Servizi, Prenotazioni.
30. Ogni lavoro ha "Guarda il sito" (link vero, se c'è) e "Ne voglio uno così → Prenota".
31. Tocco lungo o clic su un lavoro: si apre a schermo intero.

## 8. Cosa è incluso (sezione nuova)

32. Griglia di icone animate con tutto quello che c'è in ogni pacchetto (dominio, hosting, SSL, mobile, SEO di base, modifiche…), presa da `SEMPRE_INCLUSI`. Ogni icona si anima al passaggio.
33. Contatore "Valore se lo comprassi a pezzi" solo se i prezzi sono reali e verificabili. Altrimenti niente.

## 9. Confronto

34. La colonna Nolo Studio evidenziata con un bagliore rosso, che si illumina riga per riga mentre scorri.
35. Su mobile, schede da sfogliare con il dito, una per ogni alternativa, e Nolo per ultima.

## 10. Chi c'è dietro

36. Testo personale e diretto di Alex, con il logo animato al posto della foto finché non arriva quella vera.
37. Pulsante "Parla direttamente con me su WhatsApp".

## 11. FAQ

38. Barra di ricerca sopra le domande: scrivi "rate" e restano solo quelle che parlano di rate.
39. In fondo: "Non trovi la risposta? Scrivimi su WhatsApp" e un pulsante Prenota.

## 12. Chiusura

40. Schermata finale enorme: "Il tuo sito può essere online tra 7 giorni", di nuovo il conto alla rovescia vero, e i posti rimasti come pallini (pieni e vuoti).
41. Pulsante principale gigante che pulsa piano, più WhatsApp.

## 13. Modulo di prenotazione

42. Passo 1 = solo nome + WhatsApp, e i dati vengono già salvati (stato "parziale"), così il contatto non si perde anche se chiude.
43. Riepilogo laterale sempre visibile con il pacchetto e la rata scelti.
44. Ogni passo ha un microtesto rassicurante ("Nessun pagamento adesso", "Ti rispondo io, non un bot").
45. Pagina /grazie più forte: coriandoli rossi, i prossimi 3 passi spiegati e il pulsante WhatsApp grande.

## 14. Dettagli premium (solo su desktop o solo se leggeri)

46. Cursore personalizzato rosso, che diventa "Prenota" sopra i pulsanti.
47. Pulsanti magnetici che si avvicinano al mouse.
48. Scorrimento morbido (Lenis), disattivato con prefers-reduced-motion.
49. Transizioni tra sezioni con il fondo che sfuma da nero a rosso scurissimo.
50. Sul telefono, una leggera vibrazione quando premi i pulsanti principali (`navigator.vibrate`, dove c'è).

## Prestazioni (non trattabili)

- Lighthouse mobile ≥ 90, LCP < 2,5 s e CLS < 0,1, controllati online dopo la pubblicazione. Se un effetto li fa scendere, va semplificato o tolto.
- Niente WebGL e niente video pesanti. GSAP, Lenis ed effetti partono dopo il primo frame; le sezioni sotto vengono caricate solo quando servono.
- Mobile first a 390px: ogni effetto deve funzionare prima di tutto col pollice. Con prefers-reduced-motion resta tutto leggibile e fermo.

## Misura

- Traccia con `traccia.ts`, solo dopo il consenso: UsoCalcolatore, PacchettoScelto, ClickPrenota (con la sezione da cui parte), PassoModulo, AbbandonoModulo, ClickWhatsApp (con la sezione), FiltroLavori, RicercaFAQ.
- Alla fine scrivimi 3 test A/B da fare per primi, con ipotesi e metrica.

## Controlli e pubblicazione

`tsc`, `eslint`, `next build`, poi una prova con Playwright a 390×844 e 1440×900: screenshot di ogni sezione e modulo provato fino a /grazie. Poi Lighthouse online, push su `main` e verifica su https://nolo-studio.vercel.app. Lavora a blocchi (prima la conversione: sezioni 2, 3, 5 e 13; poi il resto) e fai pochi push.

Rispondimi in italiano semplice: cosa è cambiato, cosa devo approvare (garanzia, testi nuovi) e i 3 test A/B.
