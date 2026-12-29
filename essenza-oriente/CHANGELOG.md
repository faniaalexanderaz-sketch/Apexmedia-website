# Essenza d'Oriente — Changelog

## 24 dicembre 2026 — testi della home riscritti

- H1: "Massaggi decontratturanti e riflessologia plantare ad Alessandria" (gruppi di annunci 1 e 2). Sotto, paragrafo `casa.lede` al posto di `casa.h1chiave`.
- Title, description e schema allineati. Titoli di sezione riscritti: trattamenti, orari, recensioni, domande. Titoli più piccoli in `casa.css`.
- Stessi cambi in cinese (da far rileggere). Invariati: URL, prezzi, tracciamento, prenotazione, pagine dei trattamenti.

## 24 dicembre 2026 — nuovo account Google Ads

- Google Ads: `AW-17997395114` sostituito da `AW-18654342765`. Contenitore GTM: `GTM-KVSX5PF5` sostituito da `GTM-58L2G39X` (sempre dopo il consenso).
- "Prenota" usa l'etichetta `czZbCLSP39MdEO3cir9F`. WhatsApp e telefono: etichette da aggiungere in `script.js` (`AW_ETICHETTE`) quando le azioni esistono nel nuovo account.
- GA4 invariato (`G-5XJQW3HMLL`). I click che mandava il vecchio GTM ora partono da `script.js` con gli stessi nomi.

## Dicembre 2026 — home nuova

- Apertura: titolo "Dacci un'ora. Ti ridiamo la schiena." e statua dei meridiani con i punti che propongono il trattamento. La frase con le parole chiave resta dentro l'H1, più piccola.
- Trattamenti: sei riquadri a tutta larghezza, larghi quanto dura la seduta, al posto dell'elenco.
- Prenotazione con titolo e calendario affiancati, sala di sera, recensioni, mappa e domande ridisegnate.
- Carattere dei titoli: Young Serif al posto di Fraunces, su tutto il sito.
- File: `casa.css`, `casa.js`, `foto/casa/`, testi in `i18n/*.json` alla voce `casa`.
- Invariati: title, description, canonical, hreflang, schema, prezzi, link, eventi di conversione. Evento nuovo: `statua_punto`.

## Redesign 2026, versione 2 (ottobre 2026)

Linguaggio visivo Apex Media: carta calda, inchiostro verde profondo, hairline, etichette mono, display Fraunces con reveal a maschera, evidenziatore salvia, cornici doppie, nav a pillola flottante, footer con marchio gigante. Il widget Treatwell resta il canale di prenotazione.

