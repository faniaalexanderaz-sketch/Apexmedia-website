# AURUM NOIR — Maison de l'Exceptionnel

Boutique gourmet online: caviale, jamón ibérico de bellota, eccellenze italiane, tartufo, cofanetti.
Next.js 16 (App Router) + TypeScript + Tailwind 4, Shopify headless, GSAP (scroll nativo, niente smooth scroll), Three.js solo nella vista 3D dei prodotti senza foto.

Funziona anche **senza Shopify**: usa il catalogo d'esempio in `src/lib/catalog/data.ts` e il checkout
crea un ordine dimostrativo (nessun addebito). In alto compare "Catalogo dimostrativo" finché Shopify non è collegato.

## Comandi

```bash
npm install
npm run dev          # sviluppo su http://localhost:3000
npm run build        # build di produzione
npm run lint && npm run typecheck
npm run shopify:csv  # esporta il catalogo in shopify-prodotti.csv (da importare in Shopify)
```

## Dove sta cosa

| Cosa | File |
|---|---|
| Catalogo d'esempio (prodotti, formati, conservazione, CITES, info Reg. UE 1169/2011) | `src/lib/catalog/data.ts` |
| Dati della società, soglia spedizione gratuita, costi | `src/lib/site.ts` |
| Regole di spedizione (fresco solo lun–mer, niente weekend, festivi, carrelli divisi) | `src/lib/spedizione.ts` |
| Stati prodotto (Disponibile, Ultimi pezzi, Su prenotazione, Di stagione…) | `src/lib/stato.ts` |
| Collegamento Shopify (prodotti, varianti, stock, metafield, checkout) | `src/lib/shopify.ts` |
| Eventi GA4 + Meta Pixel + Conversions API | `src/lib/track.ts`, `src/app/api/capi/route.ts` |
| Lead (regali aziendali, concierge, Le Cercle) | `src/components/forms/LeadForm.tsx`, `src/app/api/lead/route.ts` |
| Guide SEO | `src/lib/guide.ts` |
| Testi legali | `src/lib/legale.ts` |
| Origini ("I Produttori") | `src/lib/origini.ts` |
| Testi interfaccia IT/EN | `src/i18n/` |
| Hero fotografico | `src/components/home/Hero.tsx` (`/foto/hero.webp` computer, `/foto/hero-mobile.webp` telefono) |
| Foto dei prodotti | `public/foto/<slug>.webp`, assegnate in fondo a `src/lib/catalog/data.ts` |

## DA COMPLETARE prima della messa online

1. **Dati societari** in `src/lib/site.ts`: ragione sociale, sede, P.IVA, REA, capitale, PEC, telefono, **numero WhatsApp**.
2. **Prezzi, pesi, stock e codici CITES** sono segnaposto: si sovrascrivono da Shopify.
3. **Origini e produttori** (`data.ts`, `origini.ts`): verificare ogni affermazione con i fornitori reali
   (anni degli storioni, zone, stagionature). Togliere ciò che non è confermato.
4. **Testi legali** (`src/lib/legale.ts`): base scritta seguendo Codice del Consumo e GDPR, da far rivedere a un legale.
5. **Foto**: generate con Higgsfield (GPT Image) con il marchio AURUM NOIR sulle confezioni, una per prodotto in `public/foto/`. Per sostituirne una basta salvare un file con lo stesso nome (WebP, 4:5). Le foto caricate su Shopify hanno la precedenza. Senza file si torna al render disegnato.

## Shopify

1. Crea l'app Headless (canale "Headless" dall'admin) e copia il token **Storefront API**.
2. Admin → Impostazioni → Metafield → Prodotti: crea `custom.conservazione` (testo: `refrigerato`, `surgelato`, `ambiente`),
   `custom.origine` (testo), `custom.cites` (testo). Abilita l'accesso Storefront per tutti e tre.
3. `npm run shopify:csv` e importa `shopify-prodotti.csv` (Prodotti → Importa). L'handle Shopify deve restare uguale allo slug.
4. Pagamenti: attiva Shopify Payments (carta, Apple Pay, Google Pay) e PayPal.
5. Spedizioni: crea tariffe per tipo di conservazione; il sito passa al checkout la data scelta e le spedizioni come attributi dell'ordine.

## Vercel (nuovo progetto)

1. Vercel → Add New → Project → importa il repo `Apexmedia-website`.
2. **Root Directory: `aurum-noir`**. Framework: Next.js (rilevato da solo).
3. Environment Variables (vedi `.env.example`): `NEXT_PUBLIC_SITE_URL`, `SHOPIFY_STORE_DOMAIN`, `SHOPIFY_STOREFRONT_TOKEN`,
   `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_META_PIXEL_ID`, `META_CAPI_TOKEN`, `LEAD_WEBHOOK_URL` oppure `RESEND_API_KEY` + `LEAD_EMAIL_TO` + `LEAD_EMAIL_FROM`.
4. Deploy. `vercel.json` salta la build se il push non tocca la cartella `aurum-noir`.
5. Collega il dominio (Settings → Domains).

Senza `LEAD_WEBHOOK_URL` o `RESEND_API_KEY` i moduli rispondono "ricevuto" ma la richiesta finisce solo nei log di Vercel:
configurarne almeno uno prima di fare traffico.

## Stile

- Caratteri: **Bodoni Moda** (titoli, spessi), **Cinzel** (maiuscole incise: menu, etichette, bottoni),
  **Pinyon Script** (firma in oro, solo accenti), **Jost** (testi). Definiti in `src/app/layout.tsx` e `globals.css`.
- Oro: la parola in corsivo dei titoli è in lamina d'oro (`--oro-lamina`), cornici dorate sulle foto (`.cornice-oro`).
- 3D: carte e foto si inclinano col mouse (`components/motion/Tilt3D.tsx`), le carte entrano ruotando
  (`data-rivela="3d"`), le foto delle categorie ruotano scorrendo (`data-profondita`), le lettere dei titoli si
  ribaltano (hero in CSS, gli altri con SplitText in `Movimento.tsx`), l'hero si allontana in prospettiva.
- Cambio pagina: sipario oro + velluto nero con il monogramma (`PageVeil.tsx`), circa 0,8 s.

## Velocità

Tolti l'intro di 2,2 s, la latta 3D dell'hero, il video e lo smooth scroll (Lenis): la home è leggibile e cliccabile subito.
Il velo dorato tra le pagine dura circa 0,6 s. `NEXT_PUBLIC_SITE_URL` su Vercel vale `https://aurumnoir-maison.vercel.app`
finché aurumnoir.it non è registrato (serve per le anteprime dei link con la foto `public/og.jpg`).

## Prestazioni (Lighthouse mobile, build locale)

Schede prodotto, categorie e pagine di servizio: Performance 90–94, Accessibilità 97–100, SEO 100, Best practice 100.
Home e categorie con foto: Performance 84 (LCP simulato sul banner cookie della prima visita), scheda prodotto 92. CLS 0 ovunque.
