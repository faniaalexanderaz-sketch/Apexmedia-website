# Bagnarino s.r.l.

Sito di Bagnarino s.r.l. (registratori di cassa e stampanti Olivetti, corso Lamarmora 46, Alessandria).
Un solo obiettivo: far chiamare o far lasciare il numero dal modulo "Richiamami".

Next.js 16 (App Router) + TypeScript + Tailwind 4, pensato per Vercel.

## Pagine

| Indirizzo | Cosa c'è |
| --- | --- |
| `/` | Assistenza: titolo, servizi, modelli in evidenza, domande, modulo "Richiamami" |
| `/prodotti` | Solo piano Plus: catalogo con filtri, consulenza, promemoria della verifica |
| `/bagnarino` | Chi siamo, il negozio, il coworking, dove siamo |
| `/privacy` | Informativa |
| `/logo` | Pagina interna con il logo in tutte le versioni (non indicizzata) |

## Avvio in locale

```bash
npm install
npm run dev        # http://localhost:3000
```

Senza variabili d'ambiente funziona lo stesso: le richieste finiscono in un database in memoria e le email
non partono (nel terminale compare l'oggetto dell'email saltata). Controlli prima di pubblicare:

```bash
npm run typecheck && npm run lint && npm run build
```

## Dove si cambiano le cose

- **Dati del negozio** (telefono, orari, indirizzo, testi dei servizi, domande): `src/config/site.ts`.
  Un dato che manca è scritto come `daCompilare("...")` e sul sito compare in un riquadro tratteggiato
  `[[DA_COMPILARE]]`: cercali tutti con `grep -rn "daCompilare(" src`.
- **Prodotti**: `src/features/prodotti/data.ts`. Ogni prodotto ha `daVerificare: true` finché Marcella non
  conferma che è ancora a listino. Le card con `segnaposto` e i bollini "da confermare" si vedono solo in
  locale e nelle anteprime di Vercel, mai sul sito pubblico. Il prezzo compare solo se si compila `prezzo`.
- **Colori, caratteri, spaziature**: `src/app/globals.css`.

## Piano Plus e piano Base

Il sito nasce Plus (pagina Prodotti + promemoria della verifica). Per passare da Plus a Base:

1. apri `src/config/site.ts` e cambia `"plus"` in `"base"` nella riga `export const PIANO = ...`;
2. salva, fai commit e push;
3. Vercel ripubblica da solo: spariscono pagina Prodotti, link nel menu, modelli in home e promemoria.

Per tornare a Plus si rimette `"plus"`. Il codice Plus sta in `src/features/prodotti/` e
`src/features/promemoria/`; i dati già raccolti nel database restano dove sono.

## Variabili su Vercel

| Nome | A cosa serve |
| --- | --- |
| `POSTGRES_URL` | La scrive Vercel da sola quando colleghi il database (Storage → Neon) |
| `RESEND_API_KEY` | Chiave di resend.com per le email di avviso |
| `EMAIL_MITTENTE` | Mittente su un dominio verificato su Resend, es. `Sito Bagnarino <richieste@dominio.it>` |
| `EMAIL_DESTINATARIO` | Dove arrivano le richieste (se manca: info@bagnarino.it) |
| `CRON_SECRET` | Parola segreta lunga, a caso: protegge l'avviso giornaliero delle verifiche |
| `NEXT_PUBLIC_SITO_URL` | Indirizzo del sito senza barra finale, quando c'è il dominio |

Le tabelle `richieste` e `promemoria` si creano da sole alla prima richiesta.

## Modulo "Richiamami"

`src/components/form/CallbackForm.tsx` → `POST /api/richiamami` → tabella `richieste` + email al negozio.
Contro lo spam: campo trappola invisibile, massimo 5 invii ogni 10 minuti per indirizzo, controllo dei dati
sul server. Dalla pagina Prodotti si arriva con `/?tipo=stampante&modello=...#richiamami`: il modulo
sceglie già il tipo e scrive "Vorrei informazioni su: [modello]"; il modello finisce nella colonna `modello`.

