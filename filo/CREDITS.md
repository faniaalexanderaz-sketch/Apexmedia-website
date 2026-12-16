# Crediti immagini · Filo

Foto generate con Higgsfield (modello gpt_image_2_6, qualità alta) il 16/12/2026. Gli originali PNG stanno in
`raw/` (non pubblicati, esclusi da git). `npm run img` (`scripts-img.mjs`, sharp) prepara tutto in
`public/assets/img/`: tessuti `-l` 1200 px (lente e pezza), `-s` 420 px (campioni), `-tex` tessera senza giunte per
la camicia (luce radente tolta; tinte unite fuse a metà tessera, fantasie a specchio 2×2); foto `-l` 1400 / `-s` 700.

| File | Prompt |
|---|---|
| t-oxford-bianco / azzurro / rosa | Top-down macro photograph of a flat swatch of [white / light sky-blue / pale pink] Oxford cotton shirting fabric filling the entire frame edge to edge, visible basket-weave texture. Strong low raking daylight from the upper left that reveals every thread. Natural, real, slight imperfections, no folds, no text, no edges visible. |
| t-popeline-bianco / righe / quadretti | Stesso schema: fine bright white cotton poplin, very tight smooth plain weave with a subtle sheen / navy and white bengal stripes 3 mm / small light blue and white gingham micro check 2 mm. |
| t-lino-naturale / sabbia / salvia | Stesso schema: natural off-white / sand beige / faded sage green linen, irregular slubby yarns, open weave. |
| t-flanella-grigio / tartan / cammello | Stesso schema: brushed cotton flannel in solid heather grey / muted tartan in deep navy, forest green and a thin rust red line / camel brown and cream buffalo check 2 cm, fuzzy napped surface. |
| camicia-base | Product photograph of a plain pure white cotton dress shirt on an invisible ghost mannequin, seen perfectly frontal and centred, symmetrical. Fully buttoned with a short upright mandarin band collar, long sleeves hanging straight down with simple one-button barrel cuffs, no chest pocket, straight hem. Soft even studio light, gentle natural creases. Isolated on transparent background, no text, no logos. |
| var-italiano (→ collo-italiano, taschino, polsi-gemelli) | Modifica della base (stessa inquadratura, allineata al pixel): classic Italian point collar; one plain patch chest pocket on the shirt's left chest; French double cuffs with small plain round silver cufflinks. |
| var-francese (→ collo-francese) | Modifica della base: wide French spread collar (cutaway). |
| var-buttondown (→ collo-buttondown) | Modifica della base: button-down collar with two tiny white buttons. |
| sarto | Editorial photograph of a tailor seen from behind in a small Italian tailoring workshop, a cream measuring tape draped around his neck, white shirt with rolled sleeves and dark waistcoat, looking at shelves of fabric rolls. Soft window light, light 35mm film grain, face not visible, no text, no logos. |
| forbici | Editorial photograph from above of a tailor's hands cutting dark navy wool cloth with large black steel tailor's shears on a wooden cutting table, white chalk lines, paper pattern pieces, pins. Morning window light, film grain, face not visible. |
| gesso | Close-up of a hand holding a flat triangle of tailor's chalk drawing a thin line on pale blue shirting fabric along a metal ruler, chalk dust, pins. Soft raking window light. |
| tavolo | Top-down photograph of a large wooden tailor's cutting table covered with brown kraft paper shirt pattern pieces with dashed lines, a cream measuring tape, pins, a spool of red thread, shears, white chalk. Soft raking daylight. |

I livelli della camicia (`collo-*`, `taschino`, `polsi-gemelli`) sono ritagli rettangolari sfumati delle varianti:
sovrapposti alla base combaciano al pixel.
