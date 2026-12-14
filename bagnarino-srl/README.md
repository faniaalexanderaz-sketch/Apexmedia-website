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

## Contenuti modificabili dalla titolare

Ogni testo, prezzo e foto del sito si cambia dall'app di gestione (sul sito del coworking, `/gestione`),
senza toccare il codice. Come funziona:

1. `src/content/modello.ts` elenca tutto quello che si può cambiare (pagine → sezioni → campi, elenchi,
   prezzi) con il valore di oggi (`base`). L'app lo legge da `GET /api/modello`.
2. `src/lib/contenuti.ts` chiede all'app che cosa è stato cambiato
   (`GET {SITO_COWORKING_URL}/api/impostazioni?formato=contenuti&sito=srl`) e ci mette sotto i valori
   `base`. Se l'app non risponde entro 3 secondi vale tutto `base`: il sito funziona anche da solo.
3. Pagine e componenti leggono da lì: `const c = await contenuti()`, poi `c.t("home.apertura.titolo")`,
   `c.foto(...)`, `c.elenco("faq")`, `c.prezzo("calc-logos-912")`, `c.comune`, `c.negozio`, `c.coworking`,
   `c.piano`. I componenti del browser usano `useSito()` (`src/components/Sito.tsx`).
4. Le pagine si rifanno ogni 5 minuti e subito quando la titolare salva: l'app chiama
   `POST /api/revalidate` con l'intestazione `x-revalidate-secret`.
5. Anteprima delle bozze: qualsiasi pagina aperta con `?anteprima=TOKEN` (es. `/bagnarino?anteprima=…#coworking`)
   mostra le bozze, non resta in memoria e non è indicizzata. Ogni sezione del modello ha la sua `ancora`
   come `id` nella pagina.

Per aggiungere un testo modificabile: una riga in `modello.ts` e `c.t("la.chiave")` nel componente.
Un prezzo nascosto diventa «Prezzo su richiesta»; un'offerta mostra il prezzo pieno barrato.

Non si cambiano dall'app: il marchio Olivetti e il logo del coworking (sono marchi), ragione sociale e
partita IVA, il testo legale della pagina Privacy (solo titolo e introduzione), la firma «Sito di Apex Media».

Prova in locale senza l'app vera:

```bash
node strumenti/server-finto.mjs     # finto coworking su http://localhost:4300 (istruzioni in cima al file)
SITO_COWORKING_URL=http://localhost:4300 REVALIDATE_SECRET=prova npm run dev
```

## Dove si cambiano le cose nel codice

- **Valori di base e dati tecnici** (telefono, orari, indirizzo, servizi, domande, partita IVA):
  `src/config/site.ts`. Un dato che manca è scritto come `daCompilare("...")`:
  cercali tutti con `grep -rn "daCompilare(" src`.
- **Testi di base di pagine e moduli**: `src/content/modello.ts`.
- **Prodotti (base)**: `src/features/prodotti/data.ts`. Ogni prodotto ha `daVerificare: true` finché Marcella non
  conferma che è ancora a listino. Le card con `segnaposto` e i bollini "da confermare" si vedono solo in
  locale e nelle anteprime di Vercel, mai sul sito pubblico.
- **Colori, caratteri, spaziature**: `src/app/globals.css`.

## Piano Plus e piano Base

Il piano lo decide Apex nell'app di gestione (`piano` nella risposta dei contenuti): il sito si adegua da
solo, senza nuova pubblicazione. Se l'app non dice niente vale `PIANO` in `src/config/site.ts`. Per cambiarlo lì:

1. apri `src/config/site.ts` e cambia `"plus"` in `"base"` nella riga `export const PIANO = ...`;
2. salva, fai commit e push;
3. Vercel ripubblica da solo: spariscono pagina Prodotti, link nel menu, modelli in home e promemoria.

Per tornare a Plus si rimette `"plus"`. Il codice Plus sta in `src/features/prodotti/` e
`src/features/promemoria/`; i dati già raccolti nel database restano dove sono.

## Variabili su Vercel

| Nome | A cosa serve |
| --- | --- |
| `SITO_COWORKING_URL` | Indirizzo del sito del coworking, che ospita l'app di gestione (es. `https://bagnarinocoworking.it`). Da lì arrivano i contenuti e lì si consegnano le richieste. `COWORKING_URL` è il nome vecchio, ancora accettato |
| `SITO_SRL_URL` | Indirizzo di questo sito senza barra finale (es. `https://bagnarino-srl.vercel.app`). Vale come `NEXT_PUBLIC_SITO_URL`, che ha la precedenza |
| `REVALIDATE_SECRET` | Parola segreta lunga, **uguale** a quella impostata sul coworking: protegge `POST /api/revalidate` e firma le richieste consegnate a `{SITO_COWORKING_URL}/api/srl` |
| `EMAIL_NOTIFICHE` | Dove arrivano le email di ripiego (es. `info@bagnarino.it`). Se manca: `EMAIL_DESTINATARIO`, poi l'email del negozio |
| `POSTGRES_URL` | Solo ripiego: la scrive Vercel quando colleghi il database (Storage → Neon) |
| `RESEND_API_KEY` | Solo ripiego: chiave di resend.com per le email di avviso |
| `EMAIL_MITTENTE` | Solo ripiego: mittente su un dominio verificato su Resend, es. `Sito Bagnarino <richieste@dominio.it>` |
| `CRON_SECRET` | Parola segreta lunga, a caso: protegge l'avviso giornaliero delle verifiche |
| `NEXT_PUBLIC_SITO_URL` | Indirizzo del sito senza barra finale, quando c'è il dominio |

Senza nessuna variabile il sito funziona lo stesso con i contenuti di base (in locale chiede i contenuti a
bagnarinocoworking.it: è l'unico indirizzo scritto nel codice, in `src/lib/indirizzi.ts`).

Le tabelle `richieste` e `promemoria` si creano da sole alla prima richiesta.

## Modulo "Richiamami"

`src/components/form/CallbackForm.tsx` → `POST /api/richiamami` → consegna all'app di gestione
(`POST {SITO_COWORKING_URL}/api/srl?azione=richiesta`, `src/lib/consegna.ts`): è il coworking a salvare e a
mandare email e notifica. Solo se mancano `SITO_COWORKING_URL`/`REVALIDATE_SECRET` o la consegna non riesce
vale il ripiego: tabella `richieste` di questo sito + email con Resend (oggetto `[Bagnarino S.r.l.] Da richiamare · …`).
Contro lo spam: campo trappola invisibile, massimo 5 invii ogni 10 minuti per indirizzo, controllo dei dati
sul server. Dalla pagina Prodotti si arriva con `/?tipo=stampante&modello=...#richiamami`: il modulo
sceglie già il tipo e scrive "Vorrei informazioni su: [modello]"; il modello finisce nella colonna `modello`.

## Promemoria della verifica (piano Plus)

Il cliente lascia nome, telefono, attività e data dell'ultima verifica. Il promemoria si consegna all'app di
gestione (`azione=promemoria`), che lo segue da sola: in quel caso il cron di questo sito non fa nulla. Quello
che segue è il ripiego, quando la consegna non è configurata. La scadenza successiva si calcola con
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
- **Dati dall'app della titolare**: sostituito dal sistema completo descritto in «Contenuti modificabili
  dalla titolare» (`src/lib/contenuti.ts` al posto di `datiTitolare.ts`).
