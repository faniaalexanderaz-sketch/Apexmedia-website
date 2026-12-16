# Crediti delle immagini · Studio Legale Ferraris & Bianchi

Demo di Apex Media. Studio non reale: persone, nomi e luoghi interni sono inventati.

## Da dove vengono

Tutte le 12 foto sono **generate con Higgsfield** (modello `nano_banana_2`, servito come `nano_banana_flash`, 2K).
Licenza: immagini generate per questo progetto con l'account Apex Media, uso commerciale consentito dai termini Higgsfield.

**Unsplash e Pexels:** nessuna foto da queste fonti: l'accesso automatico non era disponibile in questa sessione e non è stato aggirato.
**Nessuna immagine** viene da Google Immagini, da siti di studi legali o di tribunali.

**Rifatte:** la prima versione del ritratto di Ghilardi aveva una cartella con una scritta inglese leggibile, la prima
stilografica un appunto scritto a mano in inglese: rigenerate con prompt senza testo. Nessun logo, nessuna scritta.

## Preset unico (`scripts/immagini.mjs`)

Ogni foto passa dallo stesso trattamento, così il set sembra scattato con la stessa pellicola:

- bianco e nero, `normalise` 1–99 %, contrasto morbido (`linear(224/255, 16)`: i neri non sono mai pieni, le luci non bruciano);
- grana fine a pixel singolo, sempre la stessa (seme fisso, generatore mulberry32), fusa in soft-light;
- piccolo ritaglio dei bordi dove il modello aveva lasciato una cornice (`TAGLIO`);
- uscita in AVIF + WebP a 640 / 1080 / 1600 / 2400 px (non oltre la larghezza vera), segnaposto sfocato in `src/lib/foto.json`,
  e `sala-riunioni.jpg` a 1600 px per Open Graph e dati strutturati.

Per rifarle: `node scripts/immagini.mjs <cartella con i png originali>`.

## Prompt usati

- **avv-ferraris** · Avv. Giulia Ferraris · nano_banana_2, 4:5

  > Black and white documentary portrait photograph of an Italian woman lawyer around 58 years old, short silver-grey hair, reading glasses pushed up on her head, plain dark wool blazer over a simple knit top, seated three-quarter view at an old walnut desk in a classic law office in a northern Italian town. Soft directional daylight from a tall window on the left, gentle falloff into shadow, a few legal books and paper files out of focus behind her. Calm, attentive, serious expression, mouth relaxed, no smile, looking slightly off camera as if listening to a client. Shot on 35mm film, Ilford HP5, fine natural grain, real skin texture with wrinkles and pores, slightly imperfect framing, shallow depth of field. No text, no logos, no scales of justice, no gavel, not glamorous, not retouched, not symmetrical.

- **avv-bianchi** · Avv. Paolo Bianchi · nano_banana_2, 4:5

  > Black and white documentary portrait photograph of an Italian male lawyer around 55 years old, close-cropped grey beard, receding hair, white shirt with sleeves rolled to the forearm and a loosened dark tie, standing in profile by a tall old window in a classic law office, holding a few stapled pages and reading them. Soft window light from the right modeling the face, the room falls into deep shadow behind him, wooden shutters partly visible. Concentrated, serious, no smile. Shot on 35mm film, Ilford HP5, fine natural grain, real skin texture, slightly imperfect framing, shallow depth of field. No text, no logos, no gavel, not glamorous, not retouched.

- **avv-ghilardi** · Avv. Marta Ghilardi · nano_banana_2, 4:5

  > Black and white documentary portrait photograph of an Italian woman lawyer around 40 years old, dark hair pulled back in a low knot, small earrings, simple dark turtleneck, seated three-quarter view with her forearms resting on a large wooden meeting table with two plain unlabeled manila folders and a few blank sheets, a fountain pen in her hand. Soft daylight from a tall window on the right, bookcase of legal volumes softly out of focus behind. Direct calm gaze toward camera, neutral composed expression, no smile. Full-bleed image edge to edge, no border, no frame. Shot on 35mm film, Ilford HP5, fine natural grain, real skin texture, slightly imperfect framing, shallow depth of field. Absolutely no text, no letters, no words, no labels anywhere, no logos, not glamorous, not retouched.

- **avv-cuttica** · Avv. Andrea Cuttica · nano_banana_2, 4:5

  > Black and white documentary portrait photograph of an Italian male lawyer around 34 years old, short dark hair, clean shaven, thin-framed glasses, navy suit jacket without tie, standing three-quarter view leaning against a tall wooden bookcase full of bound legal volumes and archive binders in an old law office. Soft daylight from a window on the left, deep shadows on the right. Thoughtful, serious expression, looking slightly away from camera, no smile, arms loosely crossed. Shot on 35mm film, Ilford HP5, fine natural grain, real skin texture, slightly imperfect framing, shallow depth of field. No text, no logos, not glamorous, not retouched.

