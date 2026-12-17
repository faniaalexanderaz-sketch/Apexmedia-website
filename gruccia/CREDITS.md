# CREDITS · GRUCCIA

Tutte le immagini del sito sono state **generate con Higgsfield** (modello `gpt_image_2`, risoluzione 4K, qualità *low*) per questa demo di Apex Media. Nessuna foto viene da Google, Pinterest, Instagram, siti di maison o di negozi. Nessun marchio, logo o volto riconoscibile.

Licenza: immagini generate dall'account Apex Media su Higgsfield, uso commerciale consentito dal piano. Persone, capi, laboratori e boutique sono inventati.

## Lavorazione

- **Capi**: per ogni capo UNA sola immagine 16:9 con le tre viste (profilo sinistro, davanti, spalle) sullo stesso manichino, stessa luce e stesso fondo; poi tagliata in tre lastre da `scripts/taglia_trittici.py`, che trova le cuciture fra le viste. Così le tre angolazioni combaciano davvero.
- **Ritagli** (scatola, coperchio, velina): scontornati con `rembg` (modello `isnet-general-use`, MIT).
- **Preset unico** (`scripts/preset.py`): desaturazione 0,82, temperatura leggermente calda, neri sollevati, curva a S morbida, grana fine più forte nelle ombre, nitidezza leggera; WebP q86, lato lungo 2400 px. Next.js serve poi AVIF/WebP a 640/1280/1920.

## Prompt

### `capi/cappotto-marengo-{profilo,fronte,spalle}`

Higgsfield · gpt_image_2 · 4K · 16:9

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. A three-view turnaround of ONE long double-breasted camel wool-and-cashmere overcoat on ONE vintage tailor's dress form (headless linen torso on a turned dark wooden stand). The frame is split into three equal vertical thirds, the same coat shown three times: LEFT third = left side profile, CENTER third = front, RIGHT third = back view. Each view centered in its third, same scale, same camera height at chest level, same distance, 85mm lens, full garment from shoulders to hem visible with the wooden stand foot, generous space above and below. Identical lighting in all three: a large window to the left casting soft directional light plus a white bounce panel on the right, real soft contact shadows on a pale ivory plaster floor, plain warm ivory plaster wall. Horn buttons, peak lapels, visible wool texture, slight creases at the elbows.

### `capi/cappotto-bormida-{profilo,fronte,spalle}`

Higgsfield · gpt_image_2 · 4K · 16:9

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. A three-view turnaround of ONE single-breasted anthracite grey boiled-wool overcoat, knee length, concealed fly front, raw cut edges on ONE vintage men's tailor's dress form (headless linen torso on a turned dark wooden stand). The frame is split into three equal vertical thirds separated by thin seams, the same coat shown three times: LEFT third = left side profile, CENTER third = front, RIGHT third = back view. Each view centered in its third, same scale, same camera height, same distance, 85mm lens, full garment from shoulders to hem visible with the wooden stand foot, generous space above and below. Identical lighting in all three: a large window to the left casting soft directional light plus a white bounce panel on the right, real soft contact shadows on a pale ivory plaster floor, plain warm ivory plaster wall. Dense felted wool texture, no visible buttons, notch lapels, a slight crease at the elbows.

### `capi/cappotto-scrivia-{profilo,fronte,spalle}`

Higgsfield · gpt_image_2 · 4K · 16:9

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. A three-view turnaround of ONE long tobacco-brown double-faced cashmere wrap coat with a tied belt, robe style, unlined on ONE vintage women's tailor's dress form (headless linen torso with a narrow waist, on a turned dark wooden stand). The frame is split into three equal vertical thirds separated by thin seams, the same coat shown three times: LEFT third = left side profile, CENTER third = front, RIGHT third = back view. Each view centered in its third, same scale, same camera height, same distance, 85mm lens, full garment from shoulders to hem visible with the wooden stand foot, generous space above and below. Identical lighting in all three: a large window to the left casting soft directional light plus a white bounce panel on the right, real soft contact shadows on a pale ivory plaster floor, plain warm ivory plaster wall. Soft heavy drape, hand-finished edges, wide shawl-like lapels, the belt knotted loosely at the waist.

### `capi/cappotto-orba-{profilo,fronte,spalle}`

