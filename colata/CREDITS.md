# Crediti immagini · Colata

Foto generate con Higgsfield (modello gpt_image_2_6, 1 credito l'una) il 15/12/2026 per il rifacimento della demo. Ottimizzate in WebP (`-l` max 1600 px, `-s` 800 px; ritagli 1000/500 px) con sharp. Le foto "multiple" (più oggetti su fondo trasparente) sono state tagliate in ritagli singoli con uno script.

| File | Prompt |
|---|---|
| v-fiordilatte, v-nocciola, v-pistacchio, v-fondente, v-fragola, v-limone | Product photo, six rectangular stainless steel Italian gelato pans arranged in a neat grid of 3 columns by 2 rows with clear empty space between them, seen from the front and slightly above at 35 degrees. Artisanal gelato heaped in soft waves with spatula marks, not perfect. Flavours: fior di latte, hazelnut with crushed hazelnuts, pistachio (muted olive green, not neon), dark chocolate 70%, strawberry sorbet with seeds, lemon and ginger sorbet. Soft window light from the left, gentle real shadows, light film grain. Isolated on transparent background, no text, no logos, no labels. |
| v-mirtillo, v-gianduia, v-stracciatella, v-bacio, v-pesca, v-caffe | Stesso prompt, gusti: yogurt with blueberry swirl, gianduia, stracciatella, hazelnut biscuit cream with cookie pieces, Volpedo peach sorbet, coffee. |
| v-ricotta, v-lampone, v-basilico, v-zabaione, v-cremino, v-mela | Stesso prompt, gusti: ricotta with fig jam ribbons, raspberry sorbet, basil and lemon sorbet, zabaione, cremino with gianduia stripes, apple and cinnamon. |
| p-* (palline) | Six single round scoops of artisanal Italian gelato, each one separate, grid of 3 by 2 with wide empty space, seen from the side slightly above. Real scoop texture with ridges, slight melting at the base, tiny imperfections. Pistachio, dark chocolate, strawberry, fior di latte, hazelnut, lemon. Soft daylight from the left, light film grain. Isolated on transparent background, no plate, no text. |
| cono, coppetta | Two empty gelato containers side by side: a classic golden wafer cone standing upright, and a small plain cream-coloured paper gelato cup with a wooden flat spoon, no print. Soft daylight, real paper texture, light film grain. Isolated on transparent background, no text, no logos. |
| laboratorio | Editorial photograph inside a small Italian gelato laboratory at seven in the morning: a stainless steel batch freezer extruding fresh fior di latte gelato into a steel pan, forearms and hands of a gelato maker in a white apron guiding it with a flat spatula, face not visible. Morning window light, steam, worn tiles, a crate of ripe peaches, shallow depth of field, light film grain, no text, no logos. |

## Ritagli del rifacimento "banco bianco" (30/12/2026)

Sei foto generate con Higgsfield (modello `auto`, cioè nano_banana_3, uso "product"), una generazione l'una,
nessuna scartata. Scontornate con `.claude/skills/portfolio-cibo/scripts/ritaglia.py` (rembg birefnet-general),
poi bordo ripulito a mano con uno script (colore del bordo preso dall'interno, alone staccato tolto).
Ogni file è sotto i 130 KB. Stanno in `public/assets/img/ritagli/`. La foto `colata-macro` non si usa più ed è stata tolta.

Tutti i prompt finiscono con: "Isolated on a seamless plain light grey studio background, soft even daylight
from top left. Real food photography, sharp, no hands, no text, no labels, no props."

| File | Dove | Prompt | Ombra |
|---|---|---|---|
| cono-tre-gusti | apertura | Tall artisanal Italian gelato cone, golden waffle cone with three scoops stacked: dark chocolate at the bottom, olive-green pistachio in the middle, pink strawberry on top, slightly melting, two thick drips, upright, floating, straight-on eye level, no shadow. | nessuna |
| cialda | apertura | Single fan-shaped gelato wafer biscuit with waffle grid, floating, no shadow. | nessuna |
| cono-caduto | fascia fragola | Gelato cone dropped upside down, wafer point-up on a squashed pistachio scoop melting into a glossy puddle, three-quarter view. | nessuna |
| coppetta-due-gusti | coppetta o cono | Small plain cream paper cup, no print, two scoops (hazelnut with crushed hazelnuts, deep red raspberry sorbet), small flat wooden spoon, three-quarter view. | base |
| vaschetta-asporto | fascia pistacchio | Open plain white expanded polystyrene takeaway tub, no lid, three flavours side by side (hazelnut, strawberry, pistachio) in spatula waves. Medium grey background. | piatta |
| torta-torrone | torte | Whole round semifreddo al torrone, side covered in chopped hazelnuts and nougat, one slice pulled out showing two layers, no plate. | piatta |

## Caratteri

- Modak (Ek Type), licenza SIL Open Font 1.1, da `@fontsource/modak` 6.0.0: `modak-latin-400-normal.woff2`.
- Chivo (Omnibus-Type), licenza SIL Open Font 1.1, da `@fontsource/chivo`: 400, 700, 800 (il 900 è rimasto nella cartella, non è caricato).

