# Immagini di Cascina Valbrina

## Ritagli (`public/foto/ritagli/`)

Otto immagini generate con Higgsfield (`generate_image_batch`, modello `auto` che ha scelto `nano_banana_3`, uso `product`) il 30/12/2026, poi
scontornate con `scripts/ritaglia.py` della radice (rembg). Le bottiglie escono con l'etichetta bianca e
vuota: nome, annata e "Cascina Valbrina" sono testo vero scritto dal sito sopra l'etichetta
(`src/components/Bottiglia.tsx`, misure in `data/vini.ts`, ricavate da `scripts/misura-ritagli.py`).
Nessuna scritta generata, nessuna mano, nessun marchio. Ogni ritaglio è stato guardato ingrandito su fondo
chiaro e scuro prima di usarlo.

Le generazioni sono 8 e tutte usate: due in più del tetto di 6 immagini per sito.

| File | Formato | Ritaglio |
| --- | --- | --- |
| `grignolino.webp`, `barbera.webp`, `superiore.webp`, `dolcetto.webp` | 9:16 | `--max 1600 --ombra base` |
| `cortese.webp` | 9:16 | `--max 1600 --ombra base` |
| `metodo.webp` | 9:16 | `--max 1600 --ombra base` |
| `grappolo.webp` | 3:4 | `--max 1400 --ombra no` |
| `foglia.webp` | 1:1 | `--max 1100 --ombra no` |

### Prompt

Quattro rossi (cambia solo il colore della capsula: `brick-red` Grignolino, `deep burgundy wine-red` Barbera
d'Asti, `old-gold` Barbera Superiore, `dark plum-violet` Dolcetto):

> A single full 750 ml bottle of red wine, classic Bordeaux-shaped bottle with straight sides and high
> shoulders, very dark antique-green glass, matte {colore} capsule over the neck, one rectangular blank plain
> white paper label with no text and no logo centred on the body of the bottle. Whole bottle inside the frame
> with margin around, standing upright, straight-on eye level camera, no perspective distortion. Isolated on a
> seamless plain light grey studio background, soft even daylight from top left, one soft vertical highlight on
> the glass, soft natural contact shadow. Real product photography, sharp, no hands, no text, no lettering, no
> logo, no props.

Cortese: stesso prompt con "bottle of white wine, tall slender bottle with gently sloping shoulders, light
yellow-green transparent glass with visible pale straw-yellow wine inside, matte pale gold capsule" e fondo
"medium grey".

Metodo classico: stesso prompt con "bottle of traditional-method sparkling wine, heavy champagne-shaped bottle
with wide body and long sloping shoulders, dark green glass, long ivory-white foil capsule covering the cork,
wire cage and the upper neck".

Grappolo:

> One large compact bunch of ripe dark blue-black Barbera wine grapes with natural matte bloom on the berries,
> hanging vertically from a short piece of brown woody vine cane at the top, with one green vine leaf attached
> to the cane on the left. Whole bunch, cane and leaf inside the frame with margin around, straight-on view.
> Isolated on a seamless plain light grey studio background, soft even daylight from top left, no cast shadow.
> Real food photography, sharp, no hands, no text, no labels, no props.

Foglia:

> One single fresh grapevine leaf, five lobes with serrated edges, deep green with the first red and
> wine-coloured autumn tints along the edge, short reddish stalk, lying flat, seen from directly above. Whole
> leaf inside the frame with margin around. Isolated on a seamless plain light grey studio background, soft
> even daylight from top left, very soft shadow. Real botanical photography, sharp veins, no hands, no text, no
> labels, no props.

## Fotografie (`public/foto/*.jpg`)

Pexels, licenza libera, preparate con `scripts/foto.mjs` (il numero della foto su Pexels è nella prima colonna
dell'elenco dentro lo script). In home si vedono `cantina.jpg` (degustazioni) e `viti-vecchie.jpg` (Barbera
Superiore); le altre stanno nelle pagine interne. Le sei foto "nel bicchiere" sono state tolte.

## Mappe

La mappa delle parcelle e quella per arrivare sono disegnate nel codice (`src/lib/terreno.ts`,
`src/components/mappa/`, `src/components/home/MappaStilizzata.tsx`).
