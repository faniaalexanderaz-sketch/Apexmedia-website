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
