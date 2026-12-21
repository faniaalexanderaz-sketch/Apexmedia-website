# Prompt per Claude Code: reel animato Bagnarino Coworking

Copia tutto il blocco qui sotto e mandalo a Claude Code.

```
Crea un reel animato 9:16 (1080x1920, 30 fps, 45-55 secondi) per Bagnarino Coworking, nello STESSO STILE del video di riferimento "apex-regalo-mg-9x16.mp4" (quello delle due parrucchiere Giulia e Sara), ma con colori, font e design di Bagnarino. Usa la skill hyperframes (workflow general-video) per il montaggio e le animazioni, Higgsfield per le clip e gli oggetti 3D, e i sottotitoli embedded come nei miei altri video. Lavora in reels/bagnarino-coworking/ e quando hai finito mandami l'mp4.

PRIMA DI TUTTO: controlla i dati veri
- Prezzi, postazioni e contatti li cambia la titolare dall'app: leggili da https://bagnarinocoworking.it/api/impostazioni (sovrascrivono bagnarino-coworking/config.js). Oggi sono: mezza giornata €10, giornata €20, carnet 10 ingressi €180 (€18 al giorno, valido 3 mesi), mese flessibile €240, postazione fissa €290 al mese, 4 postazioni. Se sono cambiati, usa quelli nuovi.
- Aperto dal lunedì al venerdì, su prenotazione (sabato e domenica chiuso). Disdetta gratis entro le 20 del giorno prima. Indirizzo: corso Lamarmora 46, Alessandria. Dal 1983. WhatsApp 347 224 9457.
- Incluso: scrivania pronta, wi-fi in fibra, stampe e scansioni Olivetti.
- Niente dati inventati: niente recensioni, numeri di clienti, "posti quasi esauriti" o prezzi di uffici in affitto. Se serve un numero di confronto, mettilo con l'etichetta "ESEMPIO" come nel video di riferimento.

STILE (preso dal video di riferimento)
- Sfondo scuro con vignettatura e una griglia in prospettiva sul pavimento che sparisce verso il fondo, piccole particelle che fluttuano.
- Oggetti 3D stile "giocattolo di argilla/plastica opaca", morbidi, con ombre leggere, che entrano con un rimbalzo (scale da 0 con overshoot), ruotano piano e escono con un taglio secco. Una scena ogni 1-2 secondi, ritmo veloce, mai fermo.
- Racconto a confronto tra due persone, con numeri che salgono (contatori), cartellini del prezzo appesi a un filo, monete che si impilano, calendario che si sfoglia.
- Sottotitoli "classici" come nei miei video: in basso al centro, una riga piccola in corsivo bianco con le parole che scorrono, e la parola chiave sotto, grande, MAIUSCOLA, dentro un blocco colorato leggermente ruotato che entra di scatto. Sincronizzati parola per parola sulla voce.

DESIGN BAGNARINO (al posto del viola del riferimento)
- Sfondo: notte #111922 che sfuma in inchiostro #1B2A3A. Griglia e particelle in ocra #C9973B al 15% di opacità.
- Colori: ocra #C9973B (accento principale), carta #F1EBE0, avorio #FAF6EE, inchiostro #1B2A3A. Rosso timbro #B4302A SOLO per la Bagnarino Card. Niente viola, niente verde fluo, niente gradienti viola-blu.
- Font SOLO del sito (in bagnarino-coworking/fonts/): Fraunces (riga piccola dei sottotitoli in corsivo e titoli), Hanken Grotesk pesante (parola chiave nei blocchi), IBM Plex Mono (etichette piccole, es. "ESEMPIO", "AL GIORNO").
- Blocchi delle parole chiave: ocra con testo inchiostro, oppure avorio con testo inchiostro. Mai testo ocra su avorio.
- Cartellini del prezzo: avorio con foro a sinistra, prezzo in Fraunces, etichetta in Plex Mono, come nei caroselli in bagnarino/carosello-formule/.
- Logo vero: bagnarino/identita/logo-chiaro.svg (su scuro), mai ridisegnato.
- Oggetti 3D da generare con Higgsfield (sfondo pulito, da scontornare): scrivania in rovere con gambe nere e sedia nera a rete, portatile, stampante multifunzione bianca senza loghi, la facciata del negozio con l'insegna "BAGNARINO S.R.L." (riferimento: bagnarino-coworking/img/foto/esterno-960.webp), un piccolo ufficio chiuso con il lucchetto, bollette/fogli, monete, calendario con LUN-VEN, router wi-fi, la Bagnarino Card con 10 timbri. Stesso stile per tutti: argilla opaca, luce calda morbida.
- 3-4 clip vere: anima con Higgsfield (image-to-video, movimento lento di camera, niente persone deformate) le foto reali della sala: bagnarino-coworking/img/foto/sala-coworking-1280.webp, sala-stampa-1280.webp, esterno-960.webp. Usale come stacchi di 1,5-2 s dentro una cornice con angoli arrotondati che entra a molla, per far vedere che il posto esiste davvero.

VOICE OVER
- Voce maschile italiana, energica ma seria, da social (tipo "Liam - Energetic Social Media Creator" di ElevenLabs; se non c'è, la voce italiana più simile disponibile su Higgsfield). Niente battute, niente tono da spot anni 90.
- Musica di sottofondo leggera e moderna, bassa, che si abbassa da sola sotto la voce. Piccoli suoni su ogni entrata (pop, click, monete).

SCRIPT (adattalo se i prezzi sono cambiati; ogni riga = una scena)
1. "Due freelance ad Alessandria." [due scrivanie 3D, etichette MARCO e LUCA] keyword: STESSO LAVORO
2. "Marco affitta un ufficio." [ufficetto 3D col lucchetto] keyword: UFFICIO
3. "Contratto lungo, bollette, internet, stampante." [fogli che cadono uno sull'altro] keyword: COSTI FISSI
4. "E il mese che lavora fuori? Paga lo stesso." [calendario che si sfoglia, monete che escono] keyword: PAGA LO STESSO
5. "Luca invece prenota da Bagnarino Coworking." [facciata 3D + clip vera dell'esterno] keyword: BAGNARINO
6. "In centro, in corso Lamarmora 46." [pin sulla facciata] keyword: CORSO LAMARMORA
7. "Mezza giornata dieci euro. Giornata intera venti." [cartellini €10 e €20 che scendono] keyword: €20 AL GIORNO
8. "Scrivania pronta, wi-fi in fibra, stampe e scansioni incluse." [scrivania, router, stampante entrano in fila + clip vera della sala stampa] keyword: TUTTO INCLUSO
9. "Viene due volte a settimana? Carnet da dieci ingressi: centottanta euro." [10 caselle che si riempiono] keyword: €18 AL GIORNO
10. "Quasi tutti i giorni? Mese flessibile, duecentoquaranta euro." [cartellino €240] keyword: MESE FLESSIBILE
11. "Vuole sempre la sua scrivania? Postazione fissa, duecentonovanta al mese." [cartellino €290, scrivania con cassettiera] keyword: POSTAZIONE FISSA
12. "Se cambia programma, disdice gratis entro le venti del giorno prima." [orologio sulle 20:00] keyword: DISDETTA GRATIS
13. "E ogni dieci giornate, l'undicesima è in regalo." [Bagnarino Card con timbri rossi che si riempiono] keyword: IN REGALO
14. "Le postazioni sono quattro. Dal lunedì al venerdì, su prenotazione." [4 scrivanie in fila, calendario LUN-VEN] keyword: 4 POSTAZIONI
15. "Marco paga l'ufficio anche quando non c'è. Luca paga solo i giorni che lavora." [split screen dei due] keyword: SOLO QUANDO LAVORI
16. "Prenota la tua postazione dal link in bio." [clip vera della sala + logo + cartellino "Da €10"] keyword: LINK IN BIO
Chiusura (2 s ferma): logo Bagnarino, "Corso Lamarmora 46 · Alessandria", "Prenota dal link in bio", WhatsApp 347 224 9457.

REGOLE DI CONTROLLO PRIMA DI CONSEGNARE
- Ogni prezzo detto a voce = prezzo scritto a schermo = prezzo sul sito.
- Niente testo inventato o storpiato dentro le immagini AI: le scritte (prezzi, nomi, etichette) le metti tu in HTML sopra gli oggetti, mai generate dentro l'immagine.
- Sottotitoli sempre dentro la safe zone di Instagram (non sotto i 320 px dal fondo, non coperti dai tasti a destra).
- Primi 2 secondi: movimento e prima parola chiave già a schermo, niente logo all'inizio.
- Controlla il video fotogramma per fotogramma (un fotogramma al secondo in un provino) prima di mandarmelo.
- Consegna: mp4 finale, un provino con i fotogrammi, e la descrizione per Instagram (prima riga con "coworking Alessandria" e il prezzo, call to action unica "Prenota dal link in bio", 5 hashtag).
```
