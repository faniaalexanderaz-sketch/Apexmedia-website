# Kinetica · Functional Training Studio (demo Apex Media)

Demo per il portfolio di Apex Media: una palestra boutique **inventata** ad Alessandria.
Mostra un sistema completo e collegato, non solo un sito:

| Parte | Rotta | A cosa serve |
| --- | --- | --- |
| Sito pubblico | `/` | Genera contatti: orari con posti liberi, prezzi, trainer, prova gratuita in 3 passi |
| Area clienti (PWA) | `/area` | Prenota/disdici, lista d'attesa, QR per il check-in, presenze, rinnovo finto |
| Gestionale | `/gestionale` | Dashboard, CRM a colonne trascinabili, iscritti, calendario, incassi con CSV |
| Accesso demo | `/accesso` | Due pulsanti: entra come cliente o come titolare (nessuna password) |

Attività non reale: dati, persone, numeri e recensioni non esistono. Il footer lo dice.

## Collegamenti tra le parti

- La **prova gratuita** del sito crea un lead nel CRM (colonna "Nuovi", fonte "Sito web", data e ora).
- Una **prenotazione** dall'area clienti fa salire i posti nel calendario del gestionale.
- Un lead segnato **"Iscritto"** diventa cliente con abbonamento: compare in Iscritti e
  il pagamento entra negli incassi del mese.
- Le schede aperte dello stesso browser si aggiornano da sole (evento `storage`).

## Dati: oggi localStorage, domani Postgres

Non c'è database. Lo stato vive in uno store Zustand (`src/lib/store.ts`) salvato in
`localStorage` (chiave `kinetica-demo`) e generato al primo avvio da `src/data/seed.ts`
(60 iscritti, 25 lead, 8 corsi, 3 trainer, 6 mesi di incassi), con date relative a oggi.
"Reset demo" nel gestionale rigenera tutto.

I componenti **non toccano mai lo store direttamente**: leggono e scrivono passando da
`src/lib/repo/index.ts` (`getMembers()`, `getLeads()`, `createLead()`, `bookLesson()`,
`convertLead()`, `moveLesson()`, ...). Per passare a Vercel Postgres (o Neon):

1. creare le tabelle con gli stessi campi dei tipi in `src/lib/tipi.ts`
   (`iscritti`, `lead`, `lezioni`, `pagamenti`, più `attivita` del lead);
2. riscrivere le funzioni di `repo/` come Server Actions / route handler che fanno le query
   (le firme restano uguali, diventano `async`);
3. sostituire `useDati()` con il caricamento dal server (o SWR) e togliere `localStorage`.

Le regole (disdetta fino a 2 ore prima, lista d'attesa che scala da sola, collisioni nel
calendario, carnet da 10 ingressi) stanno già in `repo/` e si portano così come sono.

## Scelte

- **Next.js 16** (App Router) + TypeScript + Tailwind v4 (token in `src/app/globals.css`).
- **GSAP + ScrollTrigger** solo sul sito, caricato in differita (`src/lib/gsap.ts`).
  **Framer Motion** solo nel gestionale, per transizioni brevi. `prefers-reduced-motion` rispettato.
- **Font**: solo Syne (titoli, Google Fonts via `next/font`) e General Sans (Fontshare, file in
  `src/app/fonts/`). General Sans non ha cifre tabellari: `GeneralSansNum-*.woff2` è un
  sottoinsieme con le sole cifre a larghezza uguale, usato dalla classe `.num` per KPI e prezzi.
- **Colori**: cobalto #2340D9, arancio #FF5B1F (solo azioni e stati, testo grafite sopra),
  cipria #F2C4CE, gesso #F7F7F2, grafite #16181D.
- **WhatsApp**: i contatti finti aprono `wa.me/?text=...` senza numero (nessun messaggio
  a persone reali); i numeri scritti a mano nel modulo aprono `wa.me/39...` col testo pronto.
- **Foto**: Unsplash (licenza libera), in `public/img/`, ritoccate su toni freddi.
- `/area`, `/gestionale` e `/accesso` sono `noindex`; il sito ha meta, Open Graph e
  schema.org `ExerciseGym` con orari.

## Comandi

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

Vercel: progetto `kinetica`, root directory `kinetica`. `vercel.json` salta il deploy
se il commit non tocca questa cartella. Variabile facoltativa `NEXT_PUBLIC_SITE_URL`.
