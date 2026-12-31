# Banco · Bottega Galimberti (demo Apex Media)

Demo per il portfolio di Apex Media: cassa, fatturazione elettronica e conti per una gastronomia
**inventata** ad Alessandria (salumi, formaggi, piatti pronti, vini, cesti regalo, catering per aziende).

> **DEMO – nessun documento ha valore fiscale.** Banco non è un registratore telematico, non invia nulla
> all'Agenzia delle Entrate né allo SdI. Ogni scontrino, fattura, PDF, XML ed export porta la scritta
> "DEMO – documento senza valore fiscale". L'invio allo SdI è simulato con ritardi e scarti finti.

| Sezione | Rotta | Chi la vede |
| --- | --- | --- |
| Accesso demo | `/` | tutti: "Entra come titolare" / "Entra come commessa" (nessuna password) |
| Cassa | `/cassa` | titolare e commessa (la commessa vede solo i suoi scontrini di oggi) |
| Fatture | `/fatture`, `/fatture/[id]` | titolare |
| Clienti | `/clienti`, `/clienti/[id]` | titolare |
| Articoli | `/articoli` | titolare |
| Conti | `/conti` | titolare |
| Chiusura giornaliera | `/chiusura` | titolare |
| Impostazioni (registro azioni, reset demo) | `/impostazioni` | titolare |

## Cosa fa

- **Cassa** (pensata per tablet orizzontale): reparti, ricerca, codice a barre da tastiera (o "Prova"),
  articoli a peso con tastierino dei grammi e bilancia simulata, sconti per riga o sul totale, nota,
  scontrino sospeso. A destra lo **scontrino termico dal vivo**: ogni riga esce dalla testina, al
  pagamento si allunga con totale, IVA per aliquota e pagamento, poi si strappa e va nell'archivio.
  Pagamenti: contanti con resto e tagli suggeriti, carta (POS simulato), misto, buono pasto.
  Scorciatoie: F1 contanti, F2 carta, Canc togli riga, Esc svuota. Dallo scontrino: WhatsApp,
  PDF, **Trasforma in fattura** (righe e totale identici al centesimo).
