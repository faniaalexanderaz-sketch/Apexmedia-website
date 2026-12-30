# Immobiliare Bellingeri · gestionale (demo)

Demo per il portfolio di Apex Media: il gestionale interno di **Immobiliare Bellingeri** (fino al 30/12/2026 si chiamava Tanaro Case; cartella, slug,
progetto Vercel e chiavi di localStorage tengono il nome vecchio), agenzia immobiliare
**inventata** di Alessandria con quattro agenti. Non è un sito vetrina: è il software con cui l'agenzia
gestisce acquirenti, venditori, immobili, visite e trattative. Tutti i nomi, i numeri e gli indirizzi
sono inventati (si dice nella schermata di accesso e nel badge "Demo · Apex Media").

## Rotte

| Rotta | Cosa c'è |
|---|---|
| `/` | Accesso senza password: titolo "Immobiliare Bellingeri", una riga su cos'è, la bacheca con le chiavi dei 4 agenti |
| `/oggi` | La tua giornata: visite in timeline, richiami, lead nuovi, mandati in scadenza, 5 KPI, provvigioni 6 mesi, immobili fermi > 90 gg |
| `/contatti` | Tabella virtualizzata, ricerca, filtri salvabili, azioni di gruppo; scheda in drawer con criteri e match |
| `/immobili` | Griglia (foto o planimetria) e mappa SVG con pin di prezzo; scheda con storico prezzo, visite, compatibili, mandato |
| `/immobili/nuovo` | Inserimento a 4 passi con bozza salvata da sola; al salvataggio "Hai N acquirenti per questa casa" + WhatsApp |
| `/match` | Tutti i match ≥ 75% non ancora proposti, per immobile: proponi, fissa visita, scarta con motivo |
| `/pipeline` | Kanban dnd-kit (mouse, pressione lunga su telefono, tastiera, oppure i tasti di fase nella scheda); "Persa" chiede il motivo |
| `/agenda` | Giorno/settimana, colore per agente, trascina sull'orario per creare, conflitti, promemoria WhatsApp |
| `/impostazioni` | Agenti, provvigioni, fonti, soglia "trattativa ferma", **Reset demo** |

Scorciatoie: `Ctrl/⌘ K` ricerca globale, `/` cerca nella pagina, `N` nuovo contatto, `I` nuovo immobile,
`G` poi `O C I M P A S` per le sezioni, `?` elenco completo.

## Dati

Niente database. Lo stato vive in **Zustand + localStorage** (chiave `tanaro-case-demo`), creato al primo
accesso da `src/data/seed.ts` (deterministico, date relative a oggi): 40 immobili, 120 contatti, 4 agenti,
30 trattative, 3 mesi di visite e attività. Se cambi la forma dei dati alza `VERSIONE_DATI` nel seed: i
browser con la versione vecchia ricaricano i dati di partenza.

I componenti **non toccano mai lo store direttamente**: leggono e scrivono solo tramite `src/lib/repo/`
(`getProperties`, `createContact`, `moveDeal`, `matchForProperty`…).

### Passare a Vercel Postgres

1. Crea le tabelle dai tipi in `src/lib/tipi.ts` (una per `Immobile`, `Contatto`, `Attivita`, `Visita`,
   `Trattativa`, `Incasso`, `EsitoMatch`, `FiltroSalvato`, più `impostazioni`). `criteri`, `storicoPrezzi`
   e `documenti` possono stare in colonne `jsonb`.
2. Riscrivi le funzioni di `src/lib/repo/index.ts` come Server Actions `async` con le stesse firme: le
   letture diventano query, le scritture `INSERT/UPDATE`.
3. Sostituisci `useDati()` con dati caricati dal server (o SWR) e togli `src/lib/store.ts`.
4. `src/lib/match.ts` resta uguale: è una funzione pura, già testata.

## Match

`src/lib/match.ts`: punteggio 0–100 da zona (25), budget (25), metri (14), locali (12) e piano,
ascensore, box, giardino, classe (6 ciascuno). Ogni criterio dà un esito ok / quasi / no, che diventa una
chip verde, ambra o rossa ("Budget +4%"). Tetti: fuori budget ≤ 50, zona lontana ≤ 60, troppo piccola ≤ 65.
Compatibile da 60, proposto in "Match" da 75. Test: `npm test` (10 casi).

## Design

Rifatto il 30/12/2026 (direzione "la bacheca delle chiavi", al posto dello "studio d'architettura").

- **Nome e titoli** (regola di Alex del 30/12/2026): il titolo grande dell'ingresso è il nome,
  "Immobiliare Bellingeri", con sotto una riga semplice su cos'è; nell'ingresso il marchio è solo il simbolo
  della chiave (`<Marchio compatto />`), dentro il gestionale è "Immobiliare / Bellingeri". I titoli delle
  schermate sono corti e normali (Contatti, Immobili, Agenda, Impostazioni, "Pagina non trovata"). Il
  riferimento degli immobili resta `TC-0000` (sta nei dati, nel repo e nel test del match). Il link finto
  alla scheda pubblica è `immobiliarebellingeri.example`.
