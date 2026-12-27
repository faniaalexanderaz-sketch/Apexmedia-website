# Decisioni tecniche

Una riga per scelta, con il motivo. Le più recenti in fondo.

| Data | Scelta | Motivo |
|---|---|---|
| 27/12/2026 | Il progetto vive in `apex-cut/` dentro il repository `Apexmedia-website` | È l'unico repository collegato alla sessione. Attenzione: il repository è pubblico, quindi anche il codice di Apex Cut lo è (vedi STATO.md, domande aperte). |
| 27/12/2026 | Motore delle scene: HyperFrames 0.10.75 (Apache 2.0), versione bloccata | La prova del rischio è riuscita: video, persona scontornata, testo dietro la persona e testo 3D escono uguali in anteprima ed esportazione. Versione bloccata perché il progetto cambia quasi ogni giorno. |
| 27/12/2026 | Anteprima: il player `@hyperframes/player` dentro la finestra di Electron, con la pagina compilata da `bundleToSingleHtml` di `@hyperframes/core/compiler` | È lo stesso HTML che viene esportato: un solo motore di disegno. Senza la compilazione il player non trova la timeline (provato). |
| 27/12/2026 | Esportazione: `hyperframes render` (Chrome senza finestra + FFmpeg) lanciato dal motore interno | È il percorso ufficiale e dà fotogrammi esatti. Nella prova: SSIM 0,98–0,99 rispetto all'anteprima. |
| 27/12/2026 | Scontorno: MediaPipe `tasks-vision` 1.5.0 (Apache 2.0) in una finestra nascosta di Electron, modello preciso `selfie_multiclass` e modello veloce `selfie_segmenter` | Confrontato con lo scontorno integrato di HyperFrames (`u2net_human_seg`): quello lascia pezzi di sfondo ed è lento (1,8 fotogrammi/s). MediaPipe è pulito anche sui capelli ricci e il modello veloce supera i 20 fotogrammi/s senza scheda video. |
| 27/12/2026 | Stabilizzazione della maschera: media nel tempo che filtra i cambi piccoli e segue subito quelli grandi, poi bordo morbido | Toglie il tremolio ai bordi senza lasciare scie quando la persona si muove. |
| 27/12/2026 | Persona scontornata salvata come WebM VP9 con canale alfa | È il formato che HyperFrames documenta per il "testo dietro la persona"; l'alfa arriva intatto nell'MP4 (provato). |
| 27/12/2026 | Testo 3D: font convertito nel motore interno in formato "typeface" con `opentype.js` (MIT) e inserito nella pagina | Il caricatore TTF di Three.js scarica una libreria da internet: vietato durante l'esportazione. Così funziona senza rete e con qualsiasi font TTF/OTF. |
| 27/12/2026 | Librerie (GSAP, Three.js, font) copiate dentro il progetto, mai caricate da internet | Regola del motore: nessuna richiesta di rete mentre si disegna un fotogramma. Serve anche per lavorare senza connessione. |
| 27/12/2026 | GSAP 3.15.1 con licenza standard gratuita | Gratis anche per uso commerciale. Vieta solo gli strumenti che fanno concorrenza al costruttore di animazioni di Webflow: un editor video interno all'agenzia non lo è. Se un giorno Apex Cut viene venduto ad altri, va riletta. |
| 27/12/2026 | Three.js 0.188 (MIT), Electron 45.8.2 (MIT, esiste la versione Mac Intel x64) | Licenze libere. Versioni bloccate. |
| 27/12/2026 | Server locale dell'anteprima: solo `127.0.0.1`, porta casuale, codice segreto nuovo a ogni avvio nel percorso | Richiesto dalla specifica; già così negli script di prova. |
| 27/12/2026 | Niente Remotion | Richiesto dalla specifica (licenza aziendale). |
| 27/12/2026 | Tutti i tempi del progetto sono fotogrammi interi, mai secondi con la virgola | I tagli cadono sempre su un fotogramma esatto; niente arrotondamenti diversi tra anteprima ed esportazione. |
| 27/12/2026 | Ogni modifica è un "comando" con schema rigoroso (Zod); annulla/ripeti con le differenze di immer | Il mio clic e l'azione dell'agente passano dalla stessa strada. Un gruppo di comandi si annulla con un solo Cmd+Z. |
| 27/12/2026 | Il file di progetto è scritto con le chiavi in ordine e in modo atomico (file temporaneo, poi rinomina); 40 versioni di scorta | Dopo un annulla il file torna identico byte per byte (provato con 3000 sequenze casuali). Se la corrente salta, il file non resta a metà. |
| 27/12/2026 | Due clip non possono sovrapporsi sulla stessa traccia | Regola semplice da capire e da controllare; per sovrapporre si usano tracce diverse. |
| 27/12/2026 | Il video porta il suo audio come clip separata sulla traccia Voce | È la regola di HyperFrames (video muto + audio a parte) e permette di regolare o togliere il suono senza toccare l'immagine. |
| 27/12/2026 | Esportazione: copie di lavoro degli originali nella cache (cloni APFS, senza occupare spazio), tolte a fine lavoro. Niente collegamenti simbolici | HyperFrames rifiuta apposta i collegamenti che escono dalla cartella del progetto: non aggiro la protezione. Con i collegamenti l'MP4 usciva senza audio (trovato dal test). Su un disco diverso la copia è vera e prima controllo lo spazio. |
| 27/12/2026 | Se durante l'esportazione un video o un audio non si carica, l'esportazione fallisce con un messaggio | Meglio un errore chiaro che un MP4 con un buco. |
| 27/12/2026 | App costruita con electron-vite 6 (Vite 8), React 19, zustand; motore in un processo separato (`utilityProcess`) | Se il motore si blocca la finestra resta viva e lo riavvia da sola riaprendo il progetto (provato). |
| 27/12/2026 | Finestra: `contextIsolation` attivo, `nodeIntegration` spento, `sandbox` attiva, un solo ponte con 8 funzioni fisse; ogni richiesta è validata due volte (processo principale e motore) | Richiesto dalla specifica. Provato: la finestra non vede Node e un messaggio non previsto viene rifiutato. |
| 27/12/2026 | La finestra non può uscire su Internet: regole della pagina (CSP) più un filtro che lascia passare solo i file dell'app e `127.0.0.1` | Le scene, anche quelle che scriverà l'agente, girano senza rete. Provato: una richiesta verso un sito esterno viene bloccata. |
| 27/12/2026 | Anteprima: a ogni modifica la pagina nuova si carica dietro quella vecchia e la sostituisce quando è pronta | Niente lampi neri mentre si monta. |
| 27/12/2026 | Solo nell'anteprima, una piccola "guardia" controlla che il fotogramma mostrato da fermo sia quello chiesto e, se no, lo richiede | Dopo spostamenti molto rapidi il browser a volte lasciava a schermo un fotogramma vecchio (trovato dalla prova automatica). L'esportazione non ne ha bisogno. |
| 27/12/2026 | Un'app aperta dal Dock non vede Homebrew: il motore aggiunge `/usr/local/bin` e `/opt/homebrew/bin` al percorso dei programmi | Altrimenti FFmpeg non si trova quando l'app non parte dal Terminale. |
| 27/12/2026 | Schermata iniziale "Che video vuoi creare?": per ora quello che scrivo diventa il nome del progetto, con formato e durata veri | L'agente arriva nella Fase 3: fino ad allora niente tasti finti. Il campo diventerà l'idea da cui parte il video. |

