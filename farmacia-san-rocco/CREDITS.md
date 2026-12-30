# Crediti · Farmacia Bovone

## Foto ritagliate (`public/ritagli/`)

Sei immagini generate con **Higgsfield** il 30/12/2026 (modello scelto in automatico: `nano_banana_3`,
0,75 crediti l'una, circa **4,5 crediti** in tutto), una sola volta e senza rigenerazioni. Lo sfondo è
stato tolto con `scripts/ritaglia.py` (rembg, modello `birefnet-general`) e i file sono stati salvati in
WebP con trasparenza. Ogni ritaglio è stato guardato ingrandito su fondo chiaro e scuro prima di usarlo.
Originali e fogli di controllo non stanno nel repo.

Sono immagini dimostrative: non mostrano prodotti veri né marchi, e su nessuna c'è scritto un nome (né
quello vecchio "San Rocco" né quello nuovo). Lo dice anche l'avviso nel piede del
sito ("Le foto di confezioni ed erbe sono dimostrative, generate per questo sito"). Sono state generate con
l'account Higgsfield di Apex Media: valgono i termini d'uso di Higgsfield.

### `gruppo.webp` (1400×1178)

- Dove: Apertura: il gruppo di confezioni appoggiato sul bordo del blocco verde.
- Controllo ingrandito: Bordi puliti, nessuna scritta, nessuna mano. Il ritaglio ha tolto i fiori di camomilla che erano davanti (è rimasta la menta): nella pagina la camomilla è un ritaglio a parte.
- Formato chiesto: 3:2. Prompt:

> Studio product photograph, straight-on view at eye level. A compact group of unbranded pharmacy products standing close together on a flat surface: one tall amber glass bottle with a black dropper cap, one white plastic jar with a white screw lid, one white squeeze tube standing upright on its cap, one plain matte white cardboard box, one small dark green glass spray bottle with a white pump. Every package is completely blank: no labels, no text, no letters, no logos, no symbols, no barcodes. In front of them lie a few fresh chamomile flowers and one sprig of fresh mint. Plain uniform light grey seamless background, soft diffused studio light from the upper left, very soft contact shadow, sharp focus everywhere, natural colours. The whole group is fully inside the frame with generous empty margin on all sides. No hands, no people.

### `flacone.webp` (456×1400)

- Dove: I più richiesti: il flacone in piedi sulla riga che apre l'elenco.
- Controllo ingrandito: Vetro e riflessi credibili, tappo intero, nessuna etichetta.
- Formato chiesto: 3:4. Prompt:

> Studio product photograph, straight-on view at eye level. One single amber glass apothecary bottle with a black rubber dropper cap, standing upright. The bottle is completely blank: no label, no text, no letters, no logo, no symbols. Plain uniform light grey seamless background, soft diffused studio light from the upper left, very soft contact shadow, sharp focus, realistic glass reflections. The whole bottle is fully inside the frame with generous empty margin on all sides. Nothing else in the picture. No hands, no people.

### `crema.webp` (1213×1169)

- Dove: Offerta in evidenza (Crema mani riparatrice), con il cartellino del prezzo sopra.
- Controllo ingrandito: Barattolo e tubo bianchi senza scritte, bordi netti anche sul bianco.
- Formato chiesto: 4:3. Prompt:

> Studio product photograph, straight-on view slightly from above. Two unbranded skincare items side by side: one white plastic cream jar with a white screw lid, and one white squeeze tube with a white flip cap standing upright on its cap, slightly taller than the jar. Both are completely blank: no labels, no text, no letters, no logos, no symbols. Plain uniform medium grey-blue seamless background so the white objects stand out clearly, soft diffused studio light from the upper left, very soft contact shadow, sharp focus. Both objects fully inside the frame with generous empty margin on all sides. Nothing else in the picture. No hands, no people.

### `camomilla.webp` (1275×1299)

- Dove: Apertura: il mazzetto steso davanti alle confezioni.
- Controllo ingrandito: Petali e steli interi, spago leggibile, nessun alone grigio. Nessun fiore viola.
- Formato chiesto: 4:3. Prompt:

> Top-down flat lay photograph of one small bunch of fresh chamomile flowers, white petals and yellow centres with thin green stems, tied together with a short piece of natural twine, lying diagonally. Plain uniform medium grey seamless background, soft diffused studio light, very soft shadow, sharp focus on every flower. The whole bunch is fully inside the frame with generous empty margin on all sides. Nothing else in the picture: no text, no label, no tag, no hands, no people, no purple flowers.

### `menta.webp` (1149×1338)

- Dove: I farmacisti: menta ed eucalipto a cavallo del bordo del blocco scuro.
- Controllo ingrandito: Foglie nitide, bordi seghettati rispettati, nessun alone.
- Formato chiesto: 4:3. Prompt:

> Top-down flat lay photograph of two fresh herb sprigs lying side by side, slightly crossed: one sprig of bright green mint with serrated leaves and one branch of silver-green eucalyptus with round leaves. Plain uniform very light warm grey seamless background, soft diffused studio light, very soft shadow, sharp focus on every leaf. Both sprigs fully inside the frame with generous empty margin on all sides. Nothing else in the picture: no text, no label, no hands, no people, no flowers.

### `sacchetto.webp` (893×1400)

- Dove: Ritiro in 2 ore: il sacchetto di carta che esce dal blocco cielo.
- Controllo ingrandito: Manici interi, pieghe della carta credibili, nessuna stampa sul sacchetto.
- Formato chiesto: 3:4. Prompt:

> Studio product photograph, three-quarter front view at eye level. One small white paper carrier bag with flat white paper handles, the kind a neighbourhood pharmacy hands over at the counter, standing upright and slightly open. The tops of two plain white cardboard boxes and one amber glass bottle with a black cap are peeking out of the bag. The bag and everything in it are completely blank: no print, no text, no letters, no logo, no cross, no symbols. Plain uniform medium grey-blue seamless background so the white bag stands out clearly, soft diffused studio light from the upper left, very soft contact shadow, sharp focus, visible paper texture and creases. The whole bag is fully inside the frame with generous empty margin on all sides. No hands, no people.

## Confezioni del catalogo

Le confezioni delle card, delle righe prodotto e della scheda sono disegnate nel codice
(`src/components/negozio/Confezione.tsx`): niente foto, niente marchi reali.

## Font (`src/app/fonts/`)

- **Gabarito** (titoli) e **Albert Sans** (testi), variabili, licenza SIL Open Font License 1.1, presi dai
  pacchetti `@fontsource-variable/gabarito` e `@fontsource-variable/albert-sans` 6.0.0 e ospitati nel sito.

## Vecchie foto (`public/img/`)

Foto Unsplash (licenza Unsplash) della versione precedente. La home non le mostra più.
