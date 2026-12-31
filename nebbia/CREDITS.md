# Crediti e licenze — Nebbia

Tutte le immagini del sito sono **generate** per questa demo: nessuna foto presa da Google Immagini, Pinterest, Instagram o siti di altri negozi. Non ci sono foto stock: i soggetti (flaconi, bottega, confezione) sono di un marchio inventato, quindi sono stati generati.

## Come sono state fatte

1. **Generazione**: Higgsfield, modello scelto in automatico (`auto`), dicembre 2026. Prompt qui sotto.
2. **Scontorno** dei 6 flaconi: Higgsfield `remove_background`.
3. **Ingrandimento 4K** delle 6 foto d'ambiente: Higgsfield `upscale_image`.
4. **Preset unico** (`scripts/preset.py`): stessa curva, stessa temperatura verso il grigio nebbia #D9D8D4, neri sollevati, saturazione 0,78 e grana uguale per tutte, così sembrano un solo servizio fotografico. I flaconi vengono ritagliati sul contorno; dal 31/12/2026 `scripts/ombre.py` li scalda e ne ricava l'ombra colorata.
5. **Formati**: master WebP in `src/assets/`; `next/image` serve AVIF/WebP in più larghezze (640/1280/2400 e intermedie) con caricamento lazy e segnaposto sfocato.

`public/og.jpg` è composta da queste stesse immagini con Pillow.

## Prompt

### flacone-cittadella.webp (3:4)

Real editorial still-life photograph of a single perfume bottle made of very thick heavy clear glass, low and square with chamfered stepped shoulders like a fortress bastion, filled with a pale smoky grey liquid, a matte raw grey stone stopper. Standing alone, centered, full bottle visible with space around it, on a plain warm grey seamless paper background. Soft motivated window light from the left as on a foggy morning, gentle real refraction and caustics, light 35mm film grain, tiny imperfections and bubbles in the glass. Same muted grey palette and same soft light for the whole series. No text, no labels, no logos, no engraving.

### flacone-argine.webp (3:4)

Real editorial still-life photograph of a single perfume bottle: tall slim cylinder of thick greenish recycled glass like old river glass, filled with a pale green-gold liquid, a small dark wooden cap weathered like driftwood. Standing alone, centered, full bottle visible with space around it, on a plain warm grey seamless paper background. Soft motivated window light from the left as on a foggy morning, real refraction, light 35mm film grain, small imperfections in the glass. Same muted grey palette and same soft light for the whole series. No text, no labels, no logos, no engraving.

### flacone-feltro.webp (3:4)

Real editorial still-life photograph of a single perfume bottle: low wide rounded dome of very thick clear glass shaped like the crown of a felt hat, filled with a warm amber-brown liquid, a black felt-covered cap with a thin grosgrain ribbon band. Standing alone, centered, full bottle visible with space around it, on a plain warm grey seamless paper background. Soft motivated window light from the left as on a foggy morning, real refraction, light 35mm film grain, small imperfections. Same muted grey palette and same soft light for the whole series. No text, no labels, no logos, no brand marks.

### flacone-sabato.webp (3:4)

Real editorial still-life photograph of a single perfume bottle: chunky faceted bottle of thick clear glass with irregular hand-cut facets, filled with a pale citrus yellow liquid, a simple turned light oak wooden stopper. Standing alone, centered, full bottle visible with space around it, on a plain warm grey seamless paper background. Soft motivated window light from the left as on a foggy morning, sparkling real refraction, light 35mm film grain, small imperfections. Same muted grey palette and same soft light for the whole series. No text, no labels, no logos.

### flacone-prima-nebbia.webp (3:4)

Real editorial still-life photograph of a single perfume bottle: smooth oval pebble-shaped bottle of thick frosted milky white glass, sandblasted, with the liquid faintly visible inside as a pale haze, a small rounded cap of brushed pewter. Standing upright alone, centered, full bottle visible with space around it, on a plain warm grey seamless paper background. Soft motivated window light from the left as on a foggy morning, light 35mm film grain, tiny imperfections. Same muted grey palette and same soft light for the whole series. No text, no labels, no logos.

### flacone-brina.webp (3:4)

Real editorial still-life photograph of a single perfume bottle: tall flat rectangular flask of very thick clear glass with slightly icy blue-white tint and a thick heavy base, filled with an almost colourless liquid, a tall narrow cap of white ceramic. Standing alone, centered, full bottle visible with space around it, on a plain warm grey seamless paper background. Soft motivated cold window light from the left as on a frosty foggy morning, real refraction, light 35mm film grain, tiny imperfections. Same muted grey palette and same soft light for the whole series. No text, no labels, no logos.

### pianura-filari.webp (3:2)

