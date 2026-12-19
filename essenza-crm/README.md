# Essenza CRM

Gestionale clienti su misura per **Essenza d'Oriente** (centro benessere, Alessandria).
Interfaccia in cinese semplificato e italiano, app installabile su Mac e iPhone.

- Jenny (titolare) legge il cinese: modalità **中 + IT** (cinese in evidenza, italiano piccolo sotto).
- Alex (Apex Media, admin) legge l'italiano: modalità **IT**.
- Ognuno sceglie la sua lingua: barra laterale o Impostazioni → Il mio profilo.

## Stack

Next.js 15 (App Router) · TypeScript strict · Tailwind 4 · Postgres su Neon (regione Frankfurt) ·
Drizzle con migrazioni in `drizzle/` · Better Auth (email + password, passkey Touch ID / Face ID, sessioni di 30 giorni) ·
Vercel Blob (allegati e backup) · Framer Motion · next-intl.

## Dove sta cosa

| Cosa | Dove |
| --- | --- |
| Testi dell'interfaccia | `messages/zh-CN.json` e `messages/it-IT.json` (stesse chiavi, una riga per testo) |
| Pagina privacy | `src/content/privacy.ts` |
| Guida all'uso dentro l'app (`/guida`) | `src/content/guida.ts` (cinese + italiano, un passo per riga) |
| Compleanni e regali (`/compleanni`) | `src/components/birthdays/`, tabella `birthday_gifts`, azioni in `src/lib/actions/birthdays.ts` |
| Appuntamenti (`/appuntamenti`) | `src/components/appointments/`, tabella `appointments`, azioni in `src/lib/actions/appointments.ts`; "È arrivata" apre Registra visita con `appointmentId` |
| Messaggi WhatsApp pronti (`/messaggi`) | `src/components/messages/MessagesView.tsx`, liste in `messagesData()` di `queries.ts`; "già mandato" dalla tabella `message_log` |
| Tasto "+" (aggiungi tutto) e menu "Altro" del telefono | `src/components/shell/QuickAdd.tsx` |
| Listino di partenza, modelli WhatsApp | `src/db/base-data.ts` (poi si cambiano da Impostazioni) |
| Tabelle | `src/db/schema.ts`, migrazioni in `drizzle/` |
| Azioni (salvataggi, con controllo dei ruoli) | `src/lib/actions/` |
| Letture | `src/lib/server/queries.ts` |
| Schermate | `src/app/(app)/` e `src/components/` |
| Dati di prova (solo sviluppo/anteprima) | `src/db/seed.ts` |

### Correggere un testo

Apri `messages/it-IT.json` o `messages/zh-CN.json`, cambia la riga, salva. Le chiavi devono restare uguali
nei due file: `npm run check:i18n` lo verifica (e controlla anche che ogni chiave usata nel codice esista).

## Ruoli

- **admin** (Apex Media): tutto, compresi utenti, backup ed eliminazione definitiva dei clienti (GDPR).
- **titolare** (Jenny): tutto tranne la gestione utenti e i backup.
- **operatrice**: agenda, schede clienti e visite. Niente incassi, statistiche ed export.

Ogni modifica finisce nel registro attività (visibile all'admin nella scheda cliente).

## Comandi

```bash
npm install
npm run dev            # sviluppo: senza DATABASE_URL parte in modalità demo (dati di prova in memoria)
npm run build          # copia le migrazioni e, se c'è DATABASE_URL, le applica al database
npm run lint
npm run typecheck
npm run check:i18n
npm run build && npm run test:e2e    # test Playwright sulla modalità demo
npm run db:seed        # dati di prova su un database VUOTO di sviluppo (mai in produzione)
```

Accessi demo (solo modalità demo): `alex@apexmedia.demo`, `jenny@essenza.demo`, `lin@essenza.demo`,
password `essenza-demo-2026`.

## Variabili d'ambiente su Vercel

| Variabile | Valore | Note |
| --- | --- | --- |
| `DATABASE_URL` | si crea da sola | collegando Neon dal Marketplace (regione **Frankfurt, eu-central-1**) |
| `BETTER_AUTH_SECRET` | stringa casuale di 32+ caratteri | obbligatoria con il database |
| `BETTER_AUTH_URL` | `https://<dominio di produzione>` | es. `https://essenza-crm-eight.vercel.app` |
| `PASSKEY_RP_ID` | `<dominio di produzione>` senza https | le passkey valgono solo su questo dominio: se cambia, vanno rifatte |
| `BLOB_READ_WRITE_TOKEN` | si crea da sola | collegando un Blob store al progetto |
| `CRON_SECRET` | stringa casuale | protegge il backup notturno (`/api/backup`, ore 3:17 italiane) |
| `ADMIN_EMAIL` | email di Alex | solo per il primo accesso: crea l'admin se non c'è nessun utente |
| `ADMIN_PASSWORD` | almeno 10 caratteri | da cambiare dopo il primo accesso; poi le due variabili si possono togliere |

Senza `DATABASE_URL` l'app gira in **modalità demo** (banner in alto, dati che si azzerano), ma SOLO in anteprima
e in locale. In **produzione** (`VERCEL_ENV=production`) senza database l'app non parte: la pagina di accesso dice
"database non collegato" e i dati di prova non vengono mai caricati. Con il database parte vuota: solo listino,
modelli dei messaggi e il primo admin da `ADMIN_EMAIL`/`ADMIN_PASSWORD`.

## Backup

Ogni notte il cron di Vercel salva una copia JSON di tutti i dati in Vercel Blob (`backup/`),
e cancella quelle più vecchie di 30 giorni. L'admin può fare un backup subito o scaricare tutto da
Impostazioni → Dati.

## Sicurezza

Tutte le pagine passano dal middleware e da `requirePageUser`; ogni azione controlla il ruolo sul server.
Login limitato a 5 tentativi al minuto. Header di sicurezza e CSP in `next.config.ts`.
Il service worker (`public/sw.js`) non salva mai in cache le pagine con i dati dei clienti.

Guide: `docs/ISTRUZIONI-ALEX.md` (utente e passkey di Jenny) e `docs/GUIDA-JENNY.md` (installazione, cinese + italiano).
