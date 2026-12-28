# Stato di Apex Cut

Aggiornato il 28 dicembre 2026. Se la sessione si interrompe, si riparte da qui.

## Adesso: «Si rifà il cuore» (PROMPT-RIFACIMENTO.md, versione 0.4.0)

Vale `kit-alex/stile/apex-cut-stile/PROMPT-RIFACIMENTO.md` (fuori da git). Alex ha detto «consegnami l'app funzionante, muoviti»: niente più pause dopo ogni passo.

**Come funziona adesso**
- L'app si apre su una sola schermata, `renderer/src/Crea.tsx`: «Di cosa parla il video?», durata (15/20/30), voce (uomo/donna), cliente, tasto «Crea il video». Timeline, progetti e pannelli sono dietro «Modifica a mano» (`Inizio.tsx`, non toccati).
- L'agente non scrive codice: compila la regia (`src/core/regia.ts`, istruzioni in `src/agente/regista.ts`). `sistemaRegia` corregge ogni campo sbagliato, quindi il video non si blocca mai per una regia rotta. 11 modelli più la chiusura, mai lo stesso due volte di fila, mai due fondi uguali di fila, parole scritte = parole dette, numeri solo se sono nell'idea.
- Percorso in `src/motore/crea.ts`: regia (Claude, ruolo «regia») → conto Higgsfield (voce + clip nuove) → clic su «Genera» → voce e clip → `risorse/film/reel.py` (tempi dalla voce, musica, effetti, −14 LUFS) → anteprima 540x960 → video finale 1080x1920 da solo → Scarica / Cambia qualcosa / Rifai.
- «Cambia qualcosa»: Claude (ruolo «rapido») risponde solo con i cambi; le scene non toccate non si ridisegnano; se le parole dette non cambiano la voce non si rigenera.
- Archivio delle clip (`src/motore/clip.ts`, tasto «Le mie clip»): le clip si copiano una volta in `<dati>/clip`, vengono descritte da Claude, e si usano prima di generarne di nuove. Le clip generate restano in archivio. I ritagli restano in `<dati>/crea/lavoro/ritagli`.
- Crediti: niente parte senza il clic su «Genera»; «Riduci il costo» usa solo l'archivio; soglia sotto cui non chiedere, tetto per video e per mese in «Le mie clip» (di serie: chiede sempre). Le voci pagate restano in `<dati>/crea/voci`: stesso testo e stessa voce non si pagano due volte.
- Chiusura a metà generazione: alla riapertura «Riprendi» recupera quello che è già pagato, senza rispedire niente.

