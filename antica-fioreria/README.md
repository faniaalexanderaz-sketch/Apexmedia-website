# Antica Fioreria del Centro: rifacimento

Rifacimento della parte visibile di anticafioreriadelcentro.it (composizioni di fiori artificiali fatte a mano
ad Alessandria, spedite in tutta Italia). Il sito in produzione resta in `../fioreria/` e non va toccato finché
il titolare non dà il via libera.

## A che punto siamo

**Fase 2 costruita, in anteprima.** Tutto il sito è rifatto (home, catalogo, scheda prodotto, carrello,
pagamento, conferma, tracciamento, area clienti, su misura, pagine legali) e pubblicato solo in anteprima.
**Online su anticafioreriadelcentro.it dal 28/12/2026** (progetto Vercel `apexmedia-website`, root directory
`antica-fioreria`). Ritorno al sito vecchio: rollback a `dpl_4rnYxH9RAXYFBrkWEoW5DWLqKSwL`. Mancano: un ordine
completo pagato di prova, le risposte ai dati `[DA CONFERMARE]` e la verifica dei testi legali.

Scelte fatte (il titolare ha dato il via libera senza cambiarle): titoli Boska, niente neve (restano le luci
a Natale), Next.js, biglietto in omaggio tutto l'anno, reso gratuito entro 14 giorni, contrassegno e aggiunte
(vaso, cioccolatini, candela) mantenuti, hero dal 7 gennaio = Borsa di Lavanda.

Regole fisse del brief:

- Non cambiare e non mostrare le chiavi di pagamento. Non passare da modalità di prova a modalità reale.
- Database solo Postgres dallo Storage di Vercel. Niente Supabase.
- Prima l'anteprima, poi il dominio vero.
- Mai inventare un dato: dove manca si scrive `[DA CONFERMARE]`.
- Mai rigenerare un prodotto con l'AI né modificarne forma, vaso o fiori.
- Niente pannello di amministrazione nuovo. L'assistente automatico è tolto dalla vista, il codice resta in
  `server/assistente.js` senza indirizzo.

## Comandi

```bash
npm run dev        # http://localhost:4173 (scarica i caratteri e prepara i file generati)
npm run build      # come su Vercel
npm run controlla  # TypeScript
npm test           # conti dell'ordine, codice sconto, scorte, guardia sulla chiave di pagamento
```

## Anteprima

Progetto Vercel separato `antica-fioreria-anteprima` (root directory `antica-fioreria`, framework Next.js),
**senza variabili d'ambiente**: il progetto del sito vero ha le variabili valide anche per le anteprime e non
va usato per le prove. Online su https://antica-fioreria-anteprima.vercel.app (non indicizzata).

Si pubblica con `create_deployment` sul progetto `antica-fioreria-anteprima` (gitSource github, ramo e SHA
completo del commit, `target: "production"`): il progetto non è collegato a GitHub, quindi un push non pubblica
niente. Gli altri indirizzi `...-projects.vercel.app` chiedono l'accesso a Vercel: il link da mandare è il primo.

Senza database l'anteprima mostra tutto, ma ordini, newsletter, tracciamento e area clienti rispondono che non
sono attivi. Per l'acquisto di prova servono, **solo in questo progetto**:

| Variabile | A cosa serve |
| --- | --- |
| `STRIPE_SECRET_KEY` | chiave di **prova** (`sk_test_…`). Una chiave reale qui viene rifiutata dal codice |
| `STRIPE_WEBHOOK_SECRET` | conferma del pagamento |
| `DATABASE_URL` | Postgres di prova creato dallo Storage di Vercel, non quello del sito vero |
| `SENDGRID_API_KEY`, `SENDGRID_FROM`, `SENDGRID_FROM_NOME` | email di conferma |
| `EMAIL_BOTTEGA` | dove arriva l'avviso a ogni ordine (se manca: info@anticafioreriadelcentro.it) |
| `ACCOUNT_SECRET` | facoltativa, almeno 24 caratteri a caso (senza, si ricava da `DATABASE_URL`): firma i link di accesso all'area clienti |
| `ADMIN_PASSWORD` | accesso al pannello della bottega (`/admin.html`) |

## Sicurezza dei pagamenti

- `server/_ambiente.js`: una chiave Stripe reale si usa solo se la richiesta arriva da
  `anticafioreriadelcentro.it`. Da qualsiasi altro indirizzo passano solo chiavi di prova.
- `server/_prezzi.js`: l'importo si calcola sul server dal catalogo. Prezzi e totali mandati dal browser
  vengono ignorati. Le scorte si controllano prima del pagamento.
- Google Tag Manager parte solo sul dominio vero e solo dopo "Accetta" (`src/componenti/Cookie.tsx`).
- Indicizzazione solo sul dominio vero (`indicizzabile()` in `src/lib/bottega.ts`): altrove `noindex`.

## Dove sta cosa

- `catalogo/prodotti.js`: le 39 composizioni (nomi, prezzi e identificativi del sito attuale, invariati).
  È la stessa fonte per pagine, server e pannello della bottega.
- `catalogo/indirizzi.json`: identificativo → indirizzo della pagina. `ritagli.json` e `foto.json`: misure
  delle immagini. `misure.json` (cm per taglia) e `viste.json` (altre due foto per prodotto): vuoti, da
  riempire quando arrivano i dati. `feed-google.xml`: sorgente del feed di Merchant Center.