Higgsfield · gpt_image_2 · 4K · 16:9

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. A three-view turnaround of ONE short navy blue melton wool peacoat, double-breasted with eight dark brass buttons, hip length on ONE vintage women's tailor's dress form (headless linen torso with a narrow waist, on a turned dark wooden stand). The frame is split into three equal vertical thirds separated by thin seams, the same coat shown three times: LEFT third = left side profile, CENTER third = front, RIGHT third = back view. Each view centered in its third, same scale, same camera height, same distance, 85mm lens, full garment from shoulders to hem visible with the wooden stand foot, generous space above and below. Identical lighting in all three: a large window to the left casting soft directional light plus a white bounce panel on the right, real soft contact shadows on a pale ivory plaster floor, plain warm ivory plaster wall. Dense melton texture, slanted welt pockets, wide notch collar.

### `capi/giacca-tanaro-{profilo,fronte,spalle}`

Higgsfield · gpt_image_2 · 4K · 16:9

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. A three-view turnaround of ONE single-breasted two-button tweed sport jacket in grey-brown herringbone with patch pockets with flaps, worn over a pale blue shirt on ONE vintage men's tailor's dress form (headless linen torso on a turned dark wooden stand). The frame is split into three equal vertical thirds separated by thin seams, the same jacket shown three times: LEFT third = left side profile, CENTER third = front, RIGHT third = back view. Each view centered in its third, same scale, same camera height, same distance, 85mm lens, full garment from shoulders to hem visible with the wooden stand foot, generous space above and below. Identical lighting in all three: a large window to the left casting soft directional light plus a white bounce panel on the right, real soft contact shadows on a pale ivory plaster floor, plain warm ivory plaster wall. Visible herringbone weave with a faint rust thread, natural soft shoulder, horn buttons, centre vent at the back.

### `capi/abito-cittadella-{profilo,fronte,spalle}`

Higgsfield · gpt_image_2 · 4K · 16:9

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. A three-view turnaround of ONE smoke grey wool flannel two-piece suit (single-breasted jacket and matching trousers with one pleat) worn by a slim man with white shirt and dark brown leather shoes worn by ONE man whose head is out of frame (framed from the collar down to the shoes). The frame is split into three equal vertical thirds separated by thin seams, the same suit shown three times: LEFT third = left side profile, CENTER third = front, RIGHT third = back view. Each view centered in its third, same scale, same camera height, same distance, 85mm lens, full figure from collar to shoes, head cropped out of frame, generous space above and below. Identical lighting in all three: a large window to the left casting soft directional light plus a white bounce panel on the right, real soft contact shadows on a pale ivory plaster floor, plain warm ivory plaster wall. Soft matte flannel, trousers with a sharp crease, natural relaxed pose, hands relaxed at the sides with real hands.

### `capi/pantalone-spalto-{profilo,fronte,spalle}`

Higgsfield · gpt_image_2 · 4K · 16:9

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. A three-view turnaround of ONE pair of high-waisted mid-grey wool flannel trousers with two pleats, side buckle adjusters and 4 cm turn-ups, worn with dark brown leather shoes and a tucked white shirt worn by ONE man framed from the waist down to the floor (no head, no face, torso mostly out of frame). The frame is split into three equal vertical thirds separated by thin seams, the same trousers shown three times: LEFT third = left side profile, CENTER third = front, RIGHT third = back view. Each view centered in its third, same scale, same camera height, same distance, 85mm lens, framed from the waist to the floor, generous space above and below. Identical lighting in all three: a large window to the left casting soft directional light plus a white bounce panel on the right, real soft contact shadows on a pale ivory plaster floor, plain warm ivory plaster wall. Sharp pressed crease, real fabric break over the shoes, brass side buckles.

### `capi/blazer-gagliaudo-{profilo,fronte,spalle}`

Higgsfield · gpt_image_2 · 4K · 16:9

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. A three-view turnaround of ONE double-breasted women's blazer in a large black-and-white Prince of Wales check with a faint teal thread, hip length, grey mother-of-pearl buttons on ONE vintage women's tailor's dress form (headless linen torso with a narrow waist, on a turned dark wooden stand). The frame is split into three equal vertical thirds separated by thin seams, the same blazer shown three times: LEFT third = left side profile, CENTER third = front, RIGHT third = back view. Each view centered in its third, same scale, same camera height, same distance, 85mm lens, full garment from shoulders to hem visible with the wooden stand foot, generous space above and below. Identical lighting in all three: a large window to the left casting soft directional light plus a white bounce panel on the right, real soft contact shadows on a pale ivory plaster floor, plain warm ivory plaster wall. Check pattern carefully matched across pockets and lapels, slightly structured shoulder.

