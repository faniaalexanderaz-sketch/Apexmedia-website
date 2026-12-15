# Tanaro Case · CRM (demo)

Demo per il portfolio di Apex Media: il gestionale interno di **Tanaro Case**, agenzia immobiliare
**inventata** di Alessandria con quattro agenti. Non è un sito vetrina: è il software con cui l'agenzia
gestisce acquirenti, venditori, immobili, visite e trattative. Tutti i nomi, i numeri e gli indirizzi
sono inventati (si dice nella schermata di accesso e nel badge "Demo · Apex Media").

## Rotte

| Rotta | Cosa c'è |
|---|---|
| `/` | Accesso senza password: "Chi sei oggi?", scelta di uno dei 4 agenti |
| `/oggi` | La tua giornata: visite in timeline, richiami, lead nuovi, mandati in scadenza, 5 KPI, provvigioni 6 mesi, immobili fermi > 90 gg |
| `/contatti` | Tabella virtualizzata, ricerca, filtri salvabili, azioni di gruppo; scheda in drawer con criteri e match |
| `/immobili` | Griglia (foto o planimetria) e mappa SVG con pin di prezzo; scheda con storico prezzo, visite, compatibili, mandato |
| `/immobili/nuovo` | Inserimento a 4 passi con bozza salvata da sola; al salvataggio "Hai N acquirenti per questa casa" + WhatsApp |
| `/match` | Tutti i match ≥ 75% non ancora proposti, per immobile: proponi, fissa visita, scarta con motivo |
| `/pipeline` | Kanban dnd-kit (mouse, pressione lunga su telefono, tastiera); "Persa" chiede il motivo |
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

- Direzione "studio d'architettura": planimetrie SVG a linea sottile generate dai locali
  (`src/lib/planimetria.ts`) al posto delle foto mancanti, nei vuoti, nel loader e nella 404.
- Colori (token in `src/app/globals.css`): petrolio #14524F guida, albicocca #F2A65A azioni, lilla
  #C9C2E0 stati secondari, pietra #EDE9E1 sfondo, carbone #1E1E1C testi; verde/ambra/rosso solo per stati.
  Colori agenti validati per daltonismo: Franco #008F84, Chiara #D4691F, Marco #6750CC, Elena #BF3F7A.
- Font solo **Familjen Grotesk** (interfaccia, cifre tabellari) e **Newsreader** (titoli, indirizzi,
  quartieri in corsivo). Icone solo Lucide.
- WhatsApp: i link sono `wa.me/?text=` **senza numero**, così la demo non scrive mai a persone reali
  (`DEMO_SENZA_NUMERO` in `src/lib/whatsapp.ts`).
- Foto: Unsplash (interni), ritoccate e salvate in `public/foto/`; circa metà immobili senza foto.
- Sito `noindex` ovunque (metadata, `robots.txt`, header `X-Robots-Tag`).

## Comandi

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # test del match
npm run build
```

## Vercel

Progetto `tanaro-case`, root directory `tanaro-case`. Deploy automatici da GitHub spenti
(`"git": { "deploymentEnabled": false }` in `vercel.json`): si pubblica a mano con `create_deployment`.
