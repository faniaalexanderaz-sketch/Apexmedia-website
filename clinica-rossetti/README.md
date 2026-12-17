# Clinica Veterinaria Rossetti

Sito dimostrativo per il portfolio Apex Media: clinica veterinaria inventata ad Alessandria (Corso Acqui 118,
aperta nel 1994, 3 veterinari e 2 assistenti). **Attività, persone e numeri di telefono non sono reali.**
Il sito fa due cose: far prenotare una visita e tenere la scheda dell'animale.

- Progetto Vercel: `apex-demo-clinica-rossetti` (root directory `clinica-rossetti`)
- Deploy: solo a mano con `create_deployment` (i deploy automatici sono spenti in `vercel.json`)
- `noindex`, salvo `NEXT_PUBLIC_INDICIZZA=1`

## Idea

**Le età della vita.** Una linea del tempo orizzontale percorsa con lo scroll verticale: Primi mesi, Primo anno,
Età adulta, Età matura, Età anziana e, in fondo, Pronto soccorso (l'unica tappa rossa). Ogni tappa è a tutto
schermo: a sinistra lo stesso animale che cresce, misurato su una scala in centimetri; a destra visite, vaccini
ed esami con tempi e prezzi. Sopra scorre un righello d'acciaio con gli anni. L'interruttore Cane / Gatto
nell'header cambia tutto il contenuto con una tendina verticale.

**La medaglietta.** L'unico oggetto 3D (e l'unico con l'ombra) è la medaglietta in acciaio satinato:
rettangolare per il cane, tonda per il gatto. È la scheda dell'animale: nome, specie, data di nascita, peso e
microchip si incidono carattere per carattere mentre si scrive. Resta salvata nel browser, precompila la
prenotazione, riappare nella conferma e segna sul righello l'età attuale dell'animale.

## Struttura

| Vista | File | Cosa fa |
| --- | --- | --- |
| Ingresso | `src/components/Ingresso.tsx` | Solo alla prima visita: nome della clinica e scelta "Con audio" / "Senza audio" |
| Scheda | `VistaScheda.tsx`, `Medaglietta.tsx`, `medaglietta/` | Orari, medaglietta 3D, modulo della scheda |
| Età della vita | `LineaDelTempo.tsx` | Sezione pinnata, righello, tappe, pronto soccorso |
| La clinica | `VistaClinica.tsx` | Sei ambienti, orari, indirizzo |
| I veterinari | `VistaVeterinari.tsx` | Tre veterinari, ambiti, giorni di ambulatorio |
| Prenota | `prenota/Prenota.tsx` | Sei passi fino alla conferma con codice e file .ics |
| Calendario vaccinale | `Calendario.tsx` | Scadenze calcolate dalla data di nascita |

`Guscio.tsx` tiene header, fascia bassa (badge Apex, indice delle viste, audio), Lenis e la navigazione.
`Cursore.tsx`: cursore discreto solo con mouse (punto che diventa anello sui cliccabili, prende il colore del
testo; nei campi e nel calendario resta quello di sistema).

Prestazioni (Lighthouse mobile ≥ 90): il pin della linea del tempo e le entrate delle viste si costruiscono al
primo gesto (`alPrimoGesto` in `src/lib/moto.ts`) o subito quando si salta a una vista (`preparaTutto`);
Draggable e Inertia si caricano solo per la medaglietta statica; sotto la scelta dell'audio la pagina non si
disegna. Niente `Suspense` attorno alle viste: con una scheda salvata davano un errore di idratazione.
`Stato.tsx` è lo stato condiviso, salvato in `localStorage` (chiave `clinica-rossetti-demo`). Nessun database,
nessuna chiamata di rete: **nessun dato viene inviato, nessun pagamento**.

## Dove si cambiano i contenuti

Solo in `data/`:

- `clinica.ts`: indirizzo, telefoni dimostrativi, orari, reperibilità, ambienti, le cinque urgenze
- `tappe.ts`: le cinque tappe per cane e gatto (visite, vaccini, esami, prezzi, nota del veterinario)
- `prestazioni.ts`: motivi prenotabili con prezzi e durata, cosa portare
- `veterinari.ts`: veterinari, agende (mattino/pomeriggio per giorno), assistenti
- `immagini.json`: manifest delle fotografie, scritto da `scripts/immagini.mjs` (non a mano)

La logica è in `src/lib/` con test (`npm test`): `eta.ts` (età, tappa, posizione sul righello), `vaccini.ts`
(calendario indicativo), `agenda.ts` (giorni prenotabili, festivi, slot occupati stabili, sabato solo mattina,
codice `ROS-XXXXXX`), `ics.ts`.

## Regole di stile

- Colori: crema `#F3EEE4`, salvia `#4F6B57`, grafite `#2B2A27`, acciaio `#9AA0A3`, rosso scuro `#8E2F24`
  **solo** per il pronto soccorso.
- Caratteri: Rubik (titoli, 600–800), Lexend (testi, prezzi, interfaccia), Kalam **solo** per l'annotazione del
  veterinario, una per tappa.
- Bottoni a pillola: principale salvia con testo bianco, secondario con bordo sottile.
- Nessuna ombra tranne la medaglietta. Niente gradienti (l'unico è la striscia del marchio Apex nel badge),
  niente vetro, niente emoji, niente stelline, niente recensioni.
- Testi: frasi brevi e dichiarative, ogni frase contiene un fatto. Niente punti esclamativi, niente slogan.
- Movimento: due sole curve (`tenda` per le maschere, `posa` per gli arrivi), durate 0,4–0,9 s, solo
  `transform`, `opacity` e `clip-path`.

## Medaglietta 3D

`src/components/medaglietta/Scena.tsx` (React Three Fiber, caricata in lazy): piastrina estrusa con smusso,
anello a D appeso a un chiodo d'acciaio nella parete (l'ombra cade sulla parete). Materiale PBR con texture disegnate su canvas (`incisione.ts`): satinatura, micrograffi e
incisione del testo come colore + ruvidità + normal map, ricalcolate solo nella fascia di righe che cambia.
Ambiente fatto di pannelli luminosi, senza file HDR. `frameloop="demand"`: si ridisegna solo quando si muove.
Trascinando gira attorno all'anello con inerzia e oscilla; quando si ferma suona il tintinnio.

Il 3D parte al primo gesto (prima visita) o quando la medaglietta entra nello schermo; fuori schermo la scena si
smonta e al rientro la ripresa statica copre il riquadro finché il 3D non ha ridisegnato.

Senza WebGL, con poca memoria o con "riduci movimento" si vedono le riprese statiche
(`public/medaglietta/{cane,gatto}-00…11.webp`) con il testo in SVG sopra. Per rifarle: `scripts/riprese/`.

## Suoni

Quattro suoni sintetizzati con Web Audio (`src/lib/audio.ts`), nessun file: tintinnio della medaglietta, clic
del laser a ogni carattere, fruscio tra le tappe, due toni alla conferma. Durano meno di 300 ms, a volume basso,
con una piccola variazione casuale. Nessun suono prima della scelta all'ingresso; l'interruttore è sempre
nella fascia bassa (in alto sul telefono).

## Fotografie

Gli originali vanno in `originali/<nome>.png|jpg` e si preparano con `node scripts/immagini.mjs`: preset unico
di sviluppo, AVIF + WebP a 640/1280/2400 px, segnaposto sfocato, ombra di contatto per gli animali scontornati.
Nomi attesi: `cane-1…5`, `gatto-1…5`, `clinica-attesa|ambulatorio|chirurgia|ecografo|laboratorio|degenza`,
`vet-rossetti|vinci|gallo`. Fonti ammesse e prompt in `CREDITS.md`. Finché una foto manca, il sito mostra un
riquadro neutro.

## Comandi

```bash
npm install
npm run dev      # sviluppo
npm test         # 14 test sulla logica
npm run lint
npm run build
```