- **sala-riunioni** · Sala riunioni con biblioteca (Tav. I, anche Open Graph) · nano_banana_2, 16:9

  > Black and white architectural interior photograph of a classic law firm meeting room in a 19th-century palazzo in a northern Italian town: a long dark walnut table with eight simple wooden chairs, floor-to-ceiling bookcases of bound legal volumes and labelled archive boxes on one wall, two tall windows with old wooden shutters on the other letting in soft overcast daylight, herringbone parquet floor, high ceiling with a plain cornice, a single brass desk lamp. Quiet, orderly, lived-in, a few folders and a glass of water on the table. Shot on medium format film, fine grain, natural light only, soft contrast, slightly off-center composition. No people, no text, no logos, no scales of justice, no gavel, no columns, not CGI.

- **stilografica** · Stilografica sul fascicolo (Tav. II) · nano_banana_2, 3:2

  > Black and white close-up still life photograph: an old black fountain pen with the cap off resting diagonally across a thick paper case file tied with a frayed cotton ribbon, the top sheet covered with tiny out-of-focus typewritten lines and a short ink scribble in the margin that is abstract and illegible, on a worn walnut desk. Raking soft window light from the left, deep shadows, very shallow depth of field, focus only on the gold nib, everything else softly blurred. Full-bleed image, no border. Shot on 35mm film, fine grain, soft contrast. No readable letters or words in any language, no logos, no brand marks.

- **faldoni** · Archivio dei faldoni (informativa) · nano_banana_2, 4:5

  > Black and white photograph of tall wooden archive shelves in an old Italian law office filled with rows of thick cardboard lever-arch binders and string-tied paper folders, spines with small blank paper labels, a wooden library ladder leaning at one side, soft daylight coming from the left raking across the spines. Shot on 35mm film, fine grain, soft contrast, slightly off-axis perspective. No readable text, no logos, no people.

- **timbro** · Timbro d'ufficio (Tav. IV, Quanto costa) · nano_banana_2, 3:2

  > Black and white macro still life photograph: an old wooden-handled rubber office stamp lying on its side next to a small ink pad on a sheet of thick laid paper with a faint circular stamp impression whose text is blurred and illegible, a paper clip, on a dark wooden desk. Soft window light from the right, gentle shadows, shallow depth of field. Shot on 35mm film, fine grain, soft contrast. No readable text, no logos, no coats of arms.

- **finestra** · Il centro dalla finestra (Tav. III) · nano_banana_2, 16:9

  > Black and white photograph looking out from a tall old window of an upper-floor office over the terracotta-tiled rooftops of a small historic northern Italian plain town in winter, chimneys, a baroque church bell tower in the middle distance, light fog over the flat plain and a faint line of trees beyond, the open wooden window shutter and the deep stone window frame visible in the foreground on the left. Overcast soft light, quiet morning. Shot on medium format film, fine grain, soft contrast. No signs, no text, no logos, no people, no mountains.

- **codici** · Codici e riviste (non usata nelle pagine) · nano_banana_2, 3:2

  > Black and white photograph of a row of thick old bound legal code books and law journals on a wooden shelf, cloth and leather spines with faded gilt bands, the titles completely illegible and blurred, one volume pulled slightly forward and lying open showing dense columns of printed text with numbered paragraphs and pencil underlining, soft daylight from the side. Shot on 35mm film, very shallow depth of field, fine grain, soft contrast. No readable words, no logos, no scales of justice, no gavel.

- **portici** · Portici del centro (404) · nano_banana_2, 4:5

  > Black and white street photograph of an empty arcaded portico in the historic centre of a northern Italian plain town in early morning fog: a long receding row of plaster arches and stone pillars, worn stone paving, a closed wooden door with brass knocker, soft diffuse light, no shop signs, no writing anywhere, no cars, no people. Shot on 35mm film, fine grain, soft contrast, slightly off-axis perspective.

- **ingresso** · Ingresso dello studio (Tav. V, Prima consulenza) · nano_banana_2, 3:2

  > Black and white photograph of the entrance hall of a law office in an old palazzo: a tall double wooden door slightly ajar, a bench with two simple chairs for waiting clients, a coat stand with a single dark coat, a small console table with a ceramic bowl, patterned old cement-tile floor, soft daylight entering through the half-open door from a stairwell. Quiet and orderly. Shot on 35mm film, fine grain, soft contrast, slightly off-center framing. No people, no text, no nameplates, no logos.
