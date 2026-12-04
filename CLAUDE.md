# Apex Media

## Instagram skills (`/ig-*`)

The voice profile lives in the repo at `.claude/instagram/voice.md`. The skills
look for it at `~/.claude/instagram/voice.md`, which does not survive between
cloud sessions. Before running any `/ig-*` skill:

```bash
mkdir -p ~/.claude/instagram && cp -n .claude/instagram/*.md ~/.claude/instagram/
```

After a skill writes or updates `voice.md`, `swipe.md` or `log.md` in
`~/.claude/instagram/`, copy the file back into `.claude/instagram/` and commit
it.

`hookscore.py` is tuned on English: for Italian hooks use it only to discard
obviously weak options, not to pick the winner.

## YBD Studio (`ybd-studio/`)

Brand separato di Alex: video animati in abbonamento ("Your Brand, Dynamic"). Sito Next.js nella
cartella `ybd-studio/`, progetto Vercel `ybd-studio` (root directory `ybd-studio`), dominio previsto
ybdstudio.it. Leggi `ybd-studio/README.md` prima di toccarlo. Colori: Inchiostro #16121F, Panna
#F6F1E7, Lime #D4FF3A (poco), Corallo #FF5A4E, Lilla #B9A8FF; su Panna lime/corallo/lilla mai
come testo. Titoli Bricolage Grotesque, testi Inter Tight. Logo: proposta 3 (D con scia lime) in
`src/components/Logo.tsx`. I video del portfolio li manda Alex: non generarli. Niente recensioni o
numeri inventati: la leva è "posti fondatori". Home in `src/components/home/`: telefoni e
laptop disegnati in CSS (originali, niente marchi Apple) con i video veri dentro, animati
in 3D CSS con GSAP (laptop che si apre, telefoni a ventaglio). Sezione "Il metodo YBD" (`home/Metodo.tsx`): triplo hook, promessa, open loop, payoff, una sola azione, loop finale. Ogni testo entra con un effetto diverso: `data-entra` in `Movimento.tsx`.
Scartati da Alex: scena WebGL 3D e home "sala di montaggio" con timeline. Prezzi: Start 190,
Growth 290, Pro 490 (tetto dei piani social; video da 30 o 60 s a scelta, senza costi in più: un tasto nel modulo, `SceltaDurata.tsx`), pacchetto premium YouTube 1.990 (8 video oltre 10 min, `YOUTUBE` in `offerta.ts`), il resto "su richiesta" (`SU_RICHIESTA`).

## Studio (`/studio`)

L'area riservata del titolare: ufficio 3D degli agenti AI, conti, clienti e
lavori. Vive nel sito Next.js in `apex-media-site/` ed è online su
https://infoapex.eu/studio (password: variabile `STUDIO_PASSWORD` su Vercel).
Ogni merge su `main` la pubblica (progetto Vercel `apex-media-site`).

Prima di toccarla leggi `apex-media-site/README.md`, sezione "Studio", e
`apex-media-site/AGENTS.md`: questa versione di Next.js (16.4) è diversa da
quella che conosci, le guide sono in `node_modules/next/dist/docs/`.

Dove sta cosa:

- `src/lib/studio/`: `agenti.ts` (pianta dell'ufficio, stanze, percorsi,
  agenti e istruzioni), `dati.ts` (lettura e tutte le azioni), `promemoria.ts`,
  `piano.ts` ("Prepara il mese"), `claude.ts` (chiamata all'AI: Claude se c'è
  `ANTHROPIC_API_KEY`, altrimenti Gemini con `GEMINI_API_KEY`, in `gemini.ts`),
  `regole.ts` (regole fisse del cervello e tono confidenziale con Alex),
  `calcoli.ts`
- `src/components/studio/`: `StudioApp` (guscio, campanella), `Ufficio`
  (scena, promemoria, reparto cliente), `Team` (elenco a sinistra e chat),
  `Conti`, `Lavori`, `Moduli`, `scena/` (3D: `Scena`, `Arredi`, `Stanze`,
  `Personaggio` e `corpo.ts` (persone: volto, mani, capelli, divisa, pose),
  `Scrivanie` (computer, portatili, schermi vivi), `schermi.ts` (le app
  disegnate sugli schermi), `Esterni` (giardino e spa), `base`, `Piante3D`
  per i modelli 3D, `Statico` che unisce gli oggetti fermi)
