# Stato di Apex Cut

Aggiornato il 27 dicembre 2026. Se la sessione si interrompe, si riparte da qui.

## Dove siamo

**Fase 3a (l'agente che monta): fatta e provata nel contenitore Linux con un finto Claude. Da provare sul Mac con la chiave vera.**
Vale l'ordine delle fasi dell'Aggiornamento 1 (in fondo a `SPEC.md`). Prossimo passo: Fase 3b (voce, musica, loghi), poi Fase 4.

**Due cose che non sono mai successe e vanno dette chiare:**
1. Claude vero non è mai stato chiamato: nel contenitore non c'è una chiave. Tutte le prove dell'agente usano un finto Claude che risponde sullo stesso computer. Il primo video con Claude vero lo fa Alex.
2. Niente è mai stato aperto su un Mac.

## Fatto e provato

### Fase 3a: l'agente (`app/src/agente/`, `app/src/motore/agente.ts`, `app/src/renderer/src/Agente.tsx`)

- **Da un'idea al video**: la schermata iniziale è un campo «Che video vuoi creare?» con formato, durata e cliente. «Crea il video» apre il progetto e passa l'idea all'agente. Restano «Monta a mano» e «Parti da un video girato».
- **Comandi rapidi**: scrivendo `/` compaiono `/collage`, `/poster`, `/prodotto`, `/dati`, `/idee` (sia all'inizio sia nella chat). `/idee` propone 5 idee, ognuna con il tasto «Crea».
- **Tavole da approvare**: prima di montare l'agente mostra le scene ferme (parola, frase, colori). «Approva e monta» fa partire il montaggio; oppure si scrive cosa cambiare. Con «Crea senza chiedere» (Impostazioni) salta questo passaggio.
- **Montaggio in diretta**: la timeline si riempie mentre guardi. Cursori colorati con il nome del mestiere (Tagli, Testi, Grafica, Camera, Colore, Audio, Effetti sonori, Controllo) che si muovono solo quando la modifica è avvenuta davvero. Registro in diretta: un clic porta la timeline in quel punto. Barra di stato con fase, modifiche, tempo, costo. Pausa, Riprendi, Ferma sempre visibili. Velocità normale, rapida, immediata. Alla fine il video parte da solo.
- **Modifiche a parole**: «più dinamico», «allungalo di 10 secondi», «cambia la parola della scena prima»… L'agente capisce «questa» e «qui» da selezione e testina. Una richiesta = un solo Annulla. Le clip bloccate non le tocca.
- **Guarda il video**: l'agente chiede fotogrammi veri del montaggio (stessa strada dell'esportazione) e li guarda prima di dire «finito».
- **Controllo automatico** («Controlla il video»): durata, buchi, scene ferme troppo a lungo, due transizioni uguali in fila, contrasto di parola e frase, elementi che coprono la parola nei 4 formati. Dice anche quello che non sa ancora controllare.
- **Costi**: stima prima di un montaggio completo, costo vero dopo (dai token), per richiesta, per video e per mese. Limiti per video e mensili nelle Impostazioni: al limite l'agente si ferma e lo dice. Prezzi e modelli in `app/risorse/agente/modelli.json`.
- **Errori**: rete, chiave sbagliata, credito finito, troppe richieste, servizio sovraccarico: messaggio chiaro, cosa fare, tasto «Riprendi» che riparte da dove era arrivato.
- **Chiave API**: si inserisce in Impostazioni, va nel Portachiavi di macOS, non si può rileggere. «Verifica che funzioni» la prova davvero. Senza chiave l'app resta usabile a mano.
- **Clienti e preferenze**: Apex Media e Bagnarino già in elenco; per ognuno un elenco di preferenze leggibile, modificabile e cancellabile, che l'agente rispetta e può aggiornare.
- **Semplice / Studio**: Semplice mostra anteprima, timeline e agente; Studio aggiunge libreria e proprietà.
- **Presentazione**: nasconde costi, nomi dei file e cliente.

**Prove passate (Fase 3a):**
- Test veloci: 120 su 120 (di cui 42 sull'agente: costi e limiti, strumenti, controllo qualità, ciclo con il finto Claude, un solo Annulla, pausa, ferma, limite, ripresa dopo credito finito, chiave sbagliata, tavole, preferenze, chat salvata, chiave mai in file, stato o registri).
- `node strumenti/prova-agente.cjs` nell'app vera: 34 controlli su 34. Chiave salvata e non rileggibile, 5 comandi rapidi, tavole in attesa del sì, 8 scene montate in diretta con cursori e registro, Pausa che ferma davvero, video che parte da solo, costo a schermo, «più dinamico… allungalo di 10 secondi» (30 s → 40 s) e un solo Annulla che riporta tutto a prima, Ferma, credito finito e Riprendi, controllo, Presentazione, Studio, preferenze e limiti salvati, chiave assente da tutti i file.
- `npm run prova` (le funzioni di prima): 28 controlli su 28 nell'app vera, compresa l'esportazione dell'MP4.
- `npm run test:lento`: 134 su 135 al primo giro: l'unico fallito (le 12 transizioni fotogramma per fotogramma) aveva sforato il tempo massimo di 10 minuti perché la macchina di prova non ha scheda grafica; rifatto da solo con più tempo, passa (592 s). Non è un difetto dell'app.
- Difetti trovati dalle prove e corretti: la schermata iniziale andava in un ciclo all'avvio; il Portachiavi usava una funzione di Electron in via di ritiro; otto scene da 3,75 s facevano 30,13 s invece di 30.
- Da guardare: `prove/fase3/*.png`.

**Non ancora fatto (Fase 3b, arriva subito dopo):**
- **Voce**: registrazione, voce sintetica italiana in 2 versioni, nessuna voce. Per la voce sintetica serve una scelta di Alex (servizio a pagamento con chiave, o voce gratuita sul Mac di qualità più bassa).
- **Musica**: 3 brani proposti, musica che si abbassa sul parlato, tagli sul ritmo, licenze. Oggi l'agente, se gli chiedi di cambiare musica, risponde che non è ancora collegata.
- **Loghi**: sezione nel kit del cliente con «Perché possiamo usarlo».
- `/prodotto` parte dalle foto già in libreria: non c'è ancora l'allegato dalla schermata iniziale.
- Il reel di riferimento e il `kit/` (con `logo.svg`) non sono arrivati.

### Fase 2: motore collage (`app/src/scena/`)

- **Scena collage**: una clip sulla traccia Scene. Dentro ha un set 3D vero: pavimento e pareti (o fondale da studio, o esterno), basamento, **parola gigante con spessore reale**, frase su una striscia di carta, oggetti con volume, etichette di carta, **ritagli** (immagini della libreria con bordo di carta e ombra che seguono la sagoma).
- **Camera che non sta mai ferma**: gira attorno, scorre di lato, si avvicina, sale dall'alto, dondola. A ogni secondo un colpo sulla parola e un elemento che entra: almeno un'azione al secondo.
- **12 transizioni** tra scene attaccate (frustata, tuffo, risucchio, girata del set, caduta, spinta di lato, striscia di carta, strappo, lampo, avvitamento, frustata in alto, taglio netto) con sfocatura di movimento vera. Una transizione = un file: aggiungerne una costa un file solo.
- **Colori pieni**: 7 tavolozze a colori (la prima è Apex) più il bianco e nero, che non viene mai proposto da solo.
- **Regole rispettate in automatico**: prima immagine già leggibile; parola e frase fuori dalle zone coperte da Instagram e TikTok in 9:16, 4:5, 1:1 e 16:9; avviso "copre la parola" se un elemento ci passa davanti; scene in fila mai con la stessa transizione, camera o tavolozza.
- **Nell'app**: tasto «Scena collage» in libreria; pannello per cambiare parola, frase, colori, ambiente, camera, movimento, transizione, spessore, materiale ed elementi (posizione, grandezza, entrata, movimento); «Prova un altro aspetto». Tutto annullabile.
- Anteprima ed esportazione disegnano le scene con la stessa funzione; in anteprima a metà risoluzione.

**Prove passate (Fase 2):**
- Test veloci: 79 su 79 (di cui 33 sulle scene: documento, comandi, movimenti, ogni transizione, inquadratura in 4 formati, pagina sicura anche con testo ostile, nessun orologio né caso senza seme nel codice).
- `npm run test:lento`: 93 test su 93, poi le prove lente delle scene rifatte dopo l'ultima correzione (9 su 9) (i veloci più le prove sui fotogrammi veri: tre scene in verticale, prima immagine leggibile, colori pieni, mai ferma, bordo di carta, stesso risultato a ogni giro, 4 formati, ogni transizione prima e dopo il taglio, MP4 esportato dal motore).
- `npm run prova`: 28 controlli su 28 nell'app vera. Con le scene: due scene create dal tasto, parola e frase cambiate, etichetta aggiunta e tolta con un Annulla, anteprima che resta sul fotogramma giusto dopo una modifica, MP4 di 15 s esportato. Anteprima contro MP4 dentro le scene: somiglianza 0,978 e 0,983 (`prove/fase2/anteprima-vs-mp4-scena.png`).
- Difetto trovato dalla prova e corretto: premendo Spazio mentre l'anteprima stava ancora caricando una scena, il tasto e il video andavano fuori passo. Ora la pagina nuova si prepara dietro quella vecchia e la sostituisce solo quando è completa.
- Altro difetto trovato guardando i fotogrammi e corretto: con la camera «gru» un oggetto in primo piano passava davanti alla frase. Ora la gru sale soltanto e gli oggetti proposti in automatico vengono controllati per tutto il movimento, in tutti e 4 i formati con ogni camera (200 scene per formato nei test).
- Ricerca di chiavi API in tutti i file: nessuna.
- Da guardare: `prove/fase2/app-pannello-scena.png`, `prove/fase2/scene-verticale.png`, `prove/fase2/transizioni.png`, `prove/fase2/formato-*.png`, video `prove/fase2/due-scene.mp4`.

**Non ancora fatto in questa fase (arriva dopo):**
- Il reel di riferimento e il `kit/` non sono arrivati: lo stile è costruito sulla descrizione scritta. Va allineato quando arrivano.
- "Viso mai coperto": vale quando c'è una persona in video; si applica nella Fase 4 (video parlati). Oggi una scena è un set pieno che copre il video sotto.
- Le scene si creano a mano dal pannello: comandi rapidi (`/collage`), idee, voce e musica sono la Fase 3.

### Fase 1: base solida (`app/`)

- App Electron vera: finestra, menu in italiano, schermata iniziale "Che video vuoi creare?", sala di montaggio.
- Progetti: nuovo (formato e durata scelti), elenco, apri, chiudi. Ogni modifica è salvata subito; versioni di scorta e recupero se il file si rovina.
- Importazione di video, audio e immagini (tasto o trascinamento) con copia leggera per l'anteprima. Gli originali non vengono mai toccati.
- Timeline a 12 tracce: testina, selezione, spostamento e accorciamento col mouse con aggancio, taglio (S), elimina, duplica, blocco e nascondi/muto per traccia, zoom.
- Testi e forme con pannello delle proprietà (posizione, grandezza, rotazione, opacità, carattere, colore, volume).
- Annulla e ripeti senza limiti pratici (Cmd+Z, Shift+Cmd+Z), anche per gruppi di azioni.
- Anteprima con riproduzione, suono, passo di un fotogramma. È la stessa pagina che viene esportata.
- Esportazione MP4 con avanzamento, tasto Ferma, controllo del file finale, "Mostra nel Finder".
- Spazio occupato, "Svuota cache", "Copia dettagli errore" (senza chiavi né contenuti dei clienti).
- Sicurezza: finestra isolata, niente Internet dalla finestra, server dell'anteprima solo su 127.0.0.1 con porta casuale e codice segreto.

**Prove passate:**
- `npm run test:lento` in `app/`: 52 test su 52 (comandi con 3000 sequenze casuali, compilatore, archivio, motore con esportazione vera).
- `npm run prova` in `app/`: 21 controlli su 21 dentro l'app vera (crea, importa, monta, taglia, annulla, riproduce, esporta, riapre, riavvio del motore dopo un blocco forzato).
- Anteprima contro MP4 esportato sugli stessi fotogrammi (45 e 100, video con contatore dei fotogrammi): somiglianza 0,960 e 0,967, stesso numero di fotogramma. La differenza è solo la nitidezza: l'anteprima usa la copia leggera. Immagine: `prove/fase1/anteprima-vs-esportazione.png`.
- Schermate: `prove/fase1/01-inizio.png`, `prove/fase1/02-editor.png`.
- Ricerca di chiavi API in tutti i file: nessuna (la chiave arriva con la Fase 3).

**Non ancora provato:** niente di tutto questo è stato aperto su un Mac. La costruzione di `Apex Cut.app` funziona (provata qui: esce un'app per Mac Intel con dentro motore, font e HyperFrames, 440 MB), ma quella costruita su Linux non è usabile: alcune librerie hanno parti diverse per Mac e per Linux. Va creata sul Mac con `npm run app`. L'app non è firmata: aperta sul Mac dove è stata costruita parte senza avvisi, senza toccare le protezioni di sistema.

### Fase 0: prova del motore (`prove/rischio/`)

- Scena di 5 secondi con video, persona scontornata, parola gigante dietro la persona e testo 3D davanti: esportata e confrontata con l'anteprima su 6 fotogrammi (SSIM 0,981–0,993). Immagine: `prove/rischio/risultati/anteprima-vs-esportazione.jpg`.
- Scontorno: confrontati tre sistemi, scelto MediaPipe (vedi `DECISIONI.md`).
- Licenze controllate: HyperFrames (Apache 2.0), GSAP (gratuita, con un limite annotato), Three.js (MIT), Electron (MIT), MediaPipe (Apache 2.0), opentype.js (MIT).

## Tempi misurati (contenitore Linux, 4 processori, nessuna scheda video)

Non sono i tempi del Mac: servono solo come riferimento.

| Operazione | Tempo |
|---|---|
| Esportazione di 5 secondi (percorso lento, grafica emulata) | 42 s |
| Scontorno preciso, 150 fotogrammi | 57 s in Chromium, 109 s in Electron con grafica emulata |
| Scontorno veloce, 150 fotogrammi | 7 s in Chromium, 67 s in Electron con grafica emulata |
| Scontorno integrato di HyperFrames (scartato) | 84 s, con pezzi di sfondo rimasti |
| Codifica del video trasparente (WebM) di 5 s | 23 s |

## Manca per chiudere le Fasi 0, 1 e 2

- Eseguire sul MacBook i comandi in fondo e leggere i tempi veri.
- Creare e aprire `Apex Cut.app` sul Mac (`npm run app`).
- Logo ufficiale e materiali di riferimento (vedi sotto). Fino ad allora in alto c'è solo la scritta "APEX CUT".

## Domande aperte per Alex

1. **File che non trovo:** `apex-video.zip` (con `kit/` e `kit/logo.svg`) e `Reel_Apex_Like_e_Fatture.mp4`. Nella cartella non ci sono.
2. **Mac non collegato:** questa sessione gira su un computer nel cloud e non vede il MacBook. Finché non è collegato, costruisco e provo qui; sul Mac servono i due comandi in fondo.
3. **Repository pubblico:** `Apexmedia-website` è pubblico, quindi il codice di Apex Cut è visibile a tutti. Nessuna chiave finirà mai lì, ma se preferisci un repository privato va creato.
4. **Kit Bagnarino:** servono informazioni e foto vere (non le invento).

## Problemi noti

- Se il motore si riavvia dopo un blocco, il progetto resta com'era ma la lista degli "Annulla" riparte da zero.
- L'anteprima usa una copia leggera del video (540 pixel di larghezza): è un po' meno nitida dell'MP4 finale.
- Sul Mac, alla prima esportazione HyperFrames scarica il suo Chrome senza finestra: serve Internet una volta. Da verificare sul Mac.
- FFmpeg deve essere installato sul Mac (`brew install ffmpeg`): l'app lo dice nella schermata iniziale se manca. Metterlo dentro l'app è previsto per la fase del pacchetto finale, dopo il controllo della licenza.
- Con la persona scontornata rimpicciolita si vedono i bordi dritti dell'inquadratura originale: l'app dovrà tenerla ancorata in basso (Fase 4, video parlati).
- La prima riproduzione dopo una modifica parte con circa mezzo secondo di ritardo (misurato qui, senza scheda video): da misurare sul Mac.
- Scene 3D: una parola oltre 10 lettere diventa piccola (l'app lo dice); nelle transizioni più veloci la scia della sfocatura si vede "a gradini" se si ferma il fotogramma, in movimento no.
- Le prove lente delle scene qui impiegano molti minuti perché il 3D è calcolato senza scheda video: sul Mac va misurato.
- Dentro Electron, nel contenitore, lo scontorno è lento perché la grafica è emulata. Sul Mac userà la scheda video: da misurare.

## Comandi per il Mac

Controllo del computer e prova del motore:

```bash
bash apex-cut/strumenti/controlla-mac.sh
bash apex-cut/prove/rischio/prova.sh /percorso/di/un/video/parlato.mp4
```

Aprire Apex Cut (la prima volta ci mette qualche minuto):

```bash
cd apex-cut/app
npm install
npm run build
npx electron .
```

Creare `Apex Cut.app`:

```bash
cd apex-cut/app
npm run app
open "dist/mac/Apex Cut.app"
```
