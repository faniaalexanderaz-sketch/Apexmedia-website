# YBD Studio

Sito di YBD Studio ("Your Brand, Dynamic"): video animati in abbonamento. Next.js 16 + Tailwind 4,
su Vercel (progetto `ybd-studio`, cartella `ybd-studio/` del repo Apex). Prima di toccare il codice
leggi `AGENTS.md`: questa versione di Next.js ha le guide in `node_modules/next/dist/docs/`.

## Dove sta cosa

- `src/lib/offerta.ts`: piani, prezzi, Prova, i 12 stili, domande frequenti, posti fondatori,
  `VIDEO_PRONTI` (stili che hanno già il video vero).
- `src/app/(sito)/`: home, stili, prezzi, prova, grazie, pagine legali (bozze).
- `src/app/(area)/`: accedi (link via email), area cliente, nuova richiesta, admin.
- `src/app/api/`: checkout Stripe, webhook Stripe, portale clienti, accesso, caricamento file.
- `src/lib/`: `db.ts` (Postgres, tabelle `ybd_*` create da sole; senza database parte la demo in
  memoria), `stripe.ts` (prodotti e prezzi con lookup key fisse), `sessione.ts`, `email.ts` (Resend),
  `meta.ts` (Conversions API), `traccia.ts` (Pixel e Google Ads solo dopo il consenso), `azioni.ts`.
- Colori e font: `src/app/globals.css`. Logo: `src/components/Logo.tsx`.

## Video del portfolio

Per ogni stile: `public/demo/<slug>.mp4` (9:16, muto, H.264, meglio sotto 2 MB) e
`public/demo/<slug>.jpg` (copertina), poi aggiungi lo slug a `VIDEO_PRONTI` in `src/lib/offerta.ts`.
Finché manca il video si vede la copertina grafica dello stile.

## Variabili su Vercel

| Variabile | A cosa serve |
|---|---|
| `DATABASE_URL` | Neon dal Marketplace (si crea da sola collegandolo) |
| `BLOB_READ_WRITE_TOKEN` | Blob store per loghi e video (si crea da sola) |
| `AUTH_SECRET` | frase lunga a caso, firma l'accesso |
| `ADMIN_EMAIL` | l'email con cui Alex entra nel pannello `/admin` |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | pagamenti |
| `RESEND_API_KEY`, `EMAIL_MITTENTE` | email |
| `NEXT_PUBLIC_SITE_URL` | `https://ybdstudio.it` quando c'è il dominio |
| `NEXT_PUBLIC_POSTI_FONDATORI` | posti fondatori rimasti (0-20) |
| `NEXT_PUBLIC_TITOLARE_NOME`, `NEXT_PUBLIC_TITOLARE_DATI` | chi vende, nelle pagine legali |
| `NEXT_PUBLIC_META_PIXEL_ID`, `META_CAPI_TOKEN` | Meta (facoltativo) |
| `NEXT_PUBLIC_GOOGLE_ADS_ID`, `NEXT_PUBLIC_GADS_LABEL_PROVA`, `NEXT_PUBLIC_GADS_LABEL_ABBONAMENTO`, `NEXT_PUBLIC_GADS_LABEL_CHECKOUT` | Google Ads (facoltativo) |

Le `NEXT_PUBLIC_*` entrano nel sito alla costruzione: dopo averle cambiate serve un Redeploy.

## Controlli

`npx tsc --noEmit`, `npx eslint`, `npm run build`. In locale senza variabili parte la demo: con
`ADMIN_EMAIL=alex@prova.it npm run dev` si entra da `/accedi` e il link appare a schermo.
`vercel.json` fa ricostruire il progetto solo quando cambia questa cartella.