- modelli 3D: in `public/studio/3d/`, presi da Poly Haven (CC0) in versione 2k e compressi con
  `npx @gltf-transform/cli@4 optimize ... --compress meshopt --texture-compress webp --texture-size 1024 --simplify`;
  mentre caricano si vede la versione disegnata, gli oggetti piccoli non fanno ombra
- stile: `src/app/(studio)/studio.css`

Database: Postgres (Neon dal Marketplace di Vercel), letto da `POSTGRES_URL`
o `DATABASE_URL`. Le tabelle `studio_*` si creano e si aggiornano da sole al
primo accesso: una colonna nuova va aggiunta anche in `aggiungiColonne` di
`dati.ts`. Senza database parte la modalità demo (dati di esempio in
`src/db/demo.ts`). Gli agenti scrivono davvero solo con `ANTHROPIC_API_KEY` o
`GEMINI_API_KEY` (oggi c'è la seconda).

La telecamera si muove da sola solo quando il titolare sceglie una zona o una
persona: non agganciarla a dati che cambiano (agenti, fumo, giro del relax).
Lo studio è fermo, in prima persona: niente joystick, niente spostamenti né
spostamenti con le dita. Due dita (o la rotellina) fanno solo lo zoom della
visuale (`camera.zoom` da 1 a 5, torna a 1 quando si cambia zona). Si cambia stanza toccando le zone in basso (grandi e
sopra la barra dell'iPhone, perché lo usa come web app); trascinando si gira
solo lo sguardo a destra e sinistra, sul posto (`Regia` in `Scena.tsx`).

Fluidità sul telefono: il livello di qualità si decide all'apertura e non
cambia più. Non far dipendere luci, ombre, riflessi o materiali da qualcosa che
cambia mentre gira (es. `PerformanceMonitor`): ogni cambio ricompila tutti i
materiali e blocca il telefono per secondi. Quando i fotogrammi calano scende
solo il "carico" (pixel ed effetti finali). `Preriscalda` compila in anticipo
anche gli oggetti nascosti. Tele animate (schermi, TV, feed) si aggiornano solo
da vicino. Il gioco della TV è in `scena/gioco.ts`, le luci arcobaleno in
`scena/LedArcobaleno.tsx`, il mini cinema (a sinistra, porta sul corridoio
centrale, poltrone rosse, console dal design originale, tablet) in
`scena/Cinema.tsx` con le misure in `CINEMA` di `agenti.ts`.

Come lavorare con il titolare:

- Rispondi in italiano, diretto e pratico: non è uno sviluppatore e usa
  spesso il telefono. Spiega i passaggi su Vercel uno per uno.
- Aggiungi e migliora, non riscrivere da zero. Se una modifica tocca il sito
  pubblico o i pannelli `/admin` e `/jenny`, chiedi prima.
- Per ogni modifica: `tsc`, `eslint`, `next build`, prova nel browser con
  Playwright (1440×900 e 390×844, `STUDIO_PASSWORD` di prova in locale),
  poi push diretto su `main` (il titolare non vuole PR: va pubblicato
  subito) e controllo che la versione nuova sia online.
- Vercel (piano gratuito) fa al massimo 100 deploy al giorno: spingi solo
  su `main`, non anche sul branch di lavoro (ogni push è un deploy), e
  raggruppa le modifiche in pochi push.
- Il repo è collegato a più progetti Vercel e ogni push li fa partire tutti:
  il limite di deploy si raggiunge in fretta. Se un push su `main` non crea
  il deploy, avvialo a mano con `create_deployment` usando lo SHA completo
  del commit di `main` (quello corto viene rifiutato).
- Il titolare non può scaricare né mandare file: tutto il lavoro lo fai tu,
  con modelli da librerie libere scaricabili senza account o costruiti nel
  codice.
- Niente copie di marchi o giochi esistenti (loghi Apple, PlayStation, GTA):
  design originali che danno la stessa sensazione.
- Il controllo Netlify `dulcet-raindrop` fallisce da prima dello Studio: non
  blocca il merge.

### Grafica dello Studio (fatto a novembre 2026)

Persone rifatte nel codice (`corpo.ts`: proporzioni da adulti, volto, mani,
nove tagli di capelli uguali ai ritratti, divisa con zip e tasche; pose
smorzate in `Personaggio.tsx`, telefono acceso ogni tanto), scrivanie con
computer tutto-in-uno e portatili, schermi con app leggibili (`schermi.ts`),
giardino con prato, albero e panchine, spa all'aperto sulla terrazza a destra
(`Esterni.tsx`, posti in `POSTI_RELAX` con attività `spa` e `sole`). Per
provare la qualità piena su un computer lento: `/studio?alta=1`. Sul telefono
i materiali sono più semplici e gli schermi si aggiornano solo da vicino:
tenerlo così.

### Ricevute (fatto a novembre 2026)

Il titolare non ha partita IVA: emette ricevute per prestazione occasionale
("fuori campo IVA"), niente XML/SdI. "Nuova ricevuta" (tasto € in alto e
"+ Ricevuta" in Conti) è in `components/studio/Ricevuta.tsx`: cliente (dalla
partita IVA si compila col registro VIES, `api/studio/piva`), pacchetti
`PACCHETTI` in `tipi.ts` (300/500/700 al mese, sito a prezzo libero, dominio),
azione `ricevuta.crea` in `dati.ts`. Il PDF (`lib/studio/pdf.ts`) rifà la sua
ricevuta originale: font e logo in `lib/studio/ricevuta/` (Inter dalla release
rsms 3.19: quello di Google Fonts perde lettere col subset di pdf-lib). I suoi
dati fissi (codice fiscale, residenza, IBAN, firme, numero di partenza) stanno
nella variabile `STUDIO_MODELLO` su Vercel, non nel codice (il repo è pubblico).

### Numeri ("Come sto andando")

Scheda "Numeri" dello Studio (`components/studio/Numeri.tsx`): soldi del mese
calcolati dalle ricevute (incassato, previsione, obiettivo, confronto col mese
scorso allo stesso giorno), "cosa fare adesso", numeri del sito e clienti che
rendono di più. Le visite di infoapex.eu le conta il sito stesso senza cookie:
`components/VisiteSito.tsx` (nel layout principale) e i contatti passati da
`track()` in `lib/track.ts` vanno a `api/track/sito`, tabella `sito_eventi`;
`lib/studio/andamento.ts` li riassume per `api/studio/numeri`. Il browser del
titolare non viene contato (lo Studio scrive `apex-titolare` in localStorage).
Instagram e social: non ancora collegati (servono gli account su Zernio).


## CORNER Concept Store (demo e-commerce)

Sito Next.js nella cartella `corner-concept-store/` del branch `claude/sharp-allen-ggow8k`
(non è su `main`; la versione vecchia è su `claude/zen-heisenberg-00phvx`). In home: sezione
"Eventi in negozio" (locandina dell'ultimo evento, elenco in `EVENTI` di `lib/drop.ts`: i Vintage
Barbour Days erano il 13 e 14 novembre, niente conto alla rovescia) e "Ricerca, passione e stile"
(`home/Metodo.tsx`). Tolta su richiesta di Alex la sezione "Gnute da Corner" con i ritratti in bianco
e nero: non rimetterla. Progetto Vercel `corner-concept-store`, Root Directory `corner-concept-store`.
Indirizzo da dare al cliente: https://cornerconceptstore.vercel.app (`cornerstore.vercel.app` è di
un altro). `NEXT_PUBLIC_SITE_URL` in produzione punta lì: sitemap, robots e canonical per Google.
Il progetto ha "Ignored Build Step" = `exit 0`, così i push sugli altri siti non lo ricostruiscono.
Per ripubblicarlo: metti `exit 1`, `create_deployment` con target production e `gitSource` del branch, poi
rimetti `exit 0`. Proposta per il cliente (3 pagine, stile CORNER, logo Apex Media):
`documenti/corner/Proposta-CORNER-Apex-Media.pdf`, sorgente `proposta-corner.html` (PDF con
Playwright, A4, `printBackground`).