- **Fatture**: numerazione progressiva per anno senza buchi (assegnata solo all'emissione),
  anteprima A4 dal vivo, bollo 2 € automatico, Natura per le operazioni senza IVA, bonifico/RiBa,
  percorso SdI simulato (circa 1 su 6 scartata con codice e spiegazione in italiano semplice,
  "Correggi e reinvia"), note di credito collegate, PDF e XML FatturaPA (FPR12).
- **Clienti e articoli**: dati fiscali validati (P.IVA con cifra di controllo, CF, codice destinatario
  o PEC, CAP, provincia), fatturato annuo e fatture aperte; prezzi, aliquota, scorta minima.
- **Conti**: 5 numeri chiave, incasso giorno per giorno (banco/fatture), affluenza per ora,
  top 10 per margine, scadenzario con solleciti, **.zip per il commercialista** (CSV corrispettivi,
  CSV fatture, cartella XML, LEGGIMI). Ogni grafico ha la vista tabella.
- **Chiusura**: corrispettivi per aliquota e per metodo, annulli, conta del cassetto per tagli con
  differenza evidenziata, timbro CHIUSA, riepilogo stampabile.
- **Ruoli**: la commessa vede solo la cassa; un annullo chiede l'ok del titolare (approvazione demo).
  Ogni annullo finisce nel registro in Impostazioni.

## Calcoli fiscali (`src/lib/fiscal/`, con test)

Importi sempre in **centesimi interi**. Al banco i prezzi sono IVA inclusa e l'IVA si scorpora per
aliquota sul totale; in fattura i prezzi sono netti, arrotondati per riga, imposta arrotondata una
volta per aliquota (come vuole il tracciato FatturaPA). Lo sconto sul totale si ripartisce sulle
righe col metodo del resto maggiore. Test: `npm test` (IVA multi-aliquota, sconti, arrotondamenti,
resto, conversione scontrino → fattura su 200 casi, P.IVA/CF, numerazione, XML, CSV di chiusura).

## Dati: oggi localStorage, domani Postgres

Niente database: store Zustand (`src/lib/store.ts`) salvato in `localStorage` (chiave
`banco-galimberti-demo`), generato al primo avvio da `src/data/seed.ts`: 80 articoli in 6 reparti,
25 clienti business, 3 mesi di vendite, 40 fatture in stati diversi. "Azzera la demo" in Impostazioni.

I componenti scrivono **solo** da `src/lib/repo/index.ts`. Per Vercel Postgres/Neon: tabelle con i
campi dei tipi in `src/lib/tipi.ts`, funzioni di `repo/` riscritte come Server Actions (stesse firme,
`async`), `useDati()` sostituito dal caricamento dal server.

## Cosa serve per la versione vera

1. **Fatturazione elettronica**: un intermediario accreditato allo SdI con API (es. un provider di
   fatturazione elettronica) che firmi, invii, riceva le notifiche (RC, NS, MC) e conservi a norma.
   Il nostro XML è già nel formato FPR12; lo stato simulato va sostituito dai webhook del provider.
2. **Scontrini**: un **registratore telematico** collegato (o un servizio di documento commerciale
   online / "scontrino elettronico" via API) che trasmetta i corrispettivi giornalieri. Banco diventa
   il gestionale che gli passa le righe; la chiusura vera la fa l'RT.
3. **POS** vero (integrazione col terminale o col servizio di pagamento) al posto della simulazione.
4. **Verifica del commercialista** su aliquote, nature, regime fiscale e tracciati di export.
5. Utenti veri con password o PIN, database, backup e conservazione dei documenti.

## Scelte

- Next.js 16 (App Router) + TypeScript + Tailwind v4 (token in `src/app/globals.css`), Framer Motion
  per animazioni brevi; `prefers-reduced-motion` rispettato (lo scontrino appare e basta).
- **Aspetto (30/12/2026, "il banco dall'alto")**: ingresso su fondo bianco con salumi, formaggi e olive ritagliati visti
  dall'alto che escono dai bordi (`public/ritagli/`, prompt in `CREDITS.md`) e cartellini gialli col prezzo VERO letto da
  `src/data/catalogo.ts`. Un tasto principale, "Entra come titolare". Dentro: menu inchiostro, articoli come tasti a colore
  pieno del reparto, totale come cifra più grande, "Incassa" unico tasto pieno. Nei Conti una cifra grande e quattro piccole.
- Font **solo** Figtree (interfaccia, 800 nei titoli) e Spline Sans Mono (importi, codici, scontrini). Nel PDF restano
  Spline Sans e Spline Sans Mono in TTF (`public/font-pdf/`). Icone: solo Phosphor.
- Colori: bianco, inchiostro #1B2340, rosso affettatrice #C4122F SOLO per le azioni (nel CSS si chiama ancora "bordeaux"),
  verde #2F7A55 (incassato), rosso scuro #A01F18 (errori, sempre con una parola accanto), giallo cartellino #F7E37A.
  Reparti: colori pieni in `REPARTI`. Grafici: banco #2F4BA8 e fatture #B07D12, verificati per daltonismo e contrasto.
- Tolti e da non rimettere: carta avorio, righe da registro, etichette maiuscole spaziate, bordo colorato a sinistra delle card.
- PDF (pdf-lib) e zip (fflate) generati nel browser. Sito `noindex`, PWA installabile.
- WhatsApp apre `wa.me/?text=...` senza numero per i clienti finti.

## Comandi

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # calcoli fiscali, dati demo, XML, conti
npm run lint
npm run build
```

Progetto Vercel `banco-galimberti`, root directory `banco-galimberti`. I deploy automatici da GitHub
sono spenti (`vercel.json`): si pubblica con un deploy manuale dello SHA completo.