### Prenotazione
- **Widget Treatwell reintegrato** (`widget.treatwell.it/salone/532986/menu/`) in home e nelle 8 pagine trattamento, dentro una cornice doppia, max 760 px, alto 560 px desktop / 520 px mobile. Sezione scura subito dopo il listino.
- Ogni "Prenota" porta al widget. Dalle righe del listino (o dalla pagina trattamento) il nome viaggia fino alla sezione: riga "Stai prenotando: Tuina Shiatsu · 50 min · 50 €" con "cambia trattamento", e messaggio WhatsApp già compilato.
- Il pannello di prenotazione "nativo" della versione 1 è stato **rimosso**: duplicava Treatwell.
- Tracking: `click_widget_prenotazione` ripristinato (blur trick sul primo click nell'iframe), `prenota_click` nuovo, `click_whatsapp` e `click_chiama` invariati.

### Look
- Due font: Fraunces (display, titoli, prezzi, numeri) e Jost (testo). Etichette in monospace di sistema.
- Palette: carta `#F4F2EC`, inchiostro `#142019`, salvia `#D6E6C0` come evidenziatore e superfici, oro `#B99A45` solo per filetti e stelle. Grana di carta al 3,5 %.
- Griglia di 12 hairline nelle sezioni principali, listino editoriale a righe (indice 01–08, nome, durata, prezzo, Prenota), numeri grandi (7 su 7, 5,0, 2 min), recensioni in bento a cornice doppia, mappa in cornice, FAQ con "+" che ruota, footer con marchio a tutta larghezza.
- Bottoni a pillola con icona in cerchio annidato. Nav a isola che si nasconde scendendo e riappare risalendo. Menu mobile a schermo intero con voci che salgono a scalare. Barra mobile a isola.
- Una foto vera nell'hero (sala trattamenti) con card "146 recensioni" e tag indirizzo sovrapposti. Una foto per pagina trattamento. Listino senza foto.

### Movimento (GSAP + SplitText + ScrollTrigger)
- Hero: righe del titolo che salgono da una maschera, evidenziatore che si disegna, foto che si apre dal basso, card che entra dopo; la foto segue il mouse su desktop.
- Titoli di sezione con reveal a maschera, blocchi con fade-up a gruppi, contatore 146, nastro dei trattamenti in loop, marchio del footer che sale.
- Niente lettere che ruotano, niente blur, niente rimbalzi. `prefers-reduced-motion` disattiva tutto; senza GSAP il contenuto è comunque visibile (fallback a 1,8 s e 2,2 s).

### Pagine trattamento
- Template rigenerato (`node genera-trattamenti.js`): breadcrumb, H1 invariato, prezzo grande, CTA, foto in cornice, tre blocchi di testo, box prezzo sticky, widget Treatwell con suggerimento "cerca: …", trattamenti correlati.
- Link del menu corretti (prima 404). Rimossi slider e placeholder "[FOTO DA INSERIRE]".

### Pulizia
- Offerta "Pulizia Orecchie 20 €" scaduta il 10/10 rimossa ovunque. Prezzo unico 25 €.
- Privacy e Cookie allineate a nav e footer nuovi.
- Font inutilizzati rimossi (Cormorant, Lato, Italiana, Instrument Serif).

### Invariato
- Title, meta, H1, schema.org, canonical, sitemap, robots, GA4 `G-5XJQW3HMLL`, Ads `AW-17997395114`, GTM via consenso, Consent Mode, banner cookie.

### Quando arrivano le foto reali
- Sostituire `foto/sfondo-prenota.jpg/.webp` (hero) e `foto/tratt-*.jpg/.webp` mantenendo i nomi. Rigenerare i WebP (PIL, qualità 78, max 1400 px).

## Novembre 2026 — sito bilingue IT / 中文

- Tutti i testi in `i18n/it.json` e `i18n/zh-CN.json`; un solo generatore (`node genera-sito.js`) produce home, 8 pagine trattamento, privacy e cookie in italiano (URL invariati) e in cinese semplificato sotto `/zh/`, più la sitemap con alternates.
- Selettore IT / 中文 nella nav, nel menu mobile e nel footer; scelta ricordata un anno nel cookie `eo_lang`. Browser in cinese alla prima visita → versione /zh.
- hreflang it / zh-CN / x-default su ogni pagina, title e meta tradotti, `lang="zh-Hans"`, mappa in cinese, messaggi WhatsApp precompilati nella lingua della pagina.
- Percorsi degli asset resi assoluti (`/styles.css`, `/foto/...`): il sito va servito dalla radice del dominio, come su Vercel.
- Tracciamento click e conversioni Google Ads invariati; la pagina salvata include il prefisso `/zh`.

## Novembre 2026 — listino a sei trattamenti

- Rimossi dal sito due trattamenti non più offerti (pulizia delle orecchie e pedicure): voci in `i18n/it.json` e `i18n/zh-CN.json`, pagine dedicate IT e 中文, foto, sitemap. Titolo del listino aggiornato a "Sei trattamenti" / "六个项目".
- `vercel.json`: redirect 301 dei quattro vecchi URL verso `/#trattamenti` e `/zh/#trattamenti`.
- Tutto il resto invariato: title, meta, H1 e schema delle altre pagine, GA4, Ads, GTM, widget Treatwell.

## Novembre 2026 — Cerchiamo personale
- Nuova sezione `#lavora` in fondo alla home (IT e 中文), dopo le FAQ: "Cerchiamo estetista con diploma", con tasto WhatsApp a messaggio precompilato. Le candidature vanno al numero dedicato 351 594 0685 (`TEL_LAVORO` / `WA_LAVORO` in `genera-sito.js`), non a quello del centro. Testi in `i18n/*.json` → `lavora`. Link "Lavora con noi" nel footer.
- Tracking: i click sulla candidatura inviano `click_candidatura` e **non** contano come conversione cliente (`click_whatsapp` / Google Ads).
- Grafiche social in `social/2026-11-cerchiamo-estetista/` (post 4:5 e storia 9:16).
- Quando la posizione è coperta: togliere il blocco "LAVORA CON NOI" da `genera-sito.js` e il link nel footer, poi `node genera-sito.js`.

## Dicembre 2026 — tema di Natale
- Tutto in `natale/`: `config.js` (date, neve, testi, buoni), `genera.js` (pezzi HTML), `natale.css`, `natale.js`, `img/` (foto Higgsfield). Dopo ogni modifica: `node genera-sito.js`.
- Si spegne da solo il 7 gennaio 2027 alle 00:00 (ora di Roma), senza nuovo deploy. Prove: `?natale=on`, `?natale=off`.
- Sezione `#buoni-regalo` con interruttore separato (`buoniAttivi`). Evento `gift_card_whatsapp_click` (parametro `gift_card`), in aggiunta al normale `click_whatsapp`.
- Per rimuoverlo: cancellare `natale/` e rilanciare il generatore.
- Da far rileggere al centro: testi cinesi in `natale/config.js`.