Real editorial landscape photograph of the Po plain near Alessandria, Piedmont, Italy, at dawn in thick fog: long rows of bare poplar trees and vineyard rows disappearing into white mist, wet grass in the foreground, soft diffused motivated light from a hidden low sun, almost monochrome grey palette with a faint warm tint, light 35mm film grain, natural imperfections. No people, no text, no logos.

### pianura-argine.webp (3:2)

Real editorial landscape photograph of a grassy river embankment along the Tanaro river near Alessandria, Italy, at dawn in dense fog: the top of the levee as a soft line, reeds and a few bare willows, the river barely visible as a silver band, diffused motivated light, almost monochrome grey palette with a faint warm tint, light 35mm film grain, natural imperfections. No people, no text, no logos.

### pianura-strada.webp (3:2)

Real editorial landscape photograph of a straight narrow country road in the Piedmont plain, Italy, at dawn in thick fog, flanked by a ditch and bare plane trees fading into white mist, a small old farmhouse barely visible, wet asphalt, diffused motivated light, almost monochrome grey palette with a faint warm tint, light 35mm film grain, natural imperfections. No people, no cars, no text, no signs, no logos.

### mani.webp (4:5)

Real editorial photograph from above at an angle: two adult hands, natural skin with visible texture and short unpolished nails, opening a plain grey rigid cardboard box lined with soft white tissue paper, inside a thick glass perfume bottle without label and a small folded handwritten card. On a worn wooden table, soft motivated window light from the left on a foggy morning, muted grey and warm wood palette, light 35mm film grain, small imperfections. No face, no text readable, no logos, no rings.

### bottega.webp (4:5)

Real editorial interior photograph of a tiny old perfumery workshop in a historic town centre in Piedmont, Italy: a long worn wooden counter with glass apothecary bottles, small amber vials, a brass scale and paper blotters, old plastered grey walls, a tall window with fog outside giving soft diffused motivated light. Quiet, empty, muted grey and warm wood palette, light 35mm film grain, natural imperfections and dust. No people, no text, no labels, no logos.

### materie.webp (1:1)

Real editorial macro photograph of perfume raw materials on grey slate: a few drops of golden translucent resin, a dried pale iris root and a fresh lilac-grey iris petal, wet fallen leaves with water droplets. Very shallow depth of field, soft motivated foggy window light from the left, muted grey palette with a faint warm amber and violet hint, light 35mm film grain, natural imperfections. No text, no logos, no hands.

### Boccette dell'organo (boccetta-*.webp, scontornate)

Stesso prompt per tutte e sei, cambia solo il liquido (chiaro, oro, ambra, verde, scuro, lattiginoso):

Real editorial still-life photograph of one small perfumer's apothecary vial, about 10 cm tall, thick clear glass, straight cylinder with rounded shoulders, a natural cork stopper, filled two thirds with [colour] liquid, a small blank cream paper label tied with thin cotton string at the neck. Standing alone, centered, on a plain warm grey seamless paper background, straight-on eye-level view. Soft window light from the left like a foggy morning, real refraction, fine 35mm film grain. Same muted palette and same light for the whole series. No text, no logos, no writing on the label.

Sfondo tolto con lo strumento di scontorno di Higgsfield, poi `scripts/preset.py`.

### Famiglie delle materie (famiglia-*.webp)

Real editorial macro photograph seen from above at a slight angle: [ingredients] arranged loosely on a dark grey slate surface. Soft diffused window light from the left like a foggy morning, shallow depth of field, muted desaturated palette, fine 35mm film grain. Same slate and same light for the whole series. No text, no props, no hands.

- agrumi: bergamot peel, orange peel curl, a slice of unripe pear
- erbe: wet poplar leaves, basil, fennel seeds, juniper berries
- spezie: black peppercorns, cardamom pods, dried mint
- fiori: iris rhizome, violets, orange blossoms
- legni: cedar shavings, vetiver roots, oakmoss
- resine: frankincense tears, tonka beans, a dried tobacco leaf
- muschi: ambrette seeds, rice grains, a piece of grey felt, brown paper
- minerali: a wet river stone, damp soil, frost on grass

### Materie prime ritagliate (ritaglio-*.webp, dicembre 2026)

Sei immagini Higgsfield, due soggetti ciascuna: iris e pera acerba; incenso e pepe nero; vetiver e muschio di quercia;
tabacco biondo e fava tonka; buccia d'arancia e basilico; ginepro e fiori d'arancio. Sfondo tolto e ombra lunga
aggiunta con `scripts/ombre.py`. I prompt esatti di queste sei non sono stati conservati.

## Caratteri

- **Italiana**, **Alegreya Sans** e **Fragment Mono**, Google Fonts, licenza SIL Open Font License 1.1, caricati con `next/font` (file serviti dal sito).

## Codice

- GSAP (licenza standard GSAP, gratuita), Lenis (MIT), Next.js (MIT), zustand (MIT).
- Lo shader della nebbia è scritto a mano per questo sito (`src/lib/nebbia-motore.ts`).