### `capi/pantalone-valenza-{profilo,fronte,spalle}`

Higgsfield · gpt_image_2 · 4K · 16:9

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. A three-view turnaround of ONE pair of black wool crepe high-waisted wide-leg trousers reaching the floor, pressed front creases, worn with black low-heeled leather shoes and a tucked ivory silk top worn by ONE woman framed from the waist down to the floor (no head, no face). The frame is split into three equal vertical thirds separated by thin seams, the same trousers shown three times: LEFT third = left side profile, CENTER third = front, RIGHT third = back view. Each view centered in its third, same scale, same camera height, same distance, 85mm lens, framed from the waist to the floor, generous space above and below. Identical lighting in all three: a large window to the left casting soft directional light plus a white bounce panel on the right, real soft contact shadows on a pale ivory plaster floor, plain warm ivory plaster wall. Matte crepe, long fluid drape, natural standing pose.

### `capi/gonna-lobbi-{profilo,fronte,spalle}`

Higgsfield · gpt_image_2 · 4K · 16:9

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. A three-view turnaround of ONE midi wrap skirt in oatmeal and brown herringbone wool, side brass buckle, worn with black low-heeled leather boots and a tucked cream knit worn by ONE woman framed from the waist down to the floor (no head, no face). The frame is split into three equal vertical thirds separated by thin seams, the same skirt shown three times: LEFT third = left side profile, CENTER third = front, RIGHT third = back view. Each view centered in its third, same scale, same camera height, same distance, 85mm lens, framed from the waist to the floor, generous space above and below. Identical lighting in all three: a large window to the left casting soft directional light plus a white bounce panel on the right, real soft contact shadows on a pale ivory plaster floor, plain warm ivory plaster wall. Herringbone running vertically, the wrap opening slightly, real wool texture.

### `capi/dolcevita-nebbia-{profilo,fronte,spalle}`

Higgsfield · gpt_image_2 · 4K · 16:9

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. A three-view turnaround of ONE fine pearl grey cashmere turtleneck sweater, slim fit, double rolled collar on ONE vintage women's tailor's dress form (headless linen torso with a narrow waist, on a turned dark wooden stand). The frame is split into three equal vertical thirds separated by thin seams, the same sweater shown three times: LEFT third = left side profile, CENTER third = front, RIGHT third = back view. Each view centered in its third, same scale, same camera height, same distance, 85mm lens, full garment from the collar to the hem with the wooden stand below, generous space above and below. Identical lighting in all three: a large window to the left casting soft directional light plus a white bounce panel on the right, real soft contact shadows on a pale ivory plaster floor, plain warm ivory plaster wall. Fine 12-gauge knit, soft natural creases at the elbows, cuffs slightly pushed up.

### `capi/maglia-pietra-{profilo,fronte,spalle}`

Higgsfield · gpt_image_2 · 4K · 16:9

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. A three-view turnaround of ONE chunky oatmeal cashmere crewneck sweater in English rib, dropped shoulders, long cuffs folded once on ONE vintage men's tailor's dress form (headless linen torso on a turned dark wooden stand). The frame is split into three equal vertical thirds separated by thin seams, the same sweater shown three times: LEFT third = left side profile, CENTER third = front, RIGHT third = back view. Each view centered in its third, same scale, same camera height, same distance, 85mm lens, full garment from the collar to the hem with the wooden stand below, generous space above and below. Identical lighting in all three: a large window to the left casting soft directional light plus a white bounce panel on the right, real soft contact shadows on a pale ivory plaster floor, plain warm ivory plaster wall. Deep rib texture, heavy soft drape, small natural irregularities in the knit.

### `capi/cardigan-fubine-{profilo,fronte,spalle}`

Higgsfield · gpt_image_2 · 4K · 16:9

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. A three-view turnaround of ONE long chocolate brown cashmere cardigan, mid-thigh length, seven dark horn buttons, two patch pockets, worn open over a cream knit on ONE vintage women's tailor's dress form (headless linen torso with a narrow waist, on a turned dark wooden stand). The frame is split into three equal vertical thirds separated by thin seams, the same cardigan shown three times: LEFT third = left side profile, CENTER third = front, RIGHT third = back view. Each view centered in its third, same scale, same camera height, same distance, 85mm lens, full garment from shoulders to hem visible with the wooden stand foot, generous space above and below. Identical lighting in all three: a large window to the left casting soft directional light plus a white bounce panel on the right, real soft contact shadows on a pale ivory plaster floor, plain warm ivory plaster wall. Soft 9-gauge knit, double rib edges, real slouch at the pockets.

