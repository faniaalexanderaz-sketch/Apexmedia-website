import Image from "next/image";
import { LOCALE, ORARI_TABELLA } from "@/lib/dati";
import { ApriBanco } from "./Bottoni";
import { Basilico, Fiamma, Pomodoro } from "./Disegni";
import { Timbro } from "./Timbro";
import { Titolo } from "./Titolo";

export function Pizzaiolo() {
  return (
    <section className="pizzaiolo" aria-labelledby="titolo-pizzaiolo">
      <figure className="pizzaiolo-foto">
        <Image
          src="/img/pizzaiolo.webp"
          alt="Le mani di Totò, sporche di farina, che chiudono un panetto davanti alla giacca bianca"
          width={1000}
          height={974}
          sizes="(max-width: 760px) 86vw, 40vw"
        />
        <figcaption>Totò, un martedì qualunque, ore 18:40.</figcaption>
      </figure>

      <div className="pizzaiolo-testo">
        <p className="occhiello">Il pizzaiolo</p>
        <Titolo id="titolo-pizzaiolo" righe={["Totò"]} className="pizzaiolo-nome" />
        <p className="pizzaiolo-chi">{LOCALE.pizzaiolo}, classe 1962, Rione Sanità.</p>
        <p className="pizzaiolo-righe">
          Ha imparato a 14 anni nel forno dello zio, a Napoli. Nel 1987 ha caricato tre sacchi di farina in macchina
          ed è salito ad Alessandria: il forno l&apos;ha murato lui, mattone per mattone.
        </p>
        <p className="pizzaiolo-righe">
          Oggi al banco c&apos;è anche sua figlia Carmela. Lui stende, lei inforna, e su chi faccia la margherita
          migliore non si sono ancora messi d&apos;accordo.
        </p>
      </div>
      <Pomodoro className="deco pizzaiolo-pomodoro" />
      <span data-cade="0" className="deco-cade pizzaiolo-cade-1">
        <Basilico className="deco-pieno" />
      </span>
    </section>
  );
}

export function Info() {
  return (
    <section id="dove" className="info" aria-labelledby="titolo-info">
      <Titolo id="titolo-info" righe={["Dove e quando"]} className="info-titolo" />

      <div className="info-orari">
        <h3 className="info-etichetta">Orari</h3>
        <dl>
          {ORARI_TABELLA.map((r) => (
            <div key={r.giorni} className="orario">
              <dt>{r.giorni}</dt>
              <dd>
                <span className="orario-ore">{r.ore}</span>
                {r.nota && <span className="orario-nota">{r.nota}</span>}
              </dd>
            </div>
          ))}
        </dl>
        <p className="info-piccolo">Cucina aperta fino a mezz&apos;ora prima della chiusura. Chiusi anche a Natale e a Capodanno.</p>
      </div>

      <div className="info-dove">
        <h3 className="info-etichetta">Indirizzo</h3>
        <p className="info-indirizzo">
          {LOCALE.via}
          <br />
          {LOCALE.citta}
        </p>
        <p>Cinque minuti a piedi dalla stazione, dieci da piazza della Libertà. Strisce blu gratis dopo le 19:30.</p>
        <p>
          <a className="link-forte" href={LOCALE.telefonoHref}>
            Chiama il {LOCALE.telefono}
          </a>
        </p>
      </div>

      <figure className="info-mappa">
        <Mappa />
        <figcaption>Mappa disegnata, non in scala. Come le indicazioni di Totò.</figcaption>
      </figure>

      <div className="info-asporto">
        <h3 className="info-etichetta">Asporto e consegna</h3>
        <p>
          <strong>Asporto:</strong> ordini qui sul sito o al telefono, ritiri al banco all&apos;orario che scegli.
          Cartoni compostabili, paghi al ritiro anche con carta.
        </p>
        <p>
          <strong>Consegna:</strong> entro 3 km dal forno, con Mario in bici elettrica, dalle 19:30 alle 22:45. Costa
          2,50 €, gratis sopra i 30 €. Oltre i 3 km la pizza arriva fredda e non ce la sentiamo.
        </p>
        <ApriBanco scheda="asporto" className="btn btn-arancio">
          Ordina da asporto
        </ApriBanco>
      </div>
    </section>
  );
}

