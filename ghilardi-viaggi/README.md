# Ghilardi Viaggi

Sito dimostrativo per il portfolio di Apex Media. Agenzia di viaggi inventata ad Alessandria (piazza Garibaldi 31,
sotto i portici), attiva dal 1986, tre consulenti: Laura Ghilardi, Stefano Ricci, Martina Bosio. Attività, persone e
prodotti non reali: disclaimer in pagina, sito `noindex`.

## Il concetto: il sito è il passaporto

- Si apre su un passaporto chiuso in tela bordeaux, nome in oro. Si apre con un clic, con la rotella o con →.
- Dentro ci sono 18 pagine (`data/pagine.ts`). Sul computer si vedono a due a due, sul telefono una alla volta: si
  sfoglia con lo swipe o con le frecce in fondo alla pagina.
- Le 8 linguette colorate fanno da indice.
- Le 8 destinazioni sono timbri sulle pagine dei visti. Il timbro apre la scheda del viaggio nella pagina accanto:
  programma, cosa è compreso, documenti.
- Altre pagine: Nozze con la lista a quote, Gruppi con le partenze 2027, Su misura con il preventivo in 5 passi più
  i contatti (risposta "entro 48 ore lavorative", codice), Appuntamento con 3 consulenti (file .ics vero), Note.
- Comandi fissi: "Prenota un appuntamento" e "Richiedi un preventivo".

## Come è fatto

- Next.js 16 + React 19, scena 3D con three.js / React Three Fiber (`src/components/scena/`), GSAP (CustomEase,
  Flip), zustand.
- Il documento non scorre: Lenis e ScrollTrigger non servono.
- La scena disegna il passaporto. Le pagine sono HTML posato esattamente sopra la carta (`src/lib/misure.ts`), in
  `multiply`.
- Mentre un foglio vola, la scena usa le istantanee delle pagine (`public/istantanee/{d,m}/`), generate dalla
  pagina `/istantanea`.
- Macchina del libro (apertura, sfogliata, coda dei comandi, trascinamento, timbri): `src/lib/libro.ts`.
- Pagine: `src/components/pagine/`. Guscio (barra, linguette, comandi, ingresso, firma Apex):
  `src/components/guscio/parti.tsx`.
- Senza WebGL, con `prefers-reduced-motion` o con `?statico=1`: due render fermi (`public/pose/`) in
  dissolvenza e pagine piatte.
- Con zoom dal 175% in su (o una finestra bassissima) le pagine passano in colonna, a misura di lettura (`colonna`
  in `libro.ts`).
- Suoni sintetizzati nel browser (`src/lib/suoni.ts`): pagina, timbro, elastico, penna. La scelta iniziale resta
  in memoria. L'interruttore Audio è sempre in alto a destra.
- Niente database: richieste, appuntamenti, timbri e quote della lista nozze restano in localStorage
  (`ghilardi-viaggi-demo`, `src/lib/archivio.ts`). Nessun dato inviato, nessun pagamento.
- `?qa=1` espone `window.__gv` per le riprese di controllo.

## Dove stanno i contenuti

Testi, prezzi, programmi, orari e consulenti stanno SOLO in `data/`:

- `agenzia.ts`: agenzia, consulenti, servizi, metodo.
- `viaggi.ts`: 8 viaggi, partenze di gruppo, lista nozze.
- `pagine.ts`: ordine delle pagine e linguette.

Le regole stanno in `src/lib/`:

- agenda dei consulenti in `agenda.ts`;
- preventivo in `preventivo.ts`;
- codici in `codice.ts`;
- .ics in `ics.ts`;
- lista in `lista.ts`.

Test: `npm test`.

## Stile

- Font: Petrona (titoli e testi; il corsivo si carica a parte), Cutive Mono (dati, etichette), Stardos Stencil
  SOLO nei timbri. Nessun altro font.
- Colori:
  - carta #EFEBE2
  - blu #1F3557
  - bordeaux #5C1F24
  - oro #B49654 (dettagli e linguette)
  - feltro #0F131A dietro il passaporto
- Azioni: riquadri con bordo doppio. Campi: righe di modulo.
- Vietati: gradienti, glassmorphism, emoji, stelline, recensioni o numeri inventati, finta scarsità.

## Immagini

- 38 foto da Pexels (elenco, autori e luoghi in `CREDITS.md`). Tutte passano dallo stesso preset
  (`scripts/immagini.mjs`) e sono in AVIF e WebP a 640, 1280 e 2400 px.
- Nessuna foto da Unsplash: il sito blocca i download automatici.
- Nessuna immagine generata: Higgsfield era senza crediti. Si possono aggiungere in seguito, con lo stesso preset.

## Script

Gli script vanno lanciati con il sito acceso. Di default usano `http://localhost:3417`; con `BASE=...` si cambia
indirizzo.

- `node scripts/istantanee.cjs`: rifà le istantanee delle pagine. Va lanciato dopo ogni modifica visibile a una
  pagina.
- `node scripts/pose.cjs`: rifà i render fermi del passaporto chiuso e socchiuso.
- `node scripts/og.cjs`: rifà l'immagine di anteprima `public/og.jpg`.
- `node scripts/immagini.mjs <cartella>`: rifà le foto dagli originali.

## Pubblicazione

Progetto Vercel `apex-demo-ghilardi-viaggi`, root directory `ghilardi-viaggi`. I deploy automatici sono spenti
(`vercel.json`): dopo il push su `main` si pubblica con `create_deployment` e lo SHA completo del commit.
