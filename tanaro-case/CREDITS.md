# Crediti · Immobiliare Bellingeri (cartella `tanaro-case`)

## Immagini ritagliate (`public/ritagli/`)

Generate il 30/12/2026 con Higgsfield (modello `nano_banana_3`, 2k, 0,75 crediti l'una: 3,75 crediti in
tutto), poi scontornate con `rembg` (modello `birefnet-general`) tramite
`.claude/skills/portfolio-servizi/scripts/ritaglia.py`. Ogni ritaglio è stato controllato ingrandito su
fondo magenta e nero: nessuna scritta, nessun numero civico, finestre allineate, bordi puliti.
Sono immagini dimostrative: le case non esistono.

| File | Soggetto | Dove si vede |
|---|---|---|
| `chiave.webp` | chiave di ottone con anello | ingresso (una per agente) |
| `mazzo.webp` | mazzo di tre chiavi con portachiavi a casetta di legno | caricamento, stati vuoti |
| `villetta.webp` | villetta rosa anni '90 con portico e garage | ingresso, pagina 404 |
| `palazzina.webp` | palazzina ocra con persiane verdi | ingresso |
| `condominio.webp` | condominio anni '60 con balconi | ingresso |

Prompt usati:

1. **chiave** (2:3): "Studio product photograph of one single classic brass house door key hanging
   perfectly vertical from a plain small steel split key ring. The ring is at the top, the round bow of
   the key hangs just below it, the notched blade points straight down. Straight-on front view, the whole
   object visible with generous margin, centered. Plain uniform light grey seamless background, soft even
   studio light, almost no shadow, sharp focus, realistic slightly worn brass. Smooth blank metal: no
   engraving, no text, no letters, no numbers, no logo, no brand mark, no tag, no hands."
2. **palazzina** (3:4): "Realistic photograph, perfectly frontal straight-on elevation view with no
   perspective distortion, of a small three-storey town house from Piedmont, northern Italy (palazzina):
   warm ochre yellow plaster, dark green wooden louvered shutters on evenly spaced, perfectly aligned
   rectangular windows, two small wrought iron balconies, one wooden front door in the centre of the
   ground floor, terracotta tiled roof with one chimney. […] isolated on a plain uniform pale blue studio
   background like a cut-out architectural model photo. Soft overcast daylight, straight vertical walls.
   No street, no pavement, no trees, no plants, no people, no cars, no shop, no signs, no text, no
   letters, no house numbers, no logos, no neighbouring buildings."
3. **villetta** (4:3): stessa inquadratura, "small two-storey Italian detached family house (villetta)
   from the 1990s: pale salmon pink plaster, pitched terracotta tiled roof, brown wooden shutters on
   aligned rectangular windows, a small covered porch with the wooden front door, one plain brown garage
   door, a first-floor balcony with a simple metal railing […] No garden, no fence […]".
4. **condominio** (3:4): stessa inquadratura, "five-storey Italian apartment block from the 1960s
   (condominio): cream plaster facade, ground floor clad in small brown clinker tiles, a regular grid of
   aligned windows with grey roller shutters lowered at different heights, long balconies with simple
   thin metal railings, flat roof, one glass and aluminium entrance door in the centre of the ground
   floor […] no laundry […] no antennas […]".
5. **mazzo** (1:1): "Studio product photograph, top-down view, of a small bunch of three different house
   keys (one brass, two silver steel) on a plain steel split ring together with a simple small keychain
   shaped like a little house cut from plain natural light wood. The keys are fanned out, lying flat.
   […] plain uniform light grey seamless background […] no engraving, no text, no letters, no numbers,
   no logos, no brand marks, no hands."

Il cartello VENDESI e le targhette delle chiavi non sono immagini: sono HTML e CSS.

## Foto degli interni (`public/foto/`)

Unsplash (licenza Unsplash), ritoccate. Circa metà degli immobili non ha foto: al loro posto c'è la
planimetria SVG generata da `src/lib/planimetria.ts`.

## Caratteri

- Wix Madefor Display e Wix Madefor Text (SIL Open Font License 1.1), dai pacchetti
  `@fontsource-variable/wix-madefor-display` e `@fontsource-variable/wix-madefor-text`.
- "Tanaro Num" (`src/app/fonts/TanaroNum-*.woff2`): derivato da Wix Madefor Text con
  `scripts/cifre.py` (solo le cifre 0-9, tutte larghe uguali). Stessa licenza OFL, nome diverso
  dall'originale.

## Icone

Lucide (licenza ISC). Le icone dell'app (`public/icone/`, `src/app/icon.png`) sono disegnate nel codice.