### `capi/gilet-piovera-{profilo,fronte,spalle}`

Higgsfield · gpt_image_2 · 4K · 16:9

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. A three-view turnaround of ONE undyed ecru merino cable-knit sleeveless V-neck vest with three cables on the front, worn over a white cotton shirt on ONE vintage men's tailor's dress form (headless linen torso on a turned dark wooden stand). The frame is split into three equal vertical thirds separated by thin seams, the same vest shown three times: LEFT third = left side profile, CENTER third = front, RIGHT third = back view. Each view centered in its third, same scale, same camera height, same distance, 85mm lens, full garment from the collar to the hem with the wooden stand below, generous space above and below. Identical lighting in all three: a large window to the left casting soft directional light plus a white bounce panel on the right, real soft contact shadows on a pale ivory plaster floor, plain warm ivory plaster wall. Natural ecru wool, chunky cables, smooth back, shirt sleeves visible.

### `capi/camicia-orti-{profilo,fronte,spalle}`

Higgsfield · gpt_image_2 · 4K · 16:9

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. A three-view turnaround of ONE crisp white cotton poplin men's dress shirt with a soft spread collar, mother-of-pearl buttons, fully buttoned, sleeves hanging on ONE vintage men's tailor's dress form (headless linen torso on a turned dark wooden stand). The frame is split into three equal vertical thirds separated by thin seams, the same shirt shown three times: LEFT third = left side profile, CENTER third = front, RIGHT third = back view. Each view centered in its third, same scale, same camera height, same distance, 85mm lens, full garment from the collar to the shirt tails with the wooden stand below, generous space above and below. Identical lighting in all three: a large window to the left casting soft directional light plus a white bounce panel on the right, real soft contact shadows on a pale ivory plaster floor, plain warm ivory plaster wall. Fine poplin with real soft creases, slight sheen, two back darts visible from behind.

### `capi/camicia-rovereto-{profilo,fronte,spalle}`

Higgsfield · gpt_image_2 · 4K · 16:9

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. A three-view turnaround of ONE fluid cream silk crepe de chine women's blouse, dropped shoulders, long cuffs with three small buttons, relaxed fit on ONE vintage women's tailor's dress form (headless linen torso with a narrow waist, on a turned dark wooden stand). The frame is split into three equal vertical thirds separated by thin seams, the same blouse shown three times: LEFT third = left side profile, CENTER third = front, RIGHT third = back view. Each view centered in its third, same scale, same camera height, same distance, 85mm lens, full garment from the collar to the hem with the wooden stand below, generous space above and below. Identical lighting in all three: a large window to the left casting soft directional light plus a white bounce panel on the right, real soft contact shadows on a pale ivory plaster floor, plain warm ivory plaster wall. Matte silk with soft liquid folds and gentle light falloff.

### `capi/borsa-cittadella-{profilo,fronte,spalle}`

Higgsfield · gpt_image_2 · 4K · 16:9

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. A three-view turnaround of ONE structured tobacco brown box calf leather handbag with a single top handle and a turning brass clasp, 30 cm wide standing on ONE low pale travertine plinth. The frame is split into three equal vertical thirds separated by thin seams, the same bag shown three times: LEFT third = left side profile, CENTER third = front, RIGHT third = back view. Each view centered in its third, same scale, same camera height, same distance, 85mm lens, the whole bag and plinth visible, the bag small in the frame with lots of air around it, generous space above and below. Identical lighting in all three: a large window to the left casting soft directional light plus a white bounce panel on the right, real soft contact shadows on a pale ivory plaster floor, plain warm ivory plaster wall. Hand-stitched saddle-stitch edges, burnished painted edges, real leather grain and tiny scuffs.

### `capi/borsa-solero-{profilo,fronte,spalle}`

Higgsfield · gpt_image_2 · 4K · 16:9

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. A three-view turnaround of ONE soft black pebbled calf leather tote bag, unlined, two folded handles, 38 cm wide standing on ONE low pale travertine plinth. The frame is split into three equal vertical thirds separated by thin seams, the same bag shown three times: LEFT third = left side profile, CENTER third = front, RIGHT third = back view. Each view centered in its third, same scale, same camera height, same distance, 85mm lens, the whole bag and plinth visible, the bag small in the frame with lots of air around it, generous space above and below. Identical lighting in all three: a large window to the left casting soft directional light plus a white bounce panel on the right, real soft contact shadows on a pale ivory plaster floor, plain warm ivory plaster wall. Soft slouch, pebbled grain, two side seams in saddle stitch.