- `src/lib/`: `catalogo.ts` (prodotti e categorie per le pagine), `bottega.ts` (dati della bottega),
  `stagioni.ts` (Natale fino al 6 gennaio 2027, San Valentino spento finché non ci sono le date),
  `home.ts` (scaffale, domande frequenti), `consegna.ts` (data di arrivo stimata), `cookie.ts`.
- `src/componenti/`: `Negozio.tsx` (carrello e pannello laterale), `Acquisto.tsx` (taglie, misure, barra
  fissa sul telefono), `Pagamento.tsx`, `Esito.tsx`, `Traccia.tsx`, `Account.tsx`, `Vetrina.tsx` (hero),
  `SuMisura.tsx` (modulo che apre WhatsApp), `Cookie.tsx`, `Testata.tsx`, `Menu.tsx`, `Piede.tsx`.
- `src/app/`: le pagine. `src/pages/api/`: gli indirizzi delle funzioni, che rimandano a `server/`.
- `server/`: le funzioni del sito attuale, adattate (ritiro in bottega, biglietto a 200 caratteri, codice
  sconto solo per gli iscritti, avviso alla bottega, newsletter, accesso con link via email).
- `src/stili/`: `variabili.css` (unica fonte di colori, caratteri, spazi), `base.css`, `componenti.css`,
  `sito.css`. `scripts/prepara.mjs` li copia in `public/css/` per la tavola di stile.
- `public/stile/`: la tavola di stile della fase 1 (`/stile`, `/stile/hero`).
- `public/gestione/`: il pannello della bottega del sito attuale, copiato com'è (`/admin.html`).
- `next.config.ts`: i vecchi indirizzi (`/prodotto.html?p=…`, `/collezione.html?cat=…`, `/checkout.html`…)
  rimandano ai nuovi, così annunci, email già spedite e Google non trovano pagine rotte.

## Dati che mancano

Dove un dato manca, in anteprima compare `[DA CONFERMARE]`. Sul dominio vero le righe senza dato (misure in
cm, taglia in foto) non compaiono. Nelle pagine legali i punti da far controllare sono segnati
`[DA FAR VERIFICARE]`.

## Caratteri

Boska Medium (titoli) e Switzer Regular e Medium (testi, interfaccia, prezzi) vengono da Fontshare. La licenza
(ITF Free Font License 2.0) permette di ospitarli sul proprio sito, ma vieta di ridurli (niente subset), di
convertirli e di ridistribuirli in un archivio pubblico. Questo repository è pubblico, quindi:

- i file non sono nel repository (vedi `.gitignore`);
- `scripts/caratteri.mjs` scarica il pacchetto ufficiale a ogni build ed estrae i tre woff2 così come sono;
- se le impronte cambiano, il build avvisa: vanno ricontrollate le misure dei caratteri di riserva in `base.css`.

Mazius Display (opzione B della tavola, non usata nel sito) ha licenza OFL ed è nel repository.

Switzer non ha la funzione `tnum`: le sue cifre hanno già tutte la stessa larghezza.

## Ritagli

Fatti in locale con rembg (modello `birefnet-general`) e pymatting, un processo per foto: due foto nello stesso
processo esauriscono la memoria.

```bash
pip install "rembg[cpu]" pymatting "pillow>=11.3"
python scripts/ritagli/ritaglia.py ../fioreria/foto/p-cuore-rose.jpg ritagli-png
python scripts/ritagli/prepara.py ritagli-png prodotti.json public/ritagli
```

`prodotti.json` è il catalogo esportato in JSON. `prepara.py` rinomina per slug, esporta AVIF e WebP e scrive
`ritagli.json` (larghezza, altezza e posizione della base, `baseC` e `baseL`, che servono alle ombre) nella
cartella di uscita: va spostato in `catalogo/ritagli.json`.

Verifica del 28/12/2026: 26 puliti, 6 usabili con riserva (Pettirosso in Fiore, Trittico di Rose, Le Dame
Fiorite, Trionfo di Agrumi, Casetta "Welcome", L'Orto in Casa), 7 da rifare (Brezza di Provenza, Cappello
Fiorito, Autunno in Tavola, Mezzanotte in Fiore, Nautilus d'Ambra, Pino Bonsai Premium, La Regina del Capo).
Quelli da rifare sono nel sito con la foto originale in un riquadro netto (`RITAGLI_DA_RIFARE` in
`src/lib/catalogo.ts`). Otto foto sono troppo piccole per l'ingrandimento.

Elementi stagionali (rami d'abete, pigne, bacche, nastro di velluto): `[DA FORNIRE]`, solo foto vere.

## Per passare al dominio vero (solo con il via libera)

1. Riempire i dati `[DA CONFERMARE]` e far controllare le pagine legali.
2. Fare l'acquisto di prova in anteprima con chiave di prova.
3. Nel progetto Vercel del sito vero cambiare la root directory da `fioreria` ad `antica-fioreria` e il
   framework in Next.js: le variabili (Stripe, database, email) sono già lì e non vanno toccate.
4. Aggiungere `ACCOUNT_SECRET` ed eventualmente `EMAIL_BOTTEGA`.
5. Pubblicare e controllare: un ordine vero di prova, il feed di Merchant Center, i vecchi indirizzi.
