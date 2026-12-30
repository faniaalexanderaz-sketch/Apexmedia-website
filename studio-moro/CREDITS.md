# Crediti · Studio Dentistico Moro & Associati (demo)

## Immagini

Tutte le immagini sono in `public/ritagli/`, generate con Higgsfield il 30/12/2026 (5 immagini, circa
4,5 crediti in tutto) e poi scontornate con `rembg` (modello birefnet-general) tramite
`.claude/skills/portfolio-servizi/scripts/ritaglia.py`. Le persone non esistono: sono "foto
dimostrative" e non ritraggono i professionisti descritti nel sito. Originali e fogli di controllo
restano fuori dal repo.

| File | Dove si vede | Modello |
| --- | --- | --- |
| `dentista.webp` (894×1400) | apertura | seedream_5_5 |
| `igienista.webp` (994×1400) | "Hai paura del dentista?" | seedream_5_5 |
| `dentista-uomo.webp` (860×1400) | domande | seedream_5_5 |
| `strumenti.webp` (1235×1018) | prezzi e rate | nano_banana_3 |
| `poltrona.webp` (1317×1400) | studio, orari e contatti | nano_banana_3 |

Ritocco: su `dentista-uomo` il modello aveva disegnato un finto ricamo sul taschino del camice; è
stato coperto a mano prima dello scontorno (nessuna scritta, nessun marchio).

### Prompt

1. **dentista** – "Professional studio photograph of a female dentist around 40 years old,
   Mediterranean look, dark brown hair tied back, wearing a clean white lab coat over a light blue
   scrub top. Half-length shot from the waist up, body turned slightly to the left, face towards the
   camera, calm friendly closed-mouth smile. Arms relaxed straight down along the body, hands below
   the frame and not visible. Uniform plain mid-light grey seamless studio backdrop, soft even
   diffused light, natural skin texture, sharp focus, 85mm lens. No name badge, no embroidery, no
   text, no logo, no stethoscope, no jewelry, nothing in the pockets."
2. **igienista** – "Professional studio photograph of a female dental hygienist around 30 years old,
   light brown hair in a low bun, wearing plain sky-blue medical scrubs with a V neck, a light blue
   surgical mask pulled down and resting under her chin. Half-length shot from the waist up, standing
   straight facing the camera, gentle reassuring smile. Arms relaxed straight down along the body,
   hands below the frame and not visible. Uniform plain mid-light grey seamless studio backdrop, soft
   even diffused light, natural skin texture, sharp focus, 85mm lens. No name badge, no embroidery,
   no text, no logo, no jewelry."
3. **dentista-uomo** – "Professional studio photograph of a male dentist around 50 years old,
   Mediterranean look, short salt-and-pepper hair, short trimmed beard, thin glasses, wearing a clean
   white lab coat over a navy blue scrub top. Half-length shot from the waist up, three-quarter view
   with the body turned to the right, face towards the camera, calm attentive expression. Arms
   relaxed straight down along the body, hands below the frame and not visible. Uniform plain
   mid-light grey seamless studio backdrop, soft even diffused light, natural skin texture, sharp
   focus, 85mm lens. No name badge, no embroidery, no text, no logo, no stethoscope."
4. **strumenti** – "Top-down product photograph of two stainless steel dental instruments lying side
   by side diagonally: a dental mouth mirror with a small round mirror head and a dental explorer
   probe with a thin curved hook tip. Both complete and fully inside the frame with space around
   them, satin brushed steel handles. Uniform plain pale blue-grey matte background, soft even studio
   light, one soft short shadow. No hands, no tray, no text, no engraving, no logo, no brand."
5. **poltrona** – "Product photograph of a modern dental patient chair unit seen from the side in
   three-quarter view: reclined chair with light blue seamless upholstery, white base, one overhead
   round operating lamp on an articulated arm, a small instrument tray on an arm. The whole unit
   fully inside the frame with space around it. Uniform plain light grey seamless studio background
   and floor, soft even light, soft contact shadow on the floor. No people, no screens, no monitor,
   no text, no logo, no brand, no cables on the floor."

Le 14 foto di prima (Unsplash, in `public/foto/`) sono state tolte: nessuna è più usata.

## Caratteri

Hedvig Letters Serif e Hedvig Letters Sans (Kanon Foundry per Hedvig), SIL Open Font License 1.1.
File woff2 presi da `@fontsource/hedvig-letters-serif` e `@fontsource/hedvig-letters-sans` e
ospitati in `src/app/fonts/` (licenza in `src/app/fonts/OFL.txt`).

## Icone

Phosphor Icons (Light), licenza MIT.