### `foto/campagna-1`

Higgsfield · gpt_image_2 · 4K · 3:2

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. Winter morning in the old centre of a small northern Italian city: a woman seen from behind walks away under long stone arcades (portici) with grey columns, wearing a long tobacco-brown cashmere wrap coat with the belt knotted, dark hair in a low bun. Thick morning fog at the end of the arcade, low cold sun grazing the columns, wet stone paving, no shop signs, no people around. Wide editorial composition, subject small in the right third, lots of negative space.

### `foto/campagna-2`

Higgsfield · gpt_image_2 · 4K · 2:3

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. A man seen from behind three-quarters, head turned away and cropped at the top of the frame, wearing a long camel double-breasted wool overcoat, standing in an empty cobbled piazza of a Piedmont town in dense winter fog, an arcade and a church facade dissolving in the fog behind, bare trees, low pale sunlight. Hands in the coat pockets. Quiet, cold, still.

### `foto/campagna-3`

Higgsfield · gpt_image_2 · 4K · 3:2

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. Inner courtyard of an old ochre palazzo in northern Italy in winter: a man sits on worn stone steps, framed from the chin down so his face is out of frame, wearing a grey-brown herringbone tweed jacket, pale blue shirt and mid-grey flannel trousers with turn-ups, brown leather shoes, forearms resting on his knees, real hands. Low winter sun from the left draws a long shadow of a balustrade, damp stone, a potted bay tree.

### `foto/campagna-4`

Higgsfield · gpt_image_2 · 4K · 2:3

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. Tight crop of a woman from the shoulders to the knees, face out of frame, wearing a short navy melton double-breasted peacoat with dark brass buttons, holding a structured tobacco-brown leather handbag with a top handle at her side, real relaxed hand. Background: a faded ochre plaster wall with a tall green wooden shutter, late afternoon winter light raking from the left.

### `foto/campagna-5`

Higgsfield · gpt_image_2 · 4K · 3:2

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. A woman seen from behind crossing a long avenue lined with bare plane trees in thick morning fog, wearing a pearl grey cashmere turtleneck and black wide-leg wool trousers that move with her step, a black leather tote on her shoulder. Gravel path, wet benches, the trees fading into white fog, a cold low sun disc. Wide composition, subject small and centered.

### `foto/campagna-6`

Higgsfield · gpt_image_2 · 4K · 2:3

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. Close crop on a man's chest and hands next to a tall window with half-closed wooden shutters: he buttons the cuff of a crisp white poplin shirt under the sleeve of a smoke grey flannel suit jacket, face out of frame above. Real hands with natural skin texture and short nails. A blade of morning light across the lapel, dim room behind.

### `foto/atelier-taglio`

Higgsfield · gpt_image_2 · 4K · 2:3

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. Tailoring workshop: on a long wooden cutting table, real hands mark a camel wool cloth with a flat piece of white tailor's chalk along a brown paper pattern, heavy black tailor's shears lying open nearby, chalk dust, a cloth tape measure. Seen from slightly above, only hands and forearms in shirt sleeves visible. Light from a tall window on the left.

### `foto/atelier-cucitura`

Higgsfield · gpt_image_2 · 4K · 2:3

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. Tailoring workshop: real hands guide a piece of grey-brown herringbone tweed under the foot of an old black cast-iron industrial sewing machine with no brand name visible, spools of thread, a small lamp lighting the needle, the rest of the room in soft shadow. Only hands and forearms visible.

### `foto/atelier-stiro`

Higgsfield · gpt_image_2 · 4K · 2:3

> Real editorial fashion photograph, medium format film, fine grain, natural motivated light, real fabric folds and small imperfections, no face, no text, no logo, natural desaturated colors, non-generated look. Tailoring workshop: a heavy old flat iron releasing a cloud of steam over the shoulder of an anthracite wool coat laid on a pressing buck, a real hand holding the iron handle, a damp cotton pressing cloth, backlit steam catching the window light, dark background.

### `foto/atelier-rotoli`

Higgsfield · gpt_image_2 · 4K · 2:3

