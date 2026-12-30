# Crediti immagini · Autoscuola Marengo

Rifacimento "foglio rosa" del 30/12/2026. Tutte le immagini sono generate: non ritraggono persone, veicoli o
luoghi reali. Nessun marchio: auto, scooter, casco e chiave sono modelli generici senza stemmi, le targhe sono vuote.

## Ritagli (sfondo trasparente)

Generati con Higgsfield il 30/12/2026 (modello `nano_banana_3`, 2k, 0,75 crediti l'uno: 5 immagini, 3,75 crediti),
poi scontornati con `.claude/skills/portfolio-servizi/scripts/ritaglia.py` (rembg, modello birefnet-general) e
salvati in WebP. Ogni ritaglio è stato controllato ingrandito su fondo magenta e su fondo nero: bordi puliti,
nessuna scritta sbagliata, nessun marchio. Gli originali e i file di controllo non stanno nel repo.

| File in `public/assets/img/` | Dove si vede | Prompt |
|---|---|---|
| `auto.webp`, `auto-s.webp` | apertura | Studio product photograph of a small generic white five-door city hatchback car, front three-quarter view from slightly above eye level, the front of the car pointing towards the left of the frame, the whole car in frame with empty margin all around, front wheels straight. Plain uniform mid-grey seamless studio background, soft even studio lighting, only a very faint contact shadow under the car. Left-hand drive. The car is a generic unbranded design: no badges, no logos, no emblems on the grille, bonnet, wheels or tailgate; smooth plain grille; the front licence plate is a completely blank white plate with no characters; no text anywhere, no stickers, no roof sign. Clean glass, realistic tyres, simple five-spoke alloy wheels with perfectly round rims. Photorealistic, sharp clean edges, 50mm lens. (3:2) |
| `cono-1.webp`, `cono-2.webp`, `cono-3.webp`, `cono.webp` | apertura e tappe | Studio product photograph of three identical orange traffic cones, each with one wide white reflective band around the middle and a square black rubber base, standing upright side by side in a row with clear empty space between them, not touching and not overlapping, seen from slightly above eye level. All three cones whole in frame with empty margin all around. Plain uniform light grey seamless studio background, soft even lighting, only very faint contact shadows. Slightly used realistic plastic texture. No text, no logos, no labels, no stickers. Photorealistic, sharp clean edges. (3:2, una foto sola tagliata in tre coni; `cono.webp` è il secondo, piccolo) |
| `stop.webp` | quiz | Studio product photograph of a road stop sign on a pole: a red octagonal sign with a thin white border and the single word STOP in bold white capital letters, correctly spelled S-T-O-P, mounted on top of a round galvanised grey steel pole. Seen straight from the front, the sign in the upper part of the frame and the pole running straight down and out of the bottom edge of the frame. Plain uniform light grey seamless studio background, soft even lighting, no cast shadow on the background. No other text, no stickers, no logos, no graffiti. Photorealistic, sharp clean edges. (2:3) |
| `scooter.webp`, `scooter-s.webp` | patenti e prezzi | Studio product photograph of a generic small 50cc city scooter (moped) with a cream white body, black seat, black tyres and round headlight, parked on its centre stand, three-quarter side view with the front wheel towards the right of the frame, seen from eye level. The whole scooter in frame with empty margin all around. Plain uniform mid-grey seamless studio background, soft even studio lighting, only a very faint contact shadow. Generic unbranded design: no logos, no badges, no brand names, no text, no stickers; the rear licence plate is blank with no characters. Perfectly round wheels. Photorealistic, sharp clean edges. (4:3) |
| `casco.webp`, `chiave.webp` | istruttori, iscrizione | Studio product photograph of two separate objects placed far apart on a plain uniform light grey seamless background, with a wide empty gap between them so they do not touch or overlap. On the left: an open-face jet motorcycle helmet in matte black with a clear flip-up visor, three-quarter view, sitting upright. On the right: a modern car key with a plain black plastic fob and a straight metal blade, attached to a simple plain steel key ring, lying flat and photographed from above. Both objects whole in frame with empty margin. No logos, no brand names, no text, no emblems on either object. Soft even lighting, only very faint contact shadows. Photorealistic, sharp clean edges. (3:2, una foto sola tagliata in due) |

## Foto

| File | Origine | Prompt |
|---|---|---|
| `aula-l.webp`, `aula-s.webp` | Higgsfield, modello `gpt_image_2_6`, 15/12/2026 (riusata dal sito precedente). In pagina ha la didascalia "Immagine dimostrativa". | Editorial photograph of a small driving school theory classroom in Italy at 6 pm: rows of simple desks, teenage students seen from behind taking notes, an instructor near a printed board of road sign shapes (no readable text), warm light through tall windows, worn linoleum, light film grain, no faces to camera, no logos. |

Tolte dal sito il 30/12/2026: `asfalto`, `cielo`, `lezione-auto`, `mani-volante` (servivano alla strada 3D e alla
versione "segnaletica"; le ultime due, ingrandite, non reggevano).

## Disegni e caratteri

- Logo (cono), mappa della sede e segnali delle domande del quiz: SVG originali scritti nel codice
  (`src/render.js`, `src/picto.js`). I segnali del quiz hanno forme e colori del Codice della strada, ridisegnati.
- Bowlby One (Vernon Adams) e Rubik (Hubert & Fischer e altri): licenza SIL Open Font 1.1, file presi dai pacchetti
  `@fontsource/bowlby-one` e `@fontsource/rubik` e serviti dal sito (`public/assets/fonts/`).
- Il "foglio d'iscrizione" è un modulo inventato: non riproduce moduli, timbri o stemmi della Motorizzazione.
