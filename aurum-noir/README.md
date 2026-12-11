# AURUM NOIR — Maison de l'Exceptionnel

Boutique gourmet online: caviale, jamón ibérico de bellota, eccellenze italiane, tartufo, cofanetti.
Next.js 16 (App Router) + TypeScript + Tailwind 4, Shopify headless, GSAP/Lenis, Three.js solo nel hero e nella scheda del caviale.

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
| Scena 3D del hero | `src/components/home/scenaLatta.ts` |
| Video hero mobile e poster | `public/media/` (vedi sotto) |

## DA COMPLETARE prima della messa online

1. **Dati societari** in `src/lib/site.ts`: ragione sociale, sede, P.IVA, REA, capitale, PEC, telefono, **numero WhatsApp**.
2. **Prezzi, pesi, stock e codici CITES** sono segnaposto: si sovrascrivono da Shopify.
3. **Origini e produttori** (`data.ts`, `origini.ts`): verificare ogni affermazione con i fornitori reali
   (anni degli storioni, zone, stagionature). Togliere ciò che non è confermato.
4. **Testi legali** (`src/lib/legale.ts`): base scritta seguendo Codice del Consumo e GDPR, da far rivedere a un legale.
5. **Foto vere**: finché non ci sono, si vedono render neutri disegnati nel codice (nessun logo di produttori).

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

## Video del hero (mobile)

Il loop di 6 s e il poster sono registrati dalla stessa scena 3D del desktop:
apri `/?registra` (desktop), la pagina espone `window.__fotogramma(t)`; si catturano 180 fotogrammi a 720×720
con Playwright e si codificano con ffmpeg (`libvpx-vp9 -crf 43` per il WebM, `libx264 -crf 26` per l'MP4).
Il video parte solo a pagina caricata; prima si vede il poster.

## Prestazioni (Lighthouse mobile, build locale)

Schede prodotto, categorie e pagine di servizio: Performance 90–94, Accessibilità 97–100, SEO 100, Best practice 100.
Home: Performance 86–91 a seconda del run (LCP osservato 0,2 s; il punteggio simulato risente del JavaScript delle animazioni). CLS 0 ovunque.
