# Loghi dei clienti a un colore solo

Usati nella fascia "Attività che seguiamo" della home (`src/components/sections/LoghiClienti.tsx`).
Sono i loghi veri dei clienti, portati a un solo colore (`#0b0d14`); il grigio lo dà il CSS con l'opacità.
Non ridisegnarli a mano: se un logo cambia, si riparte dal file del cliente.

| File | Da dove viene |
| --- | --- |
| `bagnarino.svg` | `bagnarino-coworking/img/logo.svg` (vettoriale del cliente), i due colori uniti in uno |
| `ybd.svg` | lettere e scia di `ybd-studio/src/components/Logo.tsx`, "Studio" in Bricolage Grotesque 600 convertito in tracciati |
| `aurum.svg` | monogramma di `aurum-noir/src/components/brand/Logo.tsx`, "AURUM NOIR" in Bodoni Moda convertito in tracciati |
| `starclean.svg` | simbolo ricalcato da `star-clean/public/logo/mark.png`, nome in Bricolage Grotesque come sul sito |
| `attounico.svg` | ricalcato da `public/clients/attounico-logo.webp` (solo le lettere, le lampadine restano vuote) |
| `essenza.svg` | ricalcato da `public/clients/essenza-logo.webp`: loto e nome (le righe piccole sotto non si leggevano) |
| `fioreria.svg` | ricalcato da `fioreria/foto-originali/logo-orizzontale-originale.png`: solo la scritta, senza i fiori ad acquerello |

IQOS non ha un file: è un marchio di terzi e resta una scritta finché non arriva il file ufficiale.