> Real editorial photograph, medium format film, fine grain, natural motivated light, no people, no text, no logo, natural desaturated colors, non-generated look. Old wooden shelves in a tailoring workshop stacked with rolls and folded bolts of wool cloth: camel, charcoal, navy, tweed, herringbone, oatmeal; a few paper tags without writing, dust in a beam of window light, worn wooden floor.

### `foto/boutique-sera`

Higgsfield · gpt_image_2 · 4K · 2:3

> Real editorial interior photograph, medium format film, fine grain, natural motivated light, no people, no text, no logo, no signage, natural desaturated colors, non-generated look. A small luxury clothing boutique closed for the evening: ivory plaster walls, dark oak floor, a few coats in camel, charcoal and navy hanging spaced out on a slim blackened steel rail with wooden hangers, one low brass picture lamp and a floor lamp lit, warm pools of light, the large shop window behind shows deep blue dusk and a blurred arcade outside. Quiet and empty.

### `foto/boutique-poltrona`

Higgsfield · gpt_image_2 · 4K · 2:3

> Real editorial interior photograph, medium format film, fine grain, natural motivated light, no people, no text, no logo, natural desaturated colors, non-generated look. Inside a boutique fitting room in the evening: a low armchair in worn rust-brown velvet beside a heavy ivory linen curtain half drawn, a wooden hanger on a brass hook on the wall, a small side table with a glass of water, soft warm lamp light from the right, deep shadows.

### `foto/boutique-campioni`

Higgsfield · gpt_image_2 · 4K · 2:3

> Real editorial photograph, medium format film, fine grain, natural motivated light, no people, no text, no logo, natural desaturated colors, non-generated look. A dark oak table in a tailoring boutique seen from above at an angle: open swatch books of wool and cashmere fabrics with small cut samples in camel, grey, navy and herringbone, a yellowed cloth tape measure, a pair of small scissors, a pencil, evening lamp light pooling on the table, the edges falling into shadow.

### `foto/boutique-specchio`

Higgsfield · gpt_image_2 · 4K · 2:3

> Real editorial interior photograph, medium format film, fine grain, natural motivated light, no people, no text, no logo, natural desaturated colors, non-generated look. An empty dressing room with a tall three-panel folding mirror framed in thin dark burnished brass, the side panels angled inward, reflecting fragments of an ivory room, a linen curtain and a wooden hanger; old silvered glass with tiny spots; evening lamp light, quiet.

### `foto/vetrina-1987`

Higgsfield · gpt_image_2 · 4K · 2:3

> Real editorial photograph, medium format film, fine grain, natural motivated light, no people, no text, no logo, no signage, natural desaturated colors, non-generated look. Night, under the stone arcades of an old street in a small northern Italian city: a narrow shop window glowing warm, inside a single camel overcoat hanging on a wooden hanger against an ivory wall, nothing else; wet paving reflecting the light, fog in the street, slight film halation around the light.

### `foto/macro-cappotto-marengo`

Higgsfield · gpt_image_2 · 4K · 4:5

> Real macro photograph, 100mm macro lens, medium format film, fine grain, natural window light from the left, no text, no logo, natural desaturated colors, non-generated look. Extreme close-up of a camel wool-and-cashmere overcoat front: the dense felted surface with visible fibres, one polished dark horn button sewn on a thread shank, the edge of the lapel with fine hand pick-stitching. Shallow depth of field.

### `foto/macro-cappotto-scrivia`

Higgsfield · gpt_image_2 · 4K · 4:5

> Real macro photograph, 100mm macro lens, medium format film, fine grain, natural window light from the left, no text, no logo, natural desaturated colors, non-generated look. Extreme close-up of the edge of a tobacco-brown double-faced cashmere coat: the two layers of cloth gently separated and closed with tiny invisible hand stitches, soft brushed surface, a few loose fibres catching the light. Shallow depth of field.

### `foto/macro-giacca-tanaro`

Higgsfield · gpt_image_2 · 4K · 4:5

> Real macro photograph, 100mm macro lens, medium format film, fine grain, natural window light from the left, no text, no logo, natural desaturated colors, non-generated look. Extreme close-up of the cuff of a grey-brown herringbone tweed jacket with four kissing brown horn buttons and hand-sewn working buttonholes, the herringbone weave showing a thin rust-coloured thread. Shallow depth of field.

### `foto/macro-blazer-gagliaudo`

Higgsfield · gpt_image_2 · 4K · 4:5

