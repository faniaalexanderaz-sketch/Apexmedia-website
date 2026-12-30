# Crediti immagini · Diottria

Foto generate con Higgsfield (modello gpt_image_2_6, 1 credito l'una) il 15/12/2026 per il rifacimento della demo. Ottimizzate in WebP (`-l` max 1600 px, `-s` 800 px; ritagli 1000/500 px) con sharp. Le foto "multiple" (più oggetti su fondo trasparente) sono state tagliate in ritagli singoli con uno script.

| File | Prompt |
|---|---|
| ritratto-tartaruga | Fashion magazine editorial portrait of an Italian woman in her thirties with short dark hair wearing large tortoiseshell acetate eyeglasses, looking out of frame, not smiling, three-quarter view, against a warm ochre plaster wall, hard late afternoon sun with sharp shadow, real skin texture, light 35mm film grain, muted colours, shallow depth of field, no text, no logos. |
| ritratto-oro | Fashion magazine editorial portrait of an Italian man in his sixties with grey stubble and a linen jacket wearing thin round gold metal eyeglasses, reading a folded newspaper (text unreadable), eyes down, not smiling, at a café table under arcades, soft overcast light, real skin texture, light film grain, no logos. |
| ritratto-nero | Fashion magazine editorial portrait of a young Italian person with curly hair wearing bold thick black rectangular acetate eyeglasses, looking sideways, serious, white t-shirt, against a deep teal wall, strong window light, real skin texture, freckles, light film grain, no text, no logos. |
| ritratto-prova | Straight-on front-facing passport-style editorial portrait of an Italian woman in her late twenties without glasses, neutral calm expression, not smiling, head level and centred, eyes looking straight ahead, hair tied back, plain warm grey wall, soft even daylight, real skin texture, light film grain, no jewellery, no text. |
| m-* (8 montature) | Eight different empty eyeglass frames with clear lenses, seen perfectly from the front, temples hidden, grid of 4 by 2 with wide empty space, same width. Round thin gold metal; large tortoiseshell square; thick black rectangular; transparent crystal panto; cat-eye dark red; thin silver titanium rimless; olive green round; honey brown keyhole bridge. Product photography, soft light, real reflections, transparent background, no logos, no text. |
| negozio | Editorial interior photograph of a small independent optician shop in an old Italian city centre building: walnut wall shelves with few eyeglasses, terrazzo floor, round mirror on a wooden counter, shop window with afternoon sun and long shadows, vintage eye examination chair in the back room, no people, light film grain, no readable text, no logos. |
| laboratorio | Close-up editorial photograph of an optician's lens workshop bench: hands of a technician adjusting a tortoiseshell frame with a small screwdriver, lens edging machine, tray of uncut lenses, lensmeter out of focus, warm task lamp, light film grain, no faces, no text, no logos. |

## Rifacimento del 30/12/2026 ("il banco di prova")

Ritagli con sfondo trasparente, controllati ingranditi su fondo magenta e nero.

| File | Origine | Lavorazione |
|---|---|---|
| volto.webp | `ritratto-tartaruga` (Higgsfield, vedi sopra) | scontornato con rembg (modello birefnet-general), bordo stretto di 1 px |
| volto-morbido.webp | `volto.webp` | colore sfocato (gaussiana 10 px) con la sagoma nitida, a metà misura: è la copia "fuori dalla lente" |
| prova-volto.webp | `ritratto-prova` | scontornato con rembg sulla stessa tela 880 × 1168 (calibrazione delle pupille invariata) |
| lettore.webp | `ritratto-oro` | scontornato con rembg e tagliato a testa e spalle (via il giornale e la mano) |
| occhiale-tartaruga, -sole, -ragazzi, -sport | Higgsfield, modello nano_banana_3 (`auto`), 2k, fondo trasparente, 0,75 crediti l'uno (3 crediti in tutto) | rifilati e ridotti a 1400 px, WebP |

`ritratto-nero` non è più usato nella pagina (nel ritaglio restava attaccata l'ombra sul muro).

| File | Prompt |
|---|---|
| occhiale-tartaruga | Product photograph of one single pair of round tortoiseshell acetate eyeglasses with clear demo lenses, temples open, seen from a three-quarter front angle slightly from above, floating, the whole object fully inside the frame with generous empty margin on every side, nothing cropped. Thick glossy acetate with amber, honey and dark brown flecks, two small metal rivets on each hinge, keyhole bridge. Soft even studio light, realistic subtle reflections, sharp focus on the whole object. No brand, no logo, no engraving, no text anywhere. Isolated on a fully transparent background, no shadow, no surface. |
| occhiale-sole | Product photograph of one single pair of square black acetate sunglasses with dark grey-green polarized lenses, temples open, seen from a three-quarter front angle from the right side, floating, the whole object fully inside the frame with generous empty margin on every side, nothing cropped. Thick glossy black acetate, soft sky reflection on the lenses, small metal hinge. Soft even studio light, sharp focus on the whole object. Generic design, no brand, no logo, no engraving, no text anywhere. Isolated on a fully transparent background, no shadow, no surface. |
| occhiale-ragazzi | Product photograph of one single pair of small children's eyeglasses in matte sky-blue flexible rubber-like material, soft rounded rectangular rims, clear demo lenses, short temples open with curved ear tips, seen from a three-quarter front angle slightly from above, floating, the whole object fully inside the frame with generous empty margin on every side, nothing cropped. Soft even studio light, sharp focus on the whole object. Generic design, no brand, no logo, no engraving, no text anywhere. Isolated on a fully transparent background, no shadow, no surface. |
| occhiale-sport | Product photograph of one single pair of wraparound sport cycling glasses: matte black half frame with one large curved amber-orange shield lens, slim black temples open with rubber tips, seen from a three-quarter front angle, floating, the whole object fully inside the frame with generous empty margin on every side, nothing cropped. Soft even studio light, gentle reflection on the lens, sharp focus on the whole object. Generic design, no brand, no logo, no engraving, no text anywhere. Isolated on a fully transparent background, no shadow, no surface. |

Font: League Spartan e Instrument Sans (SIL Open Font License 1.1), dai pacchetti `@fontsource-variable`.