function Mappa() {
  return (
    <svg viewBox="0 0 420 320" role="img" aria-label="Mappa disegnata: il forno è in via Milano, tra la stazione a sud e piazza della Libertà a nord-ovest">
      <rect width="420" height="320" fill="var(--crema)" />
      {/* fiume */}
      <path d="M-10 40C40 70 30 140 60 190C90 240 60 290 80 340" fill="none" stroke="#9CC9D9" strokeWidth="26" strokeLinecap="round" />
      <text x="34" y="262" fontFamily="var(--f-mono)" fontSize="11" fill="#2B6578" transform="rotate(-70 34 262)">
        Tanaro
      </text>
      {/* isolati */}
      <g fill="#F5DDB0">
        <path d="M120 30h80v60h-80z" />
        <path d="M220 30h70v60h-70z" />
        <path d="M310 30h120v60h-120z" />
        <path d="M120 110h80v70h-80z" />
        <path d="M310 110h120v70h-120z" />
        <path d="M120 200h80v50h-80z" />
        <path d="M220 200h70v50h-70z" />
        <path d="M310 200h120v50h-120z" />
      </g>
      {/* piazza */}
      <rect x="220" y="110" width="70" height="70" fill="#CFE3C5" />
      <circle cx="255" cy="145" r="10" fill="none" stroke="var(--basilico)" strokeWidth="2" />
      <text x="255" y="196" textAnchor="middle" fontFamily="var(--f-mono)" fontSize="10" fill="var(--carbone)">
        p.za Libertà
      </text>
      {/* via Milano */}
      <path d="M110 100H440" stroke="var(--carbone)" strokeWidth="5" />
      <text x="128" y="96" fontFamily="var(--f-mono)" fontSize="11" fill="var(--carbone)">
        via Milano
      </text>
      {/* ferrovia */}
      <path d="M100 278H440" stroke="var(--carbone)" strokeWidth="3" />
      <path d="M100 278H440" stroke="var(--crema)" strokeWidth="1.5" strokeDasharray="6 8" />
      <rect x="200" y="262" width="66" height="14" fill="var(--carbone)" />
      <text x="233" y="273" textAnchor="middle" fontFamily="var(--f-mono)" fontSize="10" fill="var(--crema)">
        STAZIONE
      </text>
      {/* percorso a piedi */}
      <path d="M233 262C236 230 300 215 300 180C300 140 320 118 360 104" fill="none" stroke="var(--pomodoro)" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />
      <text x="262" y="236" fontFamily="var(--f-mono)" fontSize="10" fill="var(--pomodoro-scuro)">
        5 min a piedi
      </text>
      {/* il forno */}
      <g transform="translate(346 36)">
        <circle cx="18" cy="26" r="24" fill="var(--pomodoro)" />
        <path d="M18 50l-8 14h16z" fill="var(--pomodoro)" />
        <g transform="translate(8 9) scale(.34)">
          <path d="M30 88C10 86 2 68 8 52C12 42 21 37 18 23C28 29 31 39 30 45C35 30 41 18 38 2C55 16 61 40 57 58C54 76 46 88 30 88Z" fill="var(--crema)" />
        </g>
      </g>
      <text x="364" y="140" textAnchor="middle" fontFamily="var(--f-display)" fontSize="15" fill="var(--pomodoro-scuro)">
        SIAMO QUI
      </text>
    </svg>
  );
}

export function PieDiPagina() {
  return (
    <footer className="piede">
      <div className="piede-alto">
        <Timbro className="piede-timbro" colore="var(--arancio)" />
        <div className="piede-colonne">
          <p>
            <strong>Forno Zingarelli</strong>
            <br />
            {LOCALE.via}, {LOCALE.citta}
            <br />
            <a href={LOCALE.telefonoHref}>{LOCALE.telefono}</a>
          </p>
          <p>
            Martedì – domenica dalle 19:00
            <br />
            Sabato e domenica anche a pranzo
            <br />
            Lunedì chiuso
          </p>
          <ApriBanco scheda="tavolo" className="btn btn-arancio">
            Prenota un tavolo
          </ApriBanco>
        </div>
      </div>
      <p className="piede-marchio" aria-hidden="true">
        Forno Zingarelli
        <Fiamma className="piede-fiamma" />
      </p>
      <div className="piede-basso">
        <p className="piede-demo">
          Sito dimostrativo realizzato da{" "}
          <a href={LOCALE.apex} target="_blank" rel="noopener">
            Apex Media
          </a>
          . Attività non reale: nomi, prezzi, indirizzo e telefono sono inventati.
        </p>
        <p>Foto: Unsplash. Disegni e timbro fatti a mano, in SVG.</p>
      </div>
    </footer>
  );
}
