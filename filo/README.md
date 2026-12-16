# Filo · sartoria su misura · demo Apex Media

Sartoria inventata in Via Trotti 27 ad Alessandria (Elena e Tommaso) che fa camicie e giacche su misura; la
camicia si ordina online. Demo realizzata da Apex Media, **attività non reale**, `noindex`.

## Concetto: il metro da sarta
La navigazione è un metro da sarta che attraversa lo schermo in orizzontale. Lo scroll (rotellina, trackpad,
swipe, frecce ←/→, trascinamento del nastro col mouse) fa scorrere il tavolo e il metro con inerzia (Lenis);
uno spillo segna dove sei e dà un colpetto a ogni centimetro. I centimetri sono le sezioni:

| cm | tappa | id |
|---|---|---|
| 0 | La sartoria | `#sartoria` |
| 40 | I tessuti (12 campioni, lente sulla trama) | `#tessuti` |
| 80 | Come lavoriamo (cartamodelli collegati da cuciture) | `#metodo` |
| 120 | Crea la tua camicia (anteprima dal vivo) | `#crea` |
| 150 | Appuntamento, orari, domande, CTA finale | `#appuntamento` |

Il nastro arriva a 190 cm (`FINE_METRO`). I contenuti sono cartamodelli sopra e sotto il metro (`.su` / `.giu`);
le foto `.attraverso` passano sotto il nastro. Il cursore (solo `pointer: fine`) è un ago che lascia una breve
cucitura tratteggiata rossa (canvas).

## File
- `src/data.js`: TUTTI i contenuti (bottega, tappe, tessuti, colli, polsi, prezzi, misure, servizi, domande).
- `src/main.js`: motore del metro (misure `--u` = px per cm, Lenis, spillo, linguette, hash, trascinamento,
  fuoco da tastiera), entrate dei fogli, lente sui campioni, clic.
- `src/stazioni.js`: l'HTML delle tappe. `src/cuciture.js`: cuciture SVG calcolate tra i fogli e disegnate.
- `src/camicia.js`: anteprima a livelli (base + collo + taschino + polsi), tessuto come texture (maschera = il
  livello, pieghe = la foto in `multiply`), tessuto nuovo che si stende dall'alto, iniziali ricamate punto per
  punto con lente sul ricamo.
- `src/lab.js`: "Il tavolo da taglio", configuratore in 5 passi (tessuto con pezza che si srotola, collo e
  polsi, taschino e iniziali, misure, riepilogo).
- `src/misure.js`: guida alle 6 misure con disegno animato, controllo dei valori, vestibilità.
- `src/carrello.js`: carrello e cassa finta in 3 passi (`localStorage filo:carrello`, `filo:ordini`). Nessun
  campo carta: si paga "alla consegna" o "bonifico", niente viene inviato.
- `src/prenota.js`: prenotazione in sartoria con file .ics vero (`filo:appuntamenti`).
- `src/stato.js`: la camicia in lavorazione (`filo:camicia`) e il prezzo.

## Regole
- Font SOLO Castoro (titoli e testi, anche corsivo) e DM Mono (misure, prezzi, etichette), in `public/assets/fonts/`.
- Palette: gesso #EDE8DE, blu notte #1B2433, grigio fumo #8E8A82, un solo filo rosso #B3261E per cuciture e
  selezioni (mai per altro). La carta dei fogli è #F6F2EA.
- Prezzi in centesimi, finali IVA inclusa: base 120 €, popeline +10, flanella +15, lino +20, polsi per gemelli
  +10, iniziali +8, spedizione 8 €. Consegna: oggi + 3 settimane (primo giorno di apertura).
- Niente recensioni, numeri di clienti o scarsità inventati. Disclaimer "attività non reale" sempre visibile.

## Comandi
`npm run dev`, `npm run build` (Vite, uscita in `dist/`), `npx vite preview`, `npm run img` (serve `raw/`).

## Vercel
Progetto previsto `filo-sartoria`, root directory `filo`, framework Vite. Deploy automatici spenti
(`vercel.json`): si pubblica con `create_deployment`.
