# Demo PizzaClub

Dimostrazione riservata preparata da Apex Media per una catena di pizzerie: archivio clienti con tessera fedeltà,
prenotazioni, messaggi e incassi per 15 locali. Una sola idea: ogni persona che entra o prenota diventa un cliente che
si può far tornare. Fuori dalla demo, per scelta: magazzino, turni, fatture, ordini, menu, consegne.

Clienti, prenotazioni e incassi sono inventati. I locali e gli orari vengono dal sito ufficiale (dicembre 2026).

## Avvio

```bash
npm install
npm run dev
```

Servono le variabili di `.env.esempio` in `.env.local`. Senza `DATABASE_URL` parte un archivio provvisorio in memoria
(PGlite): va bene per guardare, non per una chiamata, perché ogni server ha la sua copia.

## Riservatezza (il repository è pubblico)

- Logo e foto del cliente stanno solo in `materiali.bin`, cifrato: `npm run dev` e `npm run build` lo aprono con
  `CHIAVE_MATERIALI`. Per aggiornarlo: file in `.materiali/`, poi `node scripts/cifra-materiali.mjs`.
- Codici di accesso, nome del referente e chiavi sono solo variabili su Vercel.
- Prezzi e PDF di presentazione non entrano mai in chiaro nel repository: stanno in `presentazione.bin`, cifrato. Si apre
  con `node scripts/cifra-presentazione.mjs apri` e si richiude con lo stesso comando senza `apri`.

## Dove sta cosa

- `src/data/locali.ts`: locali, orari, chiusure, eccezioni. Unico posto dove si cambiano.
- `src/lib/seme.ts`: genera 1.800 clienti, 120 persone in lista d'attesa e 120 giorni di storia, ricalcolati da oggi.
- `src/lib/conti.ts`: incassi, confronti a parità di aperture, previsioni (media degli ultimi 4 stessi giorni aperti).
- `src/lib/gruppi.ts`: definizioni di Nuovo, Abituale, Manca da un po', Vicino al premio, Compleanno.
- `src/lib/repo/`: tutte le letture e scritture. Il limite della vista Locale si applica qui, sul server.
- `src/lib/fiore.ts` e `components/Margherita.tsx`: la margherita a 8 petali e il petalo che si colora.
- `src/lib/segnaposto.ts`: PDF stampabili con QR (tavolo, cassa, cartone).
- `src/app/globals.css`: tutto lo stile.

Gli elenchi si aggiornano da `/api/polso` ogni 2 secondi (1 in Presenta), solo a pagina visibile.
I dati inseriti da persone vere si cancellano da soli: quattro giri al giorno (`vercel.json`) tolgono ciò che ha più di
16 ore, quindi mai oltre 24.

## Regole

Nero per menu e testate, bianco per lavorare, rosso #DB001B solo per azioni e dati importanti; taglio diagonale solo nella
testata; Poppins. Vietati sfumature, vetro, ombre, file di riquadri con icona e numero, etichette maiuscole spaziate,
emoji, punti esclamativi e le parole da gergo marketing. Nessun messaggio viene mai spedito. `noindex` ovunque.

## Prove

```bash
npm test
```

`test/browser/percorso.cjs` fa il giro completo con due sessioni separate (40 controlli). Termina con "Ricomincia la
demo": non lanciarlo sul sito mentre qualcuno lo sta guardando.

## Pubblicazione

Progetto Vercel `apex-demo-pizzaclub` (root directory `demo-pizzaclub`), deploy automatici spenti, si pubblica con
`create_deployment`. Il database è Neon, dallo Storage di Vercel: le tabelle si creano da sole.