> Real macro photograph, 100mm macro lens, medium format film, fine grain, natural window light from the left, no text, no logo, natural desaturated colors, non-generated look. Extreme close-up of a black-and-white Prince of Wales check wool blazer where a patch pocket meets the front: the check pattern perfectly matched across the seam, a faint teal thread in the check, a grey mother-of-pearl button. Shallow depth of field.

### `foto/macro-dolcevita-nebbia`

Higgsfield · gpt_image_2 · 4K · 4:5

> Real macro photograph, 100mm macro lens, medium format film, fine grain, natural window light from the left, no text, no logo, natural desaturated colors, non-generated look. Extreme close-up of a fine pearl grey cashmere knit: the rolled double turtleneck collar and the hand-linked shoulder seam, individual stitches and the soft halo of fibres visible. Shallow depth of field.

### `foto/macro-maglia-pietra`

Higgsfield · gpt_image_2 · 4K · 4:5

> Real macro photograph, 100mm macro lens, medium format film, fine grain, natural window light from the left, no text, no logo, natural desaturated colors, non-generated look. Extreme close-up of a chunky oatmeal cashmere English rib knit, deep ribs with light and shadow, a folded cuff, tiny natural irregularities in the yarn. Shallow depth of field.

### `foto/macro-camicia-orti`

Higgsfield · gpt_image_2 · 4K · 4:5

> Real macro photograph, 100mm macro lens, medium format film, fine grain, natural window light from the left, no text, no logo, natural desaturated colors, non-generated look. Extreme close-up of a white cotton poplin shirt placket: a thick iridescent mother-of-pearl button hand-sewn with a crow's-foot stitch, very fine single-needle stitching at twenty stitches per centimetre, soft natural creases in the cotton. Shallow depth of field.

### `foto/macro-borsa-cittadella`

Higgsfield · gpt_image_2 · 4K · 4:5

> Real macro photograph, 100mm macro lens, medium format film, fine grain, natural window light from the left, no text, no logo, natural desaturated colors, non-generated look. Extreme close-up of a tobacco-brown box calf leather handbag: slanted hand saddle-stitching in waxed linen thread along a burnished painted edge, part of a turning brushed brass clasp, real leather grain with a tiny scuff. Shallow depth of field.

### `ritagli/scatola-fondo`

Higgsfield · gpt_image_2 · 4K · 4:3

> Real product photograph shot straight from directly above (orthographic top-down view), medium format film, fine grain, soft window light from the left, no text, no logo, natural desaturated colors, non-generated look. An open empty rigid gift box, matte black outside, lined in ivory paper inside, rectangular 40 x 30 cm, perfectly centred and squared to the frame, the inside walls visible in slight perspective, sitting on a plain light grey seamless paper background with a soft real contact shadow. Nothing inside the box.

### `ritagli/scatola-coperchio`

Higgsfield · gpt_image_2 · 4K · 4:3

> Real product photograph shot straight from directly above (orthographic top-down view), medium format film, fine grain, soft window light from the left, no text, no logo, natural desaturated colors, non-generated look. The lid of a rigid gift box alone, matte black textured paper, rectangular 41 x 31 cm, perfectly centred and squared to the frame, no writing, no ribbon, on a plain light grey seamless paper background with a soft real contact shadow.

### `ritagli/velina`

Higgsfield · gpt_image_2 · 4K · 4:3

> Real product photograph shot straight from directly above (orthographic top-down view), medium format film, fine grain, soft window light from the left, no text, no logo, natural desaturated colors, non-generated look. A sheet of thin ivory tissue paper folded into a flat rectangle about 38 x 28 cm with two flaps closing in the middle and overlapping slightly, soft real creases and translucency, perfectly centred and squared to the frame, on a plain dark charcoal seamless paper background.

## Natale (17/12/2026)

Higgsfield `gpt_image_2`, 4K, qualità low. Lavorazione: `scripts/natale.py` (lato lungo 2400, nitidezza leggera, niente grana).

### `foto/natale-hero`

Formato 16:9. Prompt: Luxury fashion house Christmas campaign photograph, editorial, shot on medium format film. A tall elegant woman in a long tailored scarlet red double-faced cashmere coat walks toward camera under the stone arcades of an old northern Italian city at blue hour in December. Warm Christmas light garlands hang across the street, soft falling snow, wet cobblestones reflecting lights, shallow depth of field. Rich deep reds, warm golds, ivory. Composition leaves calm negative space in the upper center. No text, no logos, no brand marks, no visible labels.

### `foto/natale-hero-m`