## Promemoria della verifica (piano Plus)

Il cliente lascia nome, telefono, attività e data dell'ultima verifica. La scadenza successiva si calcola con
`INTERVALLO_VERIFICA_MESI` in `src/config/site.ts` (24 mesi: Provvedimento Agenzia delle Entrate n. 182017
del 28/10/2016, punto 1.7). Ogni mattina Vercel chiama `/api/cron/promemoria` (vedi `vercel.json`): cerca le
verifiche che scadono entro 30 giorni e non ancora segnalate, manda una sola email riepilogativa al negozio
e le segna come avvisate. Se l'email non parte, riprova il giorno dopo.

## Foto

- **Foto del sito** (`public/foto/`): finché mancano compare un riquadro "foto da scattare" con il nome del
  file. Per metterle: stesso nome, stessa cartella.
- **Foto dei prodotti**: gli originali stanno in `assets/prodotti-originali/` (presi dal vecchio sito, sono
  piccoli). `node scripts/prepara-foto.mjs` li porta tutti su fondo bianco 1200×900 in
  `public/prodotti/<slug>.webp`. Per sostituirne una con quella scattata in negozio: metti il file negli
  originali, aggiorna il nome in cima allo script e rilancialo. Mai foto generate o di altri marchi.

## Logo e icone

`python3 strumenti/logo.py` rigenera i file del logo in `public/brand/bagnarino-srl/`,
`node strumenti/icone.js` le icone del sito. Il marchio Olivetti è quello ufficiale e non va ritoccato.

## Numeri

Vercel Analytics e Speed Insights sono già montati. Gli eventi (`form_submit`, `click_tel`, `click_whatsapp`,
`click_coworking`, `promemoria_submit`, `click_prodotto`) si vedono nella scheda Analytics solo con il
piano Pro di Vercel; le visite si vedono anche con quello gratuito.

## Pubblicazione

Progetto Vercel con **Root Directory `bagnarino-srl`**. Il file `vercel.json` salta il deploy quando un
commit non tocca questa cartella.

## Modifiche di dicembre 2026 (dopo l'incontro con la titolare)

- Piano **base** (sito da 200 €): solo Assistenza e Chi siamo. `/prodotti` e promemoria spenti.
- "s.r.l." con la s piccola ovunque, logo compreso (`python3 strumenti/logo.py`).
- Stampanti tolte da testi, servizi e modulo (al loro posto, nel modulo: "Calcolatrice").
- Nuova sezione **Calcolatrici Olivetti** in home (`#calcolatrici`, voce nel menu): dati in
  `CALCOLATRICI` di `site.ts`, pulsante WhatsApp con il messaggio già scritto, evento
  `click_whatsapp` con `origine: calcolatrici`. Foto: `node scripts/prepara-calcolatrici.mjs`.
- Prezzi del coworking in `PREZZI_COWORKING` (pagina Chi siamo e banda in home).
- Tolta la foto del tecnico al lavoro dalla pagina Chi siamo.
- Confermati dalla titolare: prezzi IVA compresa, carnet da 10 ingressi, postazione fissa al mese.
- Sfondo della home: calcolatrici e registratori Olivetti fatti con Nano Banana Pro (originali in
  `assets/sfondo-home/`), trasparenti dietro il testo (`.hero-scena` in `globals.css`).
- Logo: la B è quella originale di bagnarinocoworking.it, alta due righe (variante 3: BAGNARINO
  sopra, "s.r.l. · Alessandria" sotto). Si rigenera con `python3 strumenti/logo.py`.
- **Dati dall'app della titolare** (`src/lib/datiTitolare.ts`): negozio aperto o chiuso (fascia in
  cima, `FasciaNegozio.tsx`), calcolatrici (prezzo, visibile, esaurita), le due frasi sotto il
  titolo e i prezzi del coworking arrivano da `bagnarinocoworking.it/api/impostazioni?formato=srl`,
  aggiornati ogni minuto (ISR). Indirizzo diverso: variabile `COWORKING_URL`. Se non risponde
  valgono i dati di `site.ts`.