- **Ingresso `/`**: la bacheca dell'agenzia. I tre numeri grandi dell'archivio compaiono da 1280 px in su,
  sotto diventano una frase. Ogni agente è una chiave vera ritagliata, appesa a un gancio,
  con una targhetta del suo colore (nome, ruolo, visite di oggi) fatta in CSS: si tocca la chiave e si
  entra. In fondo tre facciate ritagliate (villetta, palazzina ocra, condominio anni '60) su una riga di
  strada, con il cartello VENDESI fatto in HTML e i numeri veri dell'archivio. La bacheca si vede anche
  senza script (`agentiDiPartenza` in `src/lib/repo`).
- **Gestionale**: è software, quindi leggibilità prima di tutto. Testo base 16 px nero su bianco, niente
  sotto i 13 px, righe di tabella da almeno 48 px, numeri grandi per KPI e prezzi, un solo tasto pieno
  (cobalto) per schermata, barra in basso sul telefono con 5 voci (icona + testo). Sul telefono le tabelle
  larghe diventano elenchi ("Fermi da più di 90 giorni") o scorrono dentro il loro riquadro (grafico).
- Colori (token in `src/app/globals.css`): bianco #FFFFFF, nebbia #F3F4F6, carbone #17181A, cobalto
  #2346E8 solo per le azioni; verde, ambra e rosso solo per gli stati.
- Colori degli agenti, ricontrollati con una simulazione di protanopia e deuteranopia (distanza minima tra
  due agenti 15,8 in OKLab ×100; con i colori vecchi era 2,1) e tutti sopra 3:1 sul bianco:
  Franco #01544D, Chiara #CC7A00, Marco #17181A, Elena #E942A2. Sopra il colore il testo è bianco o
  carbone secondo la luminosità (`testoSu` in `src/components/ui/Avatar.tsx`).
- Font: **Wix Madefor Display** (titoli) e **Wix Madefor Text** (interfaccia), dai pacchetti
  `@fontsource-variable/*` e serviti dal sito (`src/app/fonts.ts`). Wix Madefor non ha le cifre tabellari:
  le colonne di numeri usano "Tanaro Num", le sole cifre 0-9 di Wix Madefor Text rese larghe uguali
  (`python3 scripts/cifre.py` rigenera `src/app/fonts/TanaroNum-*.woff2`; classe `.num`). I numeri grandi
  usano le cifre proporzionali (classe `.cifra`). Icone solo Lucide.
- Agenti senza ritratti: dentro il gestionale sono un cerchio del loro colore con le iniziali. Niente
  volti attribuiti a persone inventate.
- Ritagli (`public/ritagli/`, origine e prompt in `CREDITS.md`): chiave, mazzo di chiavi, villetta,
  palazzina, condominio. Stanno nell'ingresso, nel caricamento, negli stati vuoti e nella 404, mai nelle
  tabelle. Le planimetrie SVG (`src/lib/planimetria.ts`) restano al posto delle foto mancanti.
- Movimento: la chiave dondola una volta all'arrivo e quando la si tocca, il mazzo dondola nel
  caricamento (solo `transform`, rispettano `prefers-reduced-motion`). Dentro il gestionale solo
  transizioni di stato da 150–250 ms.
- Pipeline da tastiera: spazio prende la card, una freccia la sposta di una colonna intera, spazio la lascia.
- WhatsApp: i link sono `wa.me/?text=` **senza numero**, così la demo non scrive mai a persone reali
  (`DEMO_SENZA_NUMERO` in `src/lib/whatsapp.ts`).
- Foto degli interni: Unsplash, ritoccate e salvate in `public/foto/`; circa metà immobili senza foto.
- Sito `noindex` ovunque (metadata, `robots.txt`, header `X-Robots-Tag`). Avviso "Attività non reale"
  nell'ingresso e badge "Demo · Apex Media" nel gestionale.
- Tolti: Familjen Grotesk e Newsreader, petrolio/albicocca/lilla/pietra, i ritratti degli agenti
  (`public/agenti/`), la planimetria grande dell'ingresso, il viola di Marco.

## Comandi

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # test del match
npm run build
```

## Vercel

Progetto `tanaro-case`, root directory `tanaro-case`. Indirizzo previsto dopo il cambio di nome:
`immobiliare-bellingeri.vercel.app` (va aggiunto come dominio al progetto; quello vecchio era `tanaro-case.vercel.app`). Deploy automatici da GitHub spenti
(`"git": { "deploymentEnabled": false }` in `vercel.json`): si pubblica a mano con `create_deployment`.
