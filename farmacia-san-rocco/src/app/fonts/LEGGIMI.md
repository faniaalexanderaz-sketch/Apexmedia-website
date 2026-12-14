# Font

- `fraunces.woff2` / `fraunces-corsivo.woff2`: Fraunces (OFL) da `@fontsource-variable/fraunces`, file
  "latin-full". Fissati con fontTools a wght 400, WONK 0, SOFT 50 (tondo) e SOFT 100 (corsivo); resta
  variabile solo l'asse `opsz` (ottica), così i titoli grandi hanno il disegno da display.
- `instrument-sans.woff2`: Instrument Sans (OFL), assi `wdth` e `wght` interi.
- Tutti ridotti a: latino base, Latin-1 (accenti italiani), ’ “ ” – — … € · → ↓.

Per rifarli: `pip install fonttools brotli`, poi `fontTools.varLib.instancer` e `fontTools.subset`
con `--flavor=woff2`.
