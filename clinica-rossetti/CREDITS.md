# Crediti

## Fatto nel codice (nessuna fonte esterna)

- **Medaglietta 3D** e sue 24 riprese statiche (`public/medaglietta/`): modello, materiali e texture generati
  nel codice (`src/components/medaglietta/`). Le riprese sono schermate della stessa scena.
- **Immagine Open Graph** (`public/og.jpg`): composizione della ripresa del retro con il nome della clinica.
- **Suoni**: sintesi Web Audio in `src/lib/audio.ts`. Nessun campione audio.
- **Icona** (`src/app/icon.svg`) e badge Apex Media: disegnati in SVG.

## Caratteri

- Rubik, Lexend, Kalam: Google Fonts, licenza SIL Open Font License 1.1, serviti da `next/font`.

## Fotografie

Fonti ammesse: Higgsfield (`generate_image`, modello `nano_banana_2`), Unsplash e Pexels. Nessuna immagine da
Google Immagini, Pinterest, Instagram o siti di altre attività.

**Stato al 17 dicembre 2026: le fotografie non sono ancora state generate** (crediti Higgsfield esauriti).
Il sito mostra riquadri neutri al loro posto. Qui sotto i prompt già pronti. A ogni prompt si aggiunge la
coda comune.

Coda comune:

> fotografia editoriale reale, scattata con fotocamera vera, luce naturale motivata, grana fine di pellicola,
> piccole imperfezioni, profondità di campo reale, colori naturali e leggermente desaturati, nessuna scritta,
> nessun logo, nessuna persona che guarda in camera

Animali (da scontornare; stesso animale, stessa luce di finestra da sinistra, fondale di carta grigio caldo,
figura intera di tre quarti, in piedi, zampe tutte visibili):

| File | Prompt |
| --- | --- |
| `cane-1` | Cucciolo di Labrador retriever nero di 10 settimane, in piedi, corpo intero di tre quarti, sguardo fuori campo |
| `cane-2` | Lo stesso Labrador nero a 9 mesi, snello, zampe lunghe, in piedi di tre quarti |
| `cane-3` | Lo stesso Labrador nero a 4 anni, adulto, muscoloso, pelo lucido, in piedi di tre quarti |
| `cane-4` | Lo stesso Labrador nero a 8 anni, primi peli grigi sul muso, in piedi di tre quarti |
| `cane-5` | Lo stesso Labrador nero a 13 anni, muso grigio, postura più bassa, in piedi di tre quarti |
| `gatto-1` | Gattino europeo tigrato grigio di 10 settimane, in piedi, corpo intero di tre quarti |
| `gatto-2` | Lo stesso gatto europeo tigrato a 9 mesi, snello, in piedi di tre quarti |
| `gatto-3` | Lo stesso gatto europeo tigrato a 4 anni, adulto, in piedi di tre quarti |
| `gatto-4` | Lo stesso gatto europeo tigrato a 9 anni, corpo più pesante, in piedi di tre quarti |
| `gatto-5` | Lo stesso gatto europeo tigrato a 15 anni, magro, pelo meno compatto, in piedi di tre quarti |

Clinica (interni vuoti o con persone di spalle, luce del giorno, pavimento in resina chiara, pareti crema,
dettagli verde salvia):

| File | Prompt |
| --- | --- |
| `clinica-attesa` | Sala d'attesa di una clinica veterinaria italiana, due zone separate da una parete bassa, panche in legno, bilancia a pavimento |
| `clinica-ambulatorio` | Ambulatorio veterinario, tavolo da visita in acciaio regolabile, lavabo, finestra con tenda chiara |
| `clinica-chirurgia` | Sala chirurgica veterinaria, tavolo operatorio, lampada scialitica spenta, monitor anestesia, carrello in acciaio |
| `clinica-ecografo` | Stanza della diagnostica per immagini, ecografo su carrello accanto a un tavolo imbottito, luce bassa |
| `clinica-laboratorio` | Piccolo laboratorio analisi veterinario, analizzatore da banco, provette in un portaprovette, microscopio |
| `clinica-degenza` | Degenza veterinaria, box in acciaio su due file con coperte, flebo appesa, zona gatti separata |

Veterinari (al lavoro, mai in posa, sguardo sull'animale):

| File | Prompt |
| --- | --- |
| `vet-rossetti` | Veterinario italiano di circa 62 anni, capelli grigi, camice verde salvia, osserva una radiografia su un visore, profilo |
| `vet-vinci` | Veterinaria italiana di circa 43 anni, capelli scuri raccolti, esegue un'ecografia a un gatto, sguardo sul monitor |
| `vet-gallo` | Veterinario italiano di circa 36 anni, barba corta, ausculta un coniglio con lo stetoscopio, sguardo sull'animale |
