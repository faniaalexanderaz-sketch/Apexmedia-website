# Stato di Apex Cut

Aggiornato il 27 dicembre 2026. Se la sessione si interrompe, si riparte da qui.

## Dove siamo

**Fase 0 (prova del motore): riuscita nel contenitore Linux, da ripetere sul Mac.**
Vale l'ordine delle fasi dell'Aggiornamento 1 (in fondo a `SPEC.md`). Prossimo passo: Fase 1, base solida.

## Fatto e provato

- `SPEC.md` salvato, con l'Aggiornamento 1 in fondo.
- Prova del punto più rischioso (`prove/rischio/`): una scena di 5 secondi con video, persona scontornata, parola gigante dietro la persona e testo 3D davanti.
  - Esportata in MP4 1080x1920 a 30 fps con HyperFrames: fotogrammi guardati, tutto al suo posto.
  - Anteprima catturata dentro Electron e confrontata con l'MP4 su 6 fotogrammi: somiglianza (SSIM) tra 0,981 e 0,993. Stessa posa della persona in ogni coppia, quindi la ricerca del fotogramma è esatta.
  - Immagine di confronto: `prove/rischio/risultati/anteprima-vs-esportazione.jpg`.
- Scontorno: confrontati tre sistemi sugli stessi fotogrammi. Scelto MediaPipe (vedi `DECISIONI.md`).
- Licenze controllate: HyperFrames (Apache 2.0), GSAP (gratuita, con un limite annotato), Three.js (MIT), Electron (MIT), MediaPipe (Apache 2.0), opentype.js (MIT).
- Script per il Mac pronti: `strumenti/controlla-mac.sh` e `prove/rischio/prova.sh`.

## Tempi misurati (contenitore Linux, 4 processori, nessuna scheda video)

Non sono i tempi del Mac: servono solo come riferimento.

| Operazione | Tempo |
|---|---|
| Esportazione di 5 secondi (percorso lento, grafica emulata) | 42 s |
| Scontorno preciso, 150 fotogrammi | 57 s in Chromium, 109 s in Electron con grafica emulata |
| Scontorno veloce, 150 fotogrammi | 7 s in Chromium, 67 s in Electron con grafica emulata |
| Scontorno integrato di HyperFrames (scartato) | 84 s, con pezzi di sfondo rimasti |
| Codifica del video trasparente (WebM) di 5 s | 23 s |

## Manca per chiudere la Fase 0

- Eseguire `controlla-mac.sh` e `prova.sh` sul MacBook e leggere i tempi veri.
- App vuota `Apex Cut.app` che si apre dal Dock (arriva con la Fase 1).
- Logo ufficiale e materiali di riferimento (vedi sotto).

## Domande aperte per Alex

1. **File che non trovo:** `apex-video.zip` (con `kit/` e `kit/logo.svg`) e `Reel_Apex_Like_e_Fatture.mp4`. Nella cartella non ci sono.
2. **Mac non collegato:** questa sessione gira su un computer nel cloud e non vede il MacBook. Finché non è collegato, costruisco e provo qui; sul Mac servono i due comandi in fondo.
3. **Repository pubblico:** `Apexmedia-website` è pubblico, quindi il codice di Apex Cut è visibile a tutti. Nessuna chiave finirà mai lì, ma se preferisci un repository privato va creato.
4. **Kit Bagnarino:** servono informazioni e foto vere (non le invento).

## Problemi noti

- Nella prova, quando la persona viene rimpicciolita si vedono i bordi dritti dell'inquadratura originale (spalle tagliate). Non è un difetto del motore: l'app dovrà tenere la persona ancorata al bordo basso e largo, oppure scegliere un'inquadratura senza scontorno.
- Dentro Electron, nel contenitore, lo scontorno è lento perché la grafica è emulata. Sul Mac userà la scheda video: da misurare.
- Il modello preciso di scontorno pesa 16 MB e si scarica al primo avvio; quello veloce 250 KB.

## Comandi per il Mac

```bash
bash apex-cut/strumenti/controlla-mac.sh
bash apex-cut/prove/rischio/prova.sh /percorso/di/un/video/parlato.mp4
```
