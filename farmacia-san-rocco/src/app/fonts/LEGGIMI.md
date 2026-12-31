# Font del sito

- `gabarito.woff2`: Gabarito variabile (pesi 400-900), titoli. Da `@fontsource-variable/gabarito` 6.0.0, file `gabarito-latin-wght-normal.woff2`.
- `albert-sans.woff2` e `albert-sans-corsivo.woff2`: Albert Sans variabile (pesi 100-900), testi. Da `@fontsource-variable/albert-sans` 6.0.0, file `albert-sans-latin-wght-normal.woff2` e `-italic`.

Licenza SIL Open Font License 1.1 per entrambi. Solo caratteri latini: niente frecce o simboli, che nel sito sono SVG.
I file stanno qui e si caricano con `next/font/local` in `layout.tsx`: nessuna chiamata a Google Fonts.