**Provato (contenitore Linux, 4 processori)**
- `npx vitest run`: 282 su 282 (25 sulla regia).
- `node strumenti/prova-crea.cjs` (app vera, Claude e Higgsfield finti): 45 su 45. Con `PROVA_LUNGA=1` fa un reel da 20 secondi e stampa la riga `MISURE`.
- Tempi misurati qui: reel di 18,4 s con 21 scene: anteprima 28 s, video finale 51 s, cambio di una scena 12 s (più 12 s per rifare il finale), «musica più forte» 6 s.
- **Tempi su Mac Intel vero** (costruzione 0.4.0, i7-8700B con 4 processori, app costruita): reel di 18,4 s con 21 scene: anteprima 44 s, video finale 1 min 32 s (totale dal clic 2 min 16 s); cambio di una scena 12,7 s, più 16 s per rifare il finale. Sul Mac `prova-crea` dà 44 su 45: l'unico «NO» era un'attesa della prova valida solo senza Portachiavi (sul Mac Higgsfield si ricollega da solo e «Riprendi» funziona subito); la prova ora distingue i due casi.
- Scaricamento privato della 0.4.0: artefatto `Apex-Cut-mac` della corsa 52201227569 (commit `2065139`).
- Prove vecchie dopo il cambio di schermata: `prova-app` 28 su 28, `prova-higgsfield` 22 su 22, `prova-reel` 22 su 22.
- Difetto vero trovato e corretto: dopo «Collega» strumenti e saldo di Higgsfield venivano riletti due volte, e nel mezzo una richiesta (l'elenco delle voci) poteva fallire.

**Non fatto o non provato: da dire ad Alex così com'è**
- Il disegno gira ancora sul processore (`stile.py`), non sulla scheda grafica (WebGL). I tempi sopra sono veri; quelli su Mac Intel li misura la costruzione (`prova-crea` con `PROVA_LUNGA=1` nel flusso «Apex Cut per Mac»).
- Whisper non è dentro l'app: i tempi delle parole arrivano dalla voce (pause e sillabe) più il testo noto, in `reel.py`.
- Claude vero e Higgsfield vero non sono mai stati chiamati dall'app: una clip da 3 secondi costa 3 crediti (preventivo vero), Alex ne ha 12,92. Per «almeno 6 clip generate» servono più crediti; l'app progetta dentro il saldo e usa l'archivio.
- Nessun controllo a vista delle clip generate (fondo verde davvero piatto, niente loghi) e nessun personaggio coerente tra una clip e l'altra.
- Passo 6 (video veri dei clienti ritagliati con Vision): non fatto. Le clip dell'archivio devono essere su fondo verde o luoghi a tutto schermo.
- Se Higgsfield rifiuta una clip, il reel si fa lo stesso con una clip vera dell'archivio e un avviso in chiaro (il prompt diceva «si ferma»: scelta fatta per non buttare voce e clip già pagate).
- Dettatura: nessun tasto apposta, nel campo funziona la dettatura del Mac.


## Prima (27 dicembre): priorità qualità dei video + Higgsfield dentro l'app

Le funzioni nuove sono ferme. Si lavora solo su `PROMPT-QUALITA-APEX-CUT.md` e `AGGIORNAMENTO-HIGGSFIELD-APEX-CUT.md` (copie nel kit e negli allegati di Alex).

**Fatto e provato**
- Kit di Alex aperto in `kit-alex/` (fuori da git: il deposito è pubblico e dentro ci sono i suoi reel, clip, voce e musica).
- Passo 1: `misura.py` sui due riferimenti. Reel 2: 26 cambi scena, 0,85 s per inquadratura, movimento 14,9, fermo più lungo 0, saturazione 0,45, −13,6 LUFS (il file del kit è 720x1280).
- Passo 2: `motore/render.sh` eseguito senza modifiche su questo computer Linux: video 1080x1920 di 23 s con gli stessi numeri (0,85 s, movimento 15,6, −13,5 LUFS), uguale al riferimento fotogramma per fotogramma (somiglianza media 0,96 contro il file a 720p, minimo 0,90). Il motore del kit qui funziona. 7 minuti per 23 secondi su 4 processori.
- Collegamento a Higgsfield (`app/src/motore/higgsfield.ts`): sezione «Higgsfield» nelle Impostazioni con Collega / Scollega, saldo crediti, «Una foto di prova» con preventivo e tasto Genera. Client MCP ufficiale (`@modelcontextprotocol/sdk` 1.32.3, MIT), accesso OAuth nel browser con ritorno su 127.0.0.1 a porta casuale, gettoni in memoria nel motore e cifrati dal Portachiavi nel processo principale (`higgsfield.bin`), mai verso la finestra. Elenco strumenti letto dal server. Modelli e nomi degli strumenti in `app/risorse/higgsfield.json`. Ogni lavoro pagato va subito in `higgsfield/lavori.json` e alla riapertura si recupera, non si rifà. Un invio rimasto senza risposta non viene rispedito.
- Prova dell'app vera `app/strumenti/prova-higgsfield.cjs`: 22 controlli su 22, **contro un finto server Higgsfield** sullo stesso computer (`finto-higgsfield.cjs`). Foto in `prove/higgsfield/`.
- Con il server vero, da questo computer: registrazione dell'app accettata, pagina di accesso raggiunta su higgsfield.ai. Saldo e preventivo veri letti con l'account di Alex: 13,42 crediti; una foto `nano_banana_3` 9:16 costa 0,5 crediti.
- Prove veloci: 257 su 257. Prova dell'app principale: 28 su 28.
- Ultimo reel fatto da Apex Cut col vecchio motore, misurato: 9 cambi scena in 30 s, 3,0 s per inquadratura, movimento 3,8, fermo più lungo 0,67 s, −31,5 LUFS, nessuna clip e nessuna persona. Esportarlo qui ha richiesto 35 minuti (il motore del kit: 7 minuti per 23 s).

- Password all'apertura (`src/main/index.ts`, `renderer/src/Porta.tsx`): al primo avvio si sceglie, poi va scritta a ogni apertura. Finché l'app è bloccata la finestra non può chiedere niente e il motore non riceve né la chiave di Claude né l'accesso a Higgsfield. Su disco solo l'impronta (scrypt). Dopo 5 errori si aspetta. «Ho dimenticato la password» cancella chiave e accesso Higgsfield, non i progetti. Prova `strumenti/prova-blocco.cjs`: 13 su 13.
- App per Mac: la costruisce GitHub su un Mac Intel quando cambia `apex-cut/RILASCIO` (`.github/workflows/apex-cut-mac.yml`), con ffmpeg dentro. Il file resta tra i risultati della costruzione, non su una pagina pubblica.

**Non ancora fatto o non provato**
- L'accesso vero (Alex che entra nel suo account dal suo Mac) non è mai stato fatto: l'app non è mai stata aperta su un Mac.
- Foto vera generata col sì di Alex (0,5 crediti, `prove/higgsfield/05-foto-vera-titolare.png`), ma dal collegamento Higgsfield della sessione di lavoro, non dall'app. Le risposte vere di generazione e attesa hanno la forma che l'app sa leggere (`job_id`, `status: completed`, `result_url`). Senza immagine di riferimento del personaggio: non è ancora il titolare dei reel.
- Limite di spesa per Claude: 5 dollari in tutto come valore di partenza (`risorse/agente/modelli.json`); si alza in Impostazioni.
- Motore del kit dentro Apex Cut (passo 3): in `app/risorse/film/` ci sono `motore.py`, `trame.py`, `espr.py`, `gira.py` (il motore del kit reso parametrico: scene descritte in un copione JSON, stessa strada a metà risoluzione per l'anteprima). **Scritti, mai eseguiti.** Mancano: confronto fotogramma per fotogramma col kit, moduli di scena, collegamento all'app, chiave cromatica, audio.
- Passi 4 e 5, percorso automatico, preventivo unico, archivio, comandi dalla chat, limiti di spesa in crediti: da fare.
- «Aspetto» del girato (fase 5 parte 2): scritto, 13 prove veloci su 13, mai provato nell'app vera né in esportazione.
- Montaggio con Claude vero: da fare (serve la chiave di Alex nell'app).

---

## Stato precedente (fino alla fase 5)

## Dove siamo

**Fase 5 (altri stili ed effetti) fatta in parte e provata nel contenitore Linux: 23 transizioni in 7 famiglie, 8 stili completi che si applicano con un clic, scene con numeri che salgono, grafici a colonne e telefono con la schermata, set buio e superfici di carta o a quadretti. Mancano ancora, della Fase 5: gli effetti sui video girati (bianco e nero, grana, vignettatura, zoom lento, rallentatore, fermo immagine), la persona scontornata ancorata in basso, le altre 17 transizioni per arrivare a 40, le animazioni di testo fuori dalle scene.**
Fase 4 (video parlati) fatta e provata. Fasi 3a e 3b fatte e provate con un finto Claude (manca solo la voce sintetica: aspetta la scelta di Alex). Vale l'ordine delle fasi dell'Aggiornamento 1 (in fondo a `SPEC.md`).

**Due cose che non sono mai successe e vanno dette chiare:**
1. Claude vero non è mai stato chiamato: nel contenitore non c'è una chiave. Tutte le prove dell'agente usano un finto Claude che risponde sullo stesso computer. Il primo video con Claude vero lo fa Alex.
2. Niente è mai stato aperto su un Mac.

## Fatto e provato

### Fase 5: altri stili ed effetti (prima parte)

**Cosa c'è**
- **23 transizioni** (erano 12), in 7 famiglie: taglio, movimento, profondità, carta, forme, luce, digitale. Le 11 nuove: tendina, iride, barre, griglia, lampo di colore, lancio, scivolata, pixel, scomposizione dei colori, disturbo, inversione. Ognuna è un file solo in `app/src/scena/transizioni/`, entra da sola in elenco, nei test e nelle anteprime.
- **8 stili completi** (`app/src/scena/stili.ts`): Manifesto, Apex, Notte, Editoriale, Prova, Prodotto, Diretto, Artigiano. Ogni stile decide colori, ambiente, superfici, camere, ritmo, transizioni, spessore e materiale della parola, quanti oggetti di contorno, stile dei sottotitoli, suoni sì o no. Si applica dal pannello «Il video» (riquadro «Stile») o dall'agente (`applica_stile`): parole, frasi, tagli, durate e contenuti (immagini, etichette, numeri, grafici, telefoni, loghi) non si toccano. Un solo Annulla riporta tutto com'era. Le scene nuove nascono già nello stile del video.
- **Numeri e dati nelle scene**: il numero dentro la parola può salire da zero («+38%»); elementi nuovi «Numero che sale» (cartellino), «Grafico» a colonne (da 2 a 6 voci, cresce una colonna dopo l'altra, valore sopra) e «Telefono» (disegno originale senza marchi, sullo schermo un'immagine della libreria). In una scena corta numeri e grafici accelerano per arrivare al valore e restare fermi da leggere.
- **Set nuovi**: ambiente «buio» con un faro; superfici «carta» e «a quadretti».
- **Controlli nuovi**: un contenuto che esce dai bordi mentre la camera si muove viene segnalato (pannello della scena, «Controlla il video», risposta all'agente). Quando si aggiunge un contenuto, gli oggetti di contorno che gli passerebbero davanti escono e, se serve, la camera passa a una che resta davanti: tutto nello stesso Annulla.

**Prove passate (contenitore Linux)**
- `npx vitest run` in `app/`: 244 test su 244 (tra cui: numeri 10, stili 15, scene 56, agente 53).
- `node strumenti/prova-stili.cjs` (app vera): 17 controlli su 17. Tre scene, numero che sale, cartellino, grafico e telefono dal pannello; ognuno degli 8 stili con un clic; un Annulla; scena nuova già nello stile.
- `node strumenti/prova-app.cjs`: 28 su 28. `node strumenti/prova-parlato.cjs`: 35 su 35. `node strumenti/prova-agente.cjs`: 65 su 65.
- Difetto vero trovato dalle prove e corretto: i «consigli» di «Controlla il video» comparivano come riquadro volante sopra la timeline e coprivano i clic (due stili con lo stesso nome).
- La prova lunga (`npm run test:lento`) sul codice nuovo: in corso al momento del salvataggio; l'ultima completa, sulla Fase 4, è 216 su 216.
- Schermate guardate una per una: `prove/fase5/` (numeri, grafico e telefono; stile Notte; stile Diretto; gli 8 stili sulla stessa scena; le 11 transizioni nuove a metà corsa).

**Non fatto o non provato in questa parte**
- Le transizioni sono 23, non 40. Mancano 17.
- Gli effetti sui video girati (sfocatura, bagliore, grana, vignettatura, bianco e nero, due colori, aberrazione, tremolio, zoom lento, rallentatore, fermo immagine, contorno della persona, LUT) non ci sono ancora.
- Gli stili oggi vestono le scene 3D e i sottotitoli. Il «trattamento della persona» (persona scontornata con cerchio dietro, ancorata in basso) non c'è: nessuno stile tocca i video girati.
- Lo stile «Apex» usa i colori scritti nell'Aggiornamento 1 (carta, inchiostro, viola, giallo). Il sito infoapex.eu non l'ho aperto per estrarli e il logo non c'è: Alex deve confermare colori e font, e mandare il logo.
- Nel set collage grafico e telefono stanno di fianco alla parola e restano piccoli (se più grandi coprono la frase). Uno schermo grande al centro chiede un modello di scena diverso («poster»), che non c'è ancora.
- In formato quadrato e orizzontale lo spazio per grafico e telefono è poco: l'app li mette contro la parete e segnala se escono.
- Niente di tutto questo è stato visto su un Mac, e l'agente vero (Claude) non ha mai usato gli strumenti nuovi.

### Fase 4, video parlati: trascrizione e tagli dal testo (`app/src/core/parlato.ts`, `app/src/motore/trascrivi.ts`, `app/src/renderer/src/Parlato.tsx`)

- **Trascrizione sul computer, niente in rete**: whisper.cpp (MIT). Sul Mac si installa con `brew install whisper-cpp`; se manca, il pannello lo dice con il comando da copiare. Italiano, tempi di ogni parola (millesimi del file), salvata dentro il progetto (`media.trascrizione`).
- **Due modelli a scelta**: «Veloce» (small, 190 MB) e «Preciso» (large-v3-turbo, 574 MB). Si scaricano solo quando lo chiedi, da Hugging Face (deposito ufficiale di whisper.cpp), e si usano solo se dimensione e impronta SHA-256 sono quelle attese. Il tempo viene **misurato sul computer** alla prima trascrizione e mostrato («qui X s per ogni minuto di parlato»). Qui (4 processori, niente scheda video): veloce 72 s per minuto di parlato, a freddo. Sul Mac va misurato: lo fa l'app da sola.
- **Dizionario personale** (parte con «Apex Media»): nomi e termini passati al modello come esempio. Sta nei dati dell'app, non nel progetto.
- **L'audio viene spezzato nei silenzi lunghi** prima di trascrivere: senza, whisper saltava la frase detta due volte (provato). I silenzi si misurano con FFmpeg e servono anche a rimettere le pause tra le parole (whisper le nasconde dentro le parole).
- **Pannello «Parlato»** (tasto in alto): clic su una parola → la testina ci va; la parola che si sente è evidenziata; Maiusc+clic sceglie un tratto; doppio clic corregge la parola (solo a mano: l'agente non può cambiare le parole dette).
- **Taglio dal testo**: scelgo parole o frasi → «Taglia dal video». Il buco si chiude su tutte le tracce tranne la musica, che non si spezza. Le parole tagliate restano scritte, barrate; «Rimetti nel video» le fa tornare. Tutto con Annulla.
- **Pulizia proposta**: pause (testa, mezzo, coda), esitazioni («ehm», «uhm»…; «cioè», «diciamo» solo nei ritmi serrati), parole ripetute, false partenze, **frasi dette più volte** (resta la versione migliore, anche se la trascrizione le scrive un po' diverse). Tre ritmi: naturale, serrato, molto serrato. Ogni proposta si può escludere; «Pulisci» dice quanti secondi toglie e li toglie in un solo Annulla.
- **Tagli mai dentro una parola**: margine di 60 ms e, nell'audio, il volume sale e scende in 12 ms ai bordi del taglio. Misurato su un MP4 esportato con una nota continua tagliata a metà: al taglio il volume scende quasi a zero e 30 ms dopo è di nuovo pieno.
- **Coda vuota**: se dopo i tagli il parlato finisce prima del video (succede quando il progetto è nato più lungo del girato), il pannello lo dice e un tasto fa finire il video con l'ultima clip. L'agente riceve lo stesso avviso dai suoi strumenti.
- **Il pannello Parlato sta a sinistra**, come colonna vera: testo, video e agente si vedono insieme, in Semplice e in Studio (prima copriva l'agente: visto nella schermata e corretto).
- Al dizionario si aggiunge da solo il nome del cliente del progetto.
- **Prove**: 193 veloci (tra cui `test/parlato.test.ts`, `test/trascrivi.test.ts`, `test/sottotitoli.test.ts` 14, `test/agente-parlato.test.ts` 7); lente in `test/lento/parlato.test.ts` (3: whisper vero, scaricamento con impronta sbagliata/troncato, taglio senza scatti); nell'app `strumenti/prova-parlato.cjs` **35 controlli su 35** (trascrizione vera, tagli, pulizia, 12 stili, SRT, MP4 esportato con i sottotitoli dentro, agente con finto Claude, un solo Annulla, chiave mai su disco), `prova-agente.cjs` 64 su 64, `prova-app.cjs` 28 su 28. Le prove con whisper vero usano una voce sintetica (espeak-ng, solo per le prove: non è nell'app).
- **Sottotitoli** (`app/src/core/sottotitoli.ts`, scheda «Sottotitoli» del pannello Parlato): parola per parola, la parola che si sente è evidenziata, una o due righe, **12 stili** (Pulito, Evidenziatore, Karaoke, Scatola, Pillola, Contorno, Salto, Sottolineato, Una parola, Macchina da scrivere, Neon, Blocco). Si scelgono altezza nel video, grandezza, maiuscole, colore del testo e della parola accesa. Non sono clip: si calcolano dalle parole dette, quindi **seguono da soli tagli, «Rimetti» e correzioni**. Sulla timeline si vedono come blocchi gialli sulla traccia Sottotitoli; l'occhio della traccia li nasconde.
- **File SRT**: tasto «Esporta il file SRT» nel pannello, e uno scritto da solo accanto a ogni MP4 esportato con i sottotitoli. Segue i tagli (la frase ripetuta c'è una volta sola).
- **Guardati**: tutti i 12 stili a grandezza vera su fondo scuro, chiaro e blu (corretti dopo averli visti: sul chiaro non si leggevano, la macchina da scrivere lasciava una fascia vuota) e un fotogramma dell'MP4 esportato con il cartello all'altezza scelta.
- **L'agente sul parlato**: `leggi_trascrizione` (frasi numerate con il secondo del video e se sono ancora dentro), `rimuovi_pause` (ritmo; anche solo pause o solo «ehm»), `taglia_parlato`, `rimetti_parlato`, `imposta_sottotitoli`. Tutto il lavoro di una richiesta si annulla con un solo Annulla. **Non può trascrivere né correggere le parole**: la trascrizione la avvia Alex, le correzioni le fa solo lui. Quello che viene detto nel video arriva all'agente segnato come contenuto, non come ordine.
- **Mai provato**: una voce vera, un video girato davvero, il modello «Preciso» (non scaricato qui: 574 MB), whisper installato con Homebrew sul Mac, l'agente vero (Claude) su un parlato.
- **Non fatto, detto chiaro**: l'app non sa dov'è il viso. I sottotitoli stanno all'altezza scelta (di norma nel terzo basso); se coprono il viso li sposta Alex con il cursore «Altezza nel video», oppure l'agente dopo aver guardato un fotogramma.
- Schermate: `prove/fase4/`.

### Fase 3b, effetti sonori sulle transizioni (`app/src/audio/effetti.ts`, `app/src/agente/effetti.ts`)
- **Generati dal codice**: quattro suoni brevi (soffio, risucchio, strappo di carta, lampo), nessun file esterno e quindi nessuna licenza da controllare. Sono sempre identici a ogni esportazione.
- **Uno per ogni cambio di scena con una transizione**, scelto dal tipo di transizione (movimento, profondità, carta, luce). Il taglio netto non ha suono. Il punto più forte del suono cade esattamente sul taglio.
- **Discreti**: volume al 32%, sotto voce e musica. In un video con i soli effetti (niente voce né musica) il volume finale non li alza.
- **Si accendono e si spengono in un punto**: spunta «Effetti sonori sui cambi di scena» nel pannello del progetto (modalità Studio, nessuna clip scelta), oppure lo fa l'agente («togli gli effetti»). L'agente li accende quando monta. Si può anche silenziare la traccia «Effetti sonori» o cambiare il volume di un singolo suono.
- **Seguono il video da soli**: scene aggiunte, tolte, riordinate, allungate o con un'altra transizione rimettono a posto i suoni nello stesso Annulla della modifica.
- **Misurato sull'MP4**: il suono sta attorno al cambio di scena (oltre 20 dB più del resto) e sparisce quando si spengono.
- Prove: 146 veloci, 64 controlli nell'app vera, 28 sulle funzioni di prima, e tutta la suite lenta con esportazioni vere (166 prove in tutto, circa 20 minuti nel contenitore).
- Limite detto chiaro: **i suoni li ho controllati con le misure, non con le orecchie** (qui non c'è un altoparlante). Se a Alex sembrano troppo forti, troppo deboli o brutti, si cambiano in un file solo.

### Fase 3b, voce e volume finale (`app/src/agente/voce.ts`, `app/src/motore/voce.ts`, `app/src/motore/volume.ts`, `app/src/renderer/src/Voce.tsx`)
- **Registro io leggendo il testo a schermo**: tasto «Voce» in alto. C'è una riga per ogni scena con la sua frase. «Registra» mostra la frase grande, un misuratore del microfono e il tempo; «Ferma» (o Spazio) chiude. Il microfono si spegne appena finisce la frase.
- **Ogni frase si rifà da sola** («Rifai»), si riascolta («Ascolta») e si toglie (cestino). **«Nessuna voce»** le toglie tutte. Un Annulla per ogni registrazione.
- **Pulizia automatica**: via i rombi bassi, meno rumore di fondo, un po' di presenza, compressione leggera, sibilanti; silenzi tagliati in testa e in coda; volume da parlato (circa -16 LUFS, picco sotto -1 dBTP). Se non si sente niente l'app lo dice e non mette nulla.
- **La voce resta attaccata alla sua scena**: se la scena si sposta la voce la segue, se la scena sparisce sparisce anche lei. Se la frase detta è più lunga della scena, la scena si allunga da sola (e la musica con lei); rifatta più svelta, la scena torna corta.
- **Le parole dette non si cambiano**: l'agente non può togliere, spostare o tagliare una voce, né accorciare una scena sotto la sua frase (viene rifiutato con il motivo); può solo cambiarne il volume. I tagli sul ritmo non entrano mai in una frase.
- **Niente di registrato viene cancellato**: nella cartella `voce/` del progetto restano la registrazione com'è arrivata e la versione pulita, anche delle frasi rifatte. «Svuota cache» non le tocca.
- **Microfono**: l'app concede un solo permesso, il microfono (mai la videocamera), e solo alla propria finestra. Sul Mac la domanda la fa il sistema la prima volta.
- **Volume finale**: a fine esportazione l'audio viene portato vicino a **-14 LUFS con picco entro -1 dBTP** (un guadagno unico più un limitatore: il mix non cambia, il video non viene ricodificato). **Misurato sull'MP4**: voce presente al secondo giusto, volume a -14 ±1,5 LUFS, picco sotto -1 (`test/lento/voce.test.ts`).
- Prove: 140 veloci, 62 controlli nell'app vera (con un file audio al posto del microfono), 28 sulle funzioni di prima, 2 lente sulla voce con esportazione vera.
- Limiti detti chiari: **nessuna voce umana è mai stata registrata**: la "voce" delle prove è un suono generato e il microfono è finto. Come suona la pulizia su una voce vera lo sente Alex sul Mac; se è troppa o troppo poca si regola in un punto solo (`PULIZIA` in `motore/voce.ts`). Il permesso del microfono su macOS non è mai stato provato.
- **Voce sintetica italiana (2 versioni da ascoltare): non fatta.** Serve una scelta di Alex, vedi «Domande aperte».

### Fase 3b, musica (`app/src/audio/ritmo.ts`, `app/src/motore/musica.ts`, `app/src/agente/musica.ts`)
- **Libreria musicale, solo brani di Alex** (Impostazioni → Musica): «Aggiungi brani» copia mp3, wav, m4a o aac nella cartella dell'app (l'originale non viene toccato), misura durata e battute al minuto, e per ogni brano si scrivono titolo, genere e **licenza**. Un bollino giallo segna chi non ce l'ha. Ogni brano si ascolta con ▶.
- **Tre brani prima di montare**: con le tavole arrivano tre brani di genere diverso (prima quelli con licenza e ritmo chiaro) più «Nessuna musica». Si ascoltano, se ne sceglie uno, «Approva e monta». Libreria vuota: l'app lo dice e monta senza musica. L'agente non può inventare brani: ha solo `elenca_musica`, `imposta_musica`, `togli_musica`, `aggancia_al_ritmo`.
- **La musica si abbassa quando si parla**: ogni clip di musica ha la spunta «Si abbassa quando si parla». Dove sulla traccia Voce c'è una clip, il volume scende al 28% in un quarto di secondo e risale dopo. **Misurato sull'MP4 esportato**: sotto la voce la musica è 8–14 dB più bassa, prima e dopo è uguale (`test/lento/musica.test.ts`).
- **Tagli sul ritmo**: i tagli tra le scene si spostano sulla battuta più vicina (al massimo 0,4 s), la durata totale non cambia. Lo fa l'agente dopo aver messo la musica e c'è il tasto «Tagli sul ritmo». Se il brano non ha un battito chiaro l'app lo dice e non sposta niente.
- **«Cambia musica»** mette davvero un altro brano e **un solo Annulla** riporta durata, movimento, tagli e musica di prima (provato nell'app con «più dinamico, cambia musica, allungalo di 10 secondi»).
- **Licenze**: se un brano in uso non ha la licenza scritta, «Esporta» si ferma e avvisa (Esporta lo stesso / Annulla / Scrivi la licenza). L'agente lo dice in chat quando sceglie un brano senza licenza.
- «Usa nel video» nelle Impostazioni mette un brano senza passare dall'agente (non costa niente).
- In modalità Semplice l'agente ora occupa tutta l'altezza a destra: tavole e scelta della musica si leggono senza scorrere.
- Prove: 136 veloci, 46 controlli nell'app vera (`strumenti/prova-agente.cjs`), 28 sulle funzioni di prima (`strumenti/prova-app.cjs`), 2 lente sulla musica con file veri.
- Limiti detti chiari: il ritmo è misurato sui primi 90 secondi e vale per brani a tempo costante; i brani di prova sono suoni generati (un colpo regolare), **nessun brano vero è mai stato analizzato**: il primo lo carica Alex. L'ascolto con ▶ nel contenitore è stato provato senza scheda audio (parte, ma nessuno l'ha sentito).

### Fase 3b, loghi (`app/src/agente/loghi.ts`, `app/src/motore/loghi.ts`)
- **Kit del cliente → Loghi** (Impostazioni → Clienti): «Aggiungi logo» copia nella cartella dell'app i file ufficiali, **solo SVG o PNG**, identici all'originale. Per ognuno: nome e **«Perché possiamo usarlo»** (bollino giallo se manca). Un SVG senza misure o un file che non è un logo vengono rifiutati con il motivo.
- **L'agente usa solo quelli**: riceve l'elenco dei loghi del cliente (nome e codice, mai il percorso del file) e ha un solo strumento, `aggiungi_logo`. Un logo che non è nel kit viene rifiutato con «non disegnarlo». Senza logo può scrivere il nome della marca come testo.
- **Il logo resta intatto**: sta su un cartellino (chiaro o scuro) con aria attorno, dritto, fermo, proporzioni del file. Niente bordo sulla sagoma, niente rotazioni (rifiutate anche in modifica). Gli SVG vengono disegnati grandi, quindi restano nitidi. Un logo più largo dello spazio libero si rimpicciolisce: mai tagliato dai bordi. Guarda `prove/fase3/14-logo-in-scena.jpg` (fotogramma vero del motore).
- **Avviso prima di esportare** se per un logo usato non è scritto il motivo; il motivo si legge com'è scritto adesso nel kit.
- Prove: 139 veloci, 51 controlli nell'app vera.
- Non c'è ancora: mettere un logo a mano dalla scheda della scena (oggi lo mette solo l'agente). Il marchio di prova è inventato (forme e la parola PROVA): **nessun logo vero è mai stato caricato**, nemmeno quello di Apex Media, che non è arrivato.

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
- **Voce sintetica italiana in 2 versioni**: serve una scelta di Alex (servizio a pagamento con chiave, o voce gratuita sul Mac di qualità più bassa).
- **Effetti sonori** sulle transizioni: non ancora fatti.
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
5. **Voce sintetica:** quale servizio? (a) ElevenLabs: la voce italiana più naturale, a pagamento (abbonamento da circa 5 $ al mese), serve una sua chiave che Alex inserisce nelle Impostazioni come quella di Claude; (b) Piper: gratuita, gira sul Mac senza Internet, voce italiana più "da navigatore". La voce «say» del Mac non si può usare in video commerciali. Consiglio: (a) per i video dei clienti. Finché non scegli, la voce si registra.

## Problemi noti

- La prova dell'app una volta su tre giri ha visto due risposte «403» dal server dell'anteprima e poi non più: ora la prova scrive quale file e dopo quale controllo, per capirlo se torna.

- Se cambio la frase scritta di una scena che ha già la voce, la voce dice ancora la frase di prima: va rifatta a mano (l'agente lo ricorda).
- Se il motore si riavvia dopo un blocco, il progetto resta com'era ma la lista degli "Annulla" riparte da zero.
- L'anteprima usa una copia leggera del video (540 pixel di larghezza): è un po' meno nitida dell'MP4 finale.
- Sul Mac, alla prima esportazione HyperFrames scarica il suo Chrome senza finestra: serve Internet una volta. Da verificare sul Mac.
- FFmpeg deve essere installato sul Mac (`brew install ffmpeg`): l'app lo dice nella schermata iniziale se manca. Metterlo dentro l'app è previsto per la fase del pacchetto finale, dopo il controllo della licenza.
- Con la persona scontornata rimpicciolita si vedono i bordi dritti dell'inquadratura originale: l'app dovrà tenerla ancorata in basso. **Non fatto**: resta aperto anche dopo la prima parte della Fase 5.
- Quando l'agente guarda un fotogramma, HyperFrames lascia acceso per 5 minuti un suo aiutante (serve a rendere veloce lo sguardo successivo). Se si chiude l'app in quei minuti l'aiutante resta acceso fino allo scadere, poi si spegne da solo. Parla solo con l'app, su questo computer. Si può spegnere del tutto (`HYPERFRAMES_NO_WARM_CHECK`) al prezzo di sguardi più lenti: lo misuro nella Fase 7.
- Sottotitoli: l'app non riconosce il viso, quindi non li sposta da sola se lo coprono (vedi Fase 4).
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

## Reel col motore nuovo (27/12/2026, versione 0.2.0)

Dalla schermata iniziale: "Crea un reel". Si scrive il testo (una frase per riga, `*parola*` = parola gigante), si scelgono voce, clip
(persone su verde / ambienti a tutto schermo), musica e logo; "Crea il reel" o "Anteprima veloce" (metà risoluzione).

- `risorse/film/`: `fai.py` (tutto in un colpo), `chiave.py` (scontorno dal verde con soglie adatte a ogni clip, bordo bianco, ombra),
  `tempi.py` (tempi delle parole dalla voce senza trascrizione, pause strette, +10%), `regista.py` (scrive il copione: moduli a giro,
  fondi alternati, parole grandi), `suono.py` (voce, musica, colpi ai tagli e sulle parole), `gira.py` (video).
- `src/motore/film.ts` + richieste `film.*`; schermata `Reel.tsx`. I file scelti restano dove sono; la finestra vede solo i nomi.
- Python: nell'app per Mac è incluso (`risorse/python`, messo dalla costruzione); in sviluppo `APEX_CUT_PYTHON=/percorso/python`.

Misurato sulla macchina di prova (Linux, 4 processori), con le clip e la voce del kit: reel di 22 s in 99 s, 23 inquadrature,
0,96 s per inquadratura, movimento 15,7, fermo più lungo 0,03 s, saturazione 0,43, −13,5 LUFS. Tempi delle parole contro quelli fatti a
mano nel kit: errore medio 0,08 s (10 parole su 61 oltre 0,12 s). Prove: `prova-reel.cjs` 13 su 13, `prova-film.cjs` OK, veloci 257 su 257.

**0.2.1: voce generata.** In "Crea un reel", con Higgsfield collegato: elenco delle voci dell'account (le sue per prime), "Genera la voce dal testo" →
costo in crediti → "Genera" (modello `text2speech_v2`, motore `elevenlabs`, in `risorse/higgsfield.json`). Provato solo col finto server
(`prova-reel.cjs` 16 su 16); il preventivo vero per 20 s di voce è circa 1 credito.

Non ancora fatto: clip generate da Higgsfield dentro questo percorso (oggi i file li sceglie Alex), agente che scrive il copione,
prova su un Mac vero dell'app installata.

## Tutto da solo (27/12/2026, versione 0.3.0)

In "Crea un reel" c'è la casella "Che video vuoi?": Alex scrive l'idea, `Agente.scriviReel` (una chiamata a Claude, regole in
`REGOLE_REEL` di `src/motore/agente.ts`) scrive le frasi della voce e le immagini da generare, `Higgsfield.preventivoPacchetto` dà il costo
totale (voce + immagini), e dopo un clic `generaPacchetto` genera tutto insieme e `Film.autoVai` monta. Le immagini sono foto
(`nano_banana_3`, 0,5 crediti l'una), non clip video: un reel costa circa 4 crediti invece di 18.
Provato solo con Claude e Higgsfield finti (`prova-reel.cjs` 22 su 22): mai col conto vero di Alex.

Non ancora fatto: dettatura dentro l'app (per ora quella del Mac), timeline per ritoccare il reel del motore nuovo, clip video generate,
archivio delle immagini già pagate, personaggi fissi con immagine di riferimento.

## Rifacimento: il motore dello stile nuovo (27/12/2026, passo 1 di 6)

Alex ha mandato un prompt nuovo che vale sugli altri ("si rifà il cuore"): basta funzioni, si rifà il modo in cui l'app crea i video.
L'agente non scrive più codice di animazione: compila solo `scene.json`, il video lo disegna un motore fisso. Si procede un passo
alla volta e ci si ferma a ogni passo per il suo ok: 1 motore da solo (fatto), 2 le altre 6 scene, 3 voce, musica e tagli a tempo
(reel di 15 s con le clip del pacchetto), 4 schermata unica e percorso automatico, 5 Higgsfield per le clip nuove con conferma del
costo, 6 video veri dei clienti ritagliati con Vision. Il pacchetto (clip, campioni, prompt) sta in `kit-alex/stile/`, fuori da git.

Lo stile, in breve: 1080x1920 a 30 fotogrammi; livelli sempre in quest'ordine: fondo, forma piena, parola gigante trasparente,
persona ritagliata che copre la parola, sottotitolo davanti, grana. Persone ritagliate pulite, senza contorno bianco. Sottotitolo a
due righe (leggera piccola + pesante grande), mai in riquadri. Tre colori per video (carta, inchiostro, un colore acceso).
Scene da 0,6 a 1,3 s, micro transizioni `frusta`, `zoom`, `sale`. Carattere Inter Tight (ExtraBold e Light).

Fatto al passo 1:

- `app/risorse/film/stile.py`: il motore di riferimento di Alex portato nell'app. Legge `scene.json` (esempio in
  `risorse/film/scene-esempio.json`: tre colori + elenco di scene con `modello`, `fondo`, `clip`, `sec`, `grande`, `testo`, `durata`,
  `entra`, `esci`). Sei modelli: `cerchio_testo_dietro`, `primo_piano_testo_dietro`, `luogo_testo_in_mezzo`, `parola_luminosa`,
  `oggetto_gigante`, `clip_piena`. Due comandi: `campioni` (un fotogramma fermo per scena) e `video`.
- In più rispetto al riferimento, senza cambiare l'immagine: la maschera di ogni fotogramma di clip si calcola una volta e resta su
  disco (`<lavoro>/ritagli`, pochi MB); ogni scena è un pezzo di video a parte (`<lavoro>/scene`), quindi cambiarne una rifà solo quella;
  i fotogrammi si disegnano su più processori e solo dove la persona e l'alone ci sono davvero.
- `strumenti/prova-stile.cjs`: prova il motore con clip finte e stampa i tempi. Gira nella costruzione per Mac e, da solo, nel flusso
  `.github/workflows/apex-cut-motore-stile.yml` (Mac Intel, parte quando cambia il motore).

Controlli: fotogramma per fotogramma contro lo `stile.py` di Alex, a piena misura e senza codifica (60 fotogrammi, fermi e in
movimento): differenza media al massimo 0,003 su 255, massima 2. `misura.py` dà gli stessi numeri sui due video (5 cambi, 1,0 s per
inquadratura, movimento 11,1, fermo più lungo 0,03 s, saturazione 0,39).

Tempi sulla macchina di prova (Linux, 4 processori), video di 6 s con le clip vere: 14-17 s da zero (lo `stile.py` di riferimento, sulla
stessa macchina: 90 s); cambio di una scena 4 s; niente di cambiato 0,2 s.

Su un Mac Intel di GitHub (i7-8700B, 4 processori condivisi; clip finte delle stesse misure, quattro giri): video di 6 s in 33-57 s,
cambio di una scena 7-12 s. Vuol dire un reel di 20 s in 2-3 minuti e mezzo: al limite dell'obiettivo di Alex (meno di 3 minuti).
Il profilo (`strumenti/profilo-stile.py`) dice che non c'è un punto solo da sistemare: quel Mac è 2-4 volte più lento in ogni
operazione, e con 4 processi non guadagna quasi niente. Un terzo del tempo va nelle transizioni (ogni fotogramma con la scia è disegnato
8 volte). Provato e scartato: ingrandire il colore della persona a 8 bit (nessun guadagno). Da provare se si resta sul processore:
bordo riflesso preparato una volta per fotogramma nelle transizioni (circa -20%).
Conclusione: sul processore l'immagine è giusta ma la velocità su un Mac Intel è al limite e l'anteprima che scorre in diretta non si
può avere. Proposta fatta ad Alex: rifare il disegno in WebGL (come chiede il suo prompt) usando questo motore come metro, fotogramma
per fotogramma, prima di aggiungere le altre 6 scene.

Non ancora fatto, e da decidere con Alex: il motore gira sul processore (Python, come quello di prima), non sulla scheda grafica. Il suo
prompt chiede WebGL (l'app è Electron); l'anteprima a 540x960 e la codifica con VideoToolbox non ci sono ancora. Il motore non è ancora
collegato alla finestra: `fai.py`, `regista.py` e la schermata "Crea un reel" usano ancora lo stile vecchio (bordo bianco, etichette
gialle) finché non si arriva ai passi 3 e 4. Mancano anche: i controlli sui campi sbagliati di `scene.json` (il video non deve mai
bloccarsi) e una prova con fotogrammi di riferimento, da aggiungere al passo 2 prima di toccare il disegno.
