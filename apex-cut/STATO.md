# Stato di Apex Cut

Aggiornato il 27 dicembre 2026. Se la sessione si interrompe, si riparte da qui.

## Dove siamo

**Fase 1 (base solida): fatta e provata nel contenitore Linux. Da provare sul Mac.**
Vale l'ordine delle fasi dell'Aggiornamento 1 (in fondo a `SPEC.md`). Prossimo passo: Fase 2, motore collage.

## Fatto e provato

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

## Manca per chiudere le Fasi 0 e 1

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
- Con la persona scontornata rimpicciolita si vedono i bordi dritti dell'inquadratura originale: l'app dovrà tenerla ancorata in basso (Fase 2).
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
