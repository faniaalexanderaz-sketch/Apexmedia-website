# Nolo Studio

Sito di Nolo Studio: siti web, landing page e app su misura a rate (50 € per partire, poi da 27 € al
mese per 12 mesi). Next.js 16 + Tailwind 4 + GSAP, su Vercel (progetto `nolo-studio`, cartella
`nolo-studio/` del repo Apex). Prima di toccare il codice leggi `AGENTS.md`: questa versione di Next.js
ha le guide in `node_modules/next/dist/docs/`.

## Dove sta cosa

- `src/lib/offerta.ts`: **tutta l'offerta**. Prezzi, anticipo, numero di rate, giorni di consegna, i 3
  pacchetti con le voci, testi dell'hero, titoli per il test A/B (`TITOLI_HERO`), problema, passi,
  confronto, chi c'è dietro (con `foto`: metti `"/img/alex.webp"` quando c'è la foto), domande frequenti
  (`daConfermare` = risposta da verificare), lista dei lavori. Cambi un prezzo qui e cambia ovunque.
- `src/lib/posti.ts`: posti del mese (da variabili) e scadenza vera a fine mese, ora italiana.
- `src/app/page.tsx`: la home, sezione per sezione. Le sezioni sono in `src/components/sezioni/`
  (`Hero.tsx`, `Pacchetti.tsx`, `Sezioni.tsx` con problema, passi, lavori, confronto, chi, domande,
  chiusura, piè di pagina).
- `src/components/Barre.tsx`: barra fissa in alto (posti, conto alla rovescia, menu) e barra in basso
  sul telefono (compare dopo il primo pulsante dell'hero).
- `src/components/Prenota.tsx`: i pulsanti "Prenota il tuo sito". `Modulo.tsx`: il modulo a 4 passi
  (caricato solo quando serve). Invio a `src/app/api/richiesta/route.ts`: salva nel database, manda
  l'email ad Alex (Resend) e il Lead a Meta (se c'è il consenso), poi porta a `/grazie`.
- `src/components/Movimento.tsx`: tutte le animazioni GSAP (lettere di NOLO, titoli riga per riga,
  numeri che contano). Rispetta "riduci movimento".
- `src/lib/traccia.ts`: eventi Pixel/Google solo dopo il sì ai cookie (`Consenso.tsx`): ClickPrenota,
  AperturaModulo, PassoModulo, Lead, ClickWhatsApp, CambioPagamento, UsoCalcolatore, PacchettoScelto,
  AbbandonoModulo, FiltroLavori, RicercaFAQ (`origine` = sezione del clic).
- `src/lib/db.ts`: Postgres, tabella `nolo_richieste` creata da sola. Senza database parte la demo in
  memoria (le richieste si perdono al riavvio).
- Logo: `src/components/Logo.tsx` (SVG disegnato a mano), favicon `src/app/icon.svg`, anteprima
  social `src/app/opengraph-image.tsx`. Colori e font: `src/app/globals.css` e `src/app/layout.tsx`.
- Immagini: `public/img/` (hero verticale e larga, telefono, grafico), `public/lavori/` (screenshot
  veri dei siti fatti, 1200×750 e 390×844, presi con Playwright).
- Pagine legali (bozze): `src/app/privacy`, `cookie`, `condizioni`. I dati del titolare arrivano dalle
  variabili, mai scritti nel codice (il repo è pubblico).

## Sezioni della home (dicembre 2026)

Ordine: hero, scritta che scorre, calcolatore, problema, pacchetti, come funziona, lavori, cosa è
incluso, confronto, chi c'è dietro, domande, chiusura. Tutti i testi sono in `offerta.ts`
(`CALCOLATORE`, `PROBLEMA_PLUS`, `CANTIERE`, `PACCHETTI_UI`, `OBIEZIONI`, `GARANZIA`, `INCLUSI`,
`DOMANDE_UI`, `GRAZIE`, `SCRITTA`, `FILTRI_LAVORI`).

