# Crediti immagini — Cinema Moderno

Le foto sono **generate con Higgsfield**: quelle della sala e dei film il 16 dicembre 2026 (`nano_banana_2`),
gli oggetti ritagliati il 31 dicembre 2026 (`nano_banana_3`).
Nessuna foto presa da Google Immagini, Pinterest, Instagram o siti di altri brand.

Perché niente Unsplash/Pexels: durante il lavoro l'accesso automatico all'API di Unsplash è stato
bloccato dai permessi della sessione e Pexels ha risposto 401/403. Le immagini sono quindi tutte
generate, senza persone riconoscibili (solo nuche, profili in ombra, mani).

Lavorazione comune (`scripts/grade.py`): toni caldi, saturazione 0,86, curva a S morbida, neri
sollevati, grana leggera. Esportazione in AVIF + WebP a 640 / 1280 / 2400 px con segnaposto sfocato
(`scripts/immagini.mjs`, manifest in `src/lib/immagini.json`).

## Prompt

Ogni prompt finiva con: *"Subtle 35mm film grain, small imperfections, real depth of field, palette
of near-black, deep bordeaux and warm off-white, no text, no logos."*

| File | Formato | Prompt (sintesi fedele) |
|---|---|---|
| `sala-accesa` | 16:9, 2k | Interior of a small historic Italian art-house cinema built in the 1930s, seen from the very last row at seated eye height, 28mm lens, central aisle slightly off-center. About twelve rows of worn deep bordeaux velvet seats with dark wooden armrests; on the far wall a large plain projection screen, completely blank, framed by dark bordeaux curtains and a simple proscenium. House lights ON: warm brass wall sconces, dark wood paneled walls, empty auditorium. No signage, no exit signs, not perfectly symmetrical. |
| `cabina` | 16:9 | Small projection booth of an old Italian cinema at night; projectionist seen strictly from behind, grey wool cardigan, beside a large 35mm projector with two reels; beam through a small port window, dust in the beam, film cans, a warm desk lamp. No brand names on the projector. |
| `foyer` | 16:9 | Foyer of a 1930s Italian provincial cinema in the evening: terrazzo floor, dark wood ticket booth with brass grille, framed posters blurred and unreadable, warm globe lamps, bentwood coat stand, rain-wet glass doors. Nobody in frame. |
| `pubblico` | 16:9 | Audience seen from behind during a screening, heads and shoulders in silhouette against the glowing out-of-focus screen, two people leaning their heads together, a wool scarf. No faces visible. |
| `p-tram` | 2:3 | A lone tram stop by the sea at night in a small northern European coastal town, wet asphalt, sodium streetlights, empty tracks curving away, light sea fog, one lit shelter. |
| `p-profilo` | 2:3 | A woman in her forties in strict profile in half-shadow at night, face lit by passing headlights, dark wool coat collar up, city lights out of focus, not looking at the camera. |
| `p-palazzo` | 2:3 | A large concrete apartment block at night seen from below, a handful of warm lit windows, one small figure on a balcony far away, cold blue-black sky. |
| `p-mare` | 2:3 | Winter storm, heavy waves on a concrete pier of a small Italian coastal town, grey low sky, spray, one tiny figure at the end of the pier. |
| `p-faro` | 2:3 | An old stone lighthouse on a rocky Ligurian coast at dusk, lamp just switched on, rough sea, a small keeper's house. |

## Oggetti ritagliati (31 dicembre 2026, cinque generazioni)

Generati su fondo bianco, senza scritte né marchi, poi ritagliati con
`.claude/skills/portfolio-persona/scripts/ritaglia.py` e controllati ingranditi.

| File | Soggetto |
|---|---|
| `poltrone-fila` | Fila di poltrone di velluto rosso viste da dietro, legno e targhette d'ottone con i numeri 7, 8, 9 |
| `pellicola-striscia` | Striscia di pellicola 35 mm ondulata; perforazioni rese trasparenti a mano |
| `bobina-ritaglio` | Bobina di metallo vista di fronte |
| `rotolo` | Rotolo di biglietti rossi senza scritte |
| `loc-*`, `carta-ombra` | Foglio di carta piegato, base di tutte le locandine |

## Locandine

Le undici locandine sono disegnate da noi in HTML e SVG (titoli, segni, impaginazione), alcune con le foto dei
film qui sopra, e stampate sul foglio di carta piegato. Film, registi e titoli sono inventati.
