# Crediti immagini · Tempo Perso (demo Apex Media)

Tutte le 24 immagini sono state **generate con Higgsfield** (modello `gpt_image_2_6`, dicembre 2026) per questo
progetto: nessuna foto presa da siti di terzi. Niente marchi reali, quadranti senza scritte (il nome "Tempo Perso"
non è mai stampato sulle foto). Non sono state usate foto Unsplash/Pexels: non c'erano macro di movimenti senza marchi
con la stessa luce, e mescolarle avrebbe rotto la coerenza del servizio.

## Lavorazione
- Ritagli: `rembg` (modello `isnet-general-use`) per orologi e cinturini; i quadranti sono stati resi pieni con una
  maschera circolare. Ingranaggi su fondo nero: maschera per luminanza (fori delle ruote compresi).
- Preset unico per tutte: nero leggermente sollevato, curva a S morbida, −10% saturazione, mezzi toni caldi
  (R ×1,02, B ×0,965), grana monocromatica σ 1,6% più forte nelle ombre. Script: `grade.py` (nello scratch di lavoro).
- Cinturini in pelle e camoscio portati in scala di grigi: il colore si applica dal vivo nel sito (multiply + maschera).
- Uscita WebP; versioni sfocate a bassa risoluzione per la profondità di campo della home; texture dei quadranti per
  il modello three.js in `public/img/orologi/*-quadrante.jpg`.

## Prompt (base comune a tutti)
"Real editorial … photograph, soft motivated window light from upper left, real contact shadow, real depth of field,
light film grain, tiny dust and micro-imperfections, muted palette of brushed brass, steel grey, near-black and ivory.
ABSOLUTELY NO text, numbers, logo or writing."

| File | Soggetto (prompt sintetico) |
|---|---|
| orologi/nebbia-fronte | testa 36 mm acciaio, quadrante avorio smaltato, lancette azzurrate, piccoli secondi, senza cinturino, dall'alto |
| orologi/tanaro-fronte | testa 38 mm satinata, quadrante nero soleil, indici e dauphine in ottone |
| orologi/bormida-fronte | testa 40 mm sabbiata, quadrante grigio granulato, spade con luminescente crema, corona a cipolla |
| orologi/cittadella-fronte | testa 39 mm lucida, quadrante ottone champagne guilloché, piccoli secondi a cerchi |
| orologi/marengo-fronte | cronografo 41 mm, quadrante avorio panda con contatori neri, due pulsanti |
| orologi/*-34 | stessi orologi a 3/4 (35°) su carta grigio caldo, con cinturino o bracciale |
| parti/ruota-centro | ruota dorata a 4 razze con pignone, su nero, dall'alto |
| parti/ruota-scappamento | ruota di scappamento in acciaio, 15 denti a uncino |
| parti/bariletto | bariletto in ottone dentato con coperchio a raggiera |
| parti/bilanciere | bilanciere dorato con spirale azzurrata e rubino |
| foto/movimento | movimento a carica manuale aperto, côtes de Genève, rubini, viti azzurrate (macro 100 mm) |
| foto/bilanciere-macro | macro del bilanciere sotto il ponte |
| foto/rubini | viti azzurrate e rubini in castoni su ponte a righe |
| foto/banco | banco dell'orologiaio: lente, pinzette, cacciaviti, lampada in ottone |
| foto/mani | mani con guanti di cotone che aprono una cassa, volto fuori campo |
| foto/vetrina | vetrina di bottega sotto i portici al tramonto, senza insegne |
| foto/kit | kit di spedizione: scatola rigida, sacchetto in cotone, nastro, biglietto bianco |
| cinturini/pelle, camoscio, acciaio | cinturini staccati, dritti, dall'alto, su bianco |

Font: Gilda Display e Sometype Mono (Google Fonts, SIL Open Font License).