- Sezioni in `src/components/sezioni/` (`Calcolatore`, `Problema`, `ComeFunziona`, `Lavori`, `Inclusi`,
  `Confronto`, `Domande`), effetti in `src/components/effetti/` (`TelefonoRate`, `PrimaDopo`,
  `Cantiere`, `Rullo` per i numeri che scorrono, `Scritta`, `BaglioreSegue`, `Coriandoli`, `Premium`).
- **Bozze**: ciò che ha `daConfermare: true` (garanzia, extra "più di 5 pagine") non si vede sul sito.
  Per vederlo in anteprima apri il sito con `?bozze=1`. Quando lo confermi metti `daConfermare: false`.
- Modulo: passo 1 = nome + WhatsApp, salvato subito con stato `parziale` (email "Contatto a metà");
  all'invio la stessa riga diventa `nuova`. Colonne in più: `chiave`, `scelte` (riepilogo del calcolatore).
- Prestazioni: l'hero si anima solo con CSS; GSAP delle sezioni bloccate parte quando ti avvicini
  (`lib/vicino.ts`), Lenis e il cursore al primo uso della rotellina. Le sezioni sotto hanno `.pigra`
  (`content-visibility: auto`).
- Lavori: le pagine intere `public/lavori/<id>-desk-lunga.webp` / `-mob-lunga.webp` sono screenshot
  Playwright dei siti veri (`lunga: true` in `LAVORI`).

## Variabili su Vercel

| Variabile | A cosa serve |
|---|---|
| `DATABASE_URL` | Neon dal Marketplace di Vercel (si crea da sola collegandolo) |
| `RESEND_API_KEY` | chiave di Resend per mandare le email |
| `EMAIL_TITOLARE` | dove arrivano le prenotazioni (la tua email) |
| `EMAIL_MITTENTE` | facoltativa, es. `Nolo Studio <ciao@nolostudio.it>` (dominio verificato su Resend) |
| `NEXT_PUBLIC_WHATSAPP` | il tuo numero con prefisso, es. `393331234567` |
| `NEXT_PUBLIC_POSTI_LIBERI` | posti liberi del mese (es. `2`) |
| `NEXT_PUBLIC_POSTI_TOTALI` | posti totali del mese (es. `5`) |
| `NEXT_PUBLIC_SITE_URL` | `https://nolostudio.it` quando c'è il dominio |
| `NEXT_PUBLIC_INSTAGRAM` | link al profilo Instagram |
| `NEXT_PUBLIC_CONTATTO_EMAIL` | facoltativa, email mostrata nel sito e nella privacy |
| `NEXT_PUBLIC_TITOLARE_NOME`, `NEXT_PUBLIC_TITOLARE_DATI` | chi vende, nelle pagine legali |
| `NEXT_PUBLIC_TITOLO_HERO` | `a`, `b` o `c`: quale titolo dell'hero (test A/B), default `a` |
| `NEXT_PUBLIC_META_PIXEL_ID`, `META_CAPI_TOKEN` | Meta Pixel e Conversions API (facoltativi) |
| `NEXT_PUBLIC_GOOGLE_ADS_ID`, `NEXT_PUBLIC_GADS_LABEL_LEAD` | Google Ads (facoltativi) |

Le `NEXT_PUBLIC_*` entrano nel sito alla costruzione: dopo averle cambiate serve un Redeploy.

## Controlli

`npx tsc --noEmit`, `npx eslint`, `npm run build`. In locale senza variabili parte la demo.
`vercel.json` fa ricostruire il progetto solo quando cambia questa cartella.

## Fase 2 (non ancora fatta)

- Pagamento online dell'anticipo da 50 € e rate automatiche con Stripe (abbonamento di 12 mesi che si
  chiude da solo, come in `ybd-studio/src/lib/stripe.ts`).
- Pausa automatica dei siti dei clienti dal terzo giorno di ritardo (webhook Stripe `invoice.payment_failed`
  + controllo giornaliero) e riattivazione appena arriva il pagamento.