Formato 9:16. Prompt: Luxury fashion house Christmas campaign photograph, vertical, editorial, medium format film look. An elegant woman in a long tailored scarlet red cashmere coat stands under the stone arcades of an old northern Italian city at blue hour in December, Christmas light garlands overhead, gentle falling snow, reflections on wet stone, full body, calm space at the top of the frame. Deep reds, warm gold light, ivory. No text, no logos, no brand marks.

### `foto/natale-regali`

Formato 3:4. Prompt: Luxury Christmas gift still life photograph: ivory gift boxes tied with wide deep red silk ribbons, a folded camel cashmere scarf, black leather gloves and a small structured burgundy calfskin handbag, fir branches and a few red berries, arranged on deep red velvet, warm soft side light, high-end fashion catalogue. No text, no logos, no brand marks, no hardware with letters.

### `foto/natale-uomo`

Formato 3:4. Prompt: Menswear luxury Christmas campaign photograph: a man in his thirties in a dark navy tailored wool overcoat over a charcoal suit and a deep red cashmere scarf, standing in a snowy old Italian piazza at night, a tall decorated Christmas tree with warm lights blurred behind him, editorial, medium format film look, rich reds and warm gold bokeh. No text, no logos, no brand marks.

### `foto/natale-donna`

Formato 3:4. Prompt: Womenswear luxury Christmas campaign photograph: a woman in an ivory cashmere turtleneck sweater and wide black wool trousers sits on a velvet armchair in an elegant old Italian apartment, a lit fireplace and a decorated Christmas tree with red ornaments in soft focus behind her, warm candlelight, editorial, medium format film look. No text, no logos, no brand marks.

### `foto/natale-vetrina`

Formato 16:9. Prompt: Elegant small luxury fashion boutique storefront on an old northern Italian street at night in December, large arched shop window dressed for Christmas with red velvet drapes, a mannequin in a red coat, ivory gift boxes and fir garlands, warm light spilling on light snow on the pavement, stone facade with pine garland and small warm lights. Photographic, cinematic. No text, no signs with letters, no logos.

### `foto/natale-salotto`

Formato 16:9. Prompt: Interior of a refined luxury fashion boutique decorated for Christmas: a private fitting salon with a deep red velvet curtain, a tall fir tree with ivory and red ornaments, an antique gilded mirror, a rail with a few coats in camel, red and black, gift boxes on a marble table, warm evening light, herringbone wooden floor. Photographic, editorial interior. No people, no text, no logos.

### `foto/natale-borsa`

Formato 3:4. Prompt: Luxury leather goods Christmas photograph: a structured deep red calfskin top-handle handbag with plain gold-tone hardware resting on fresh snow next to fir branches and a lit candle lantern, soft warm light, shallow depth of field, high-end fashion catalogue. No text, no logos, no monograms, no engraved letters.

### `foto/natale-fiocco`

Formato 16:9. Prompt: Close-up of elegant hands tying a wide deep red silk ribbon around an ivory luxury gift box on a dark walnut boutique counter, tissue paper, a sprig of fir, warm Christmas lights bokeh behind, editorial photograph, rich reds and gold. No text, no logos, no cards with writing.

### `foto/natale-uscita`

Formato 3:4. Prompt: Luxury Christmas fashion campaign photograph: a woman in a black tailored wool coat with a red cashmere stole wrapped around her shoulders, holding several ivory gift boxes with red ribbons, walking out of a lit boutique door into a snowy old Italian street at evening, warm light, joyful elegant mood, medium format film look. No text, no logos, no brand marks.

### `foto/natale-trio`

Formato 21:9. Prompt: Ultra-wide cinematic luxury fashion campaign photograph: three elegant models standing apart in a snowy old northern Italian piazza at night in December, one in a long camel double-breasted cashmere overcoat, one in a belted tobacco brown wrap coat, one in a deep scarlet red coat, warm Christmas light garlands strung between stone arcades, soft falling snow, wet stone reflections, medium format film look, rich reds and warm golds, calm empty space in the center for a title. No text, no logos, no brand marks.

### `foto/natale-bormida`

Formato 3:4. Prompt: Luxury menswear campaign portrait: a man in a long dark charcoal anthracite wool overcoat with the collar turned up, black leather gloves, standing under a stone arcade at night while snow falls, a single warm street lamp lighting his profile, shallow depth of field, medium format film look, deep shadows, warm gold highlights. No text, no logos, no brand marks.
