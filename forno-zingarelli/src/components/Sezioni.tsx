import Image from "next/image";
import { LOCALE, ORARI_TABELLA } from "@/lib/dati";
import { ApriBanco } from "./Bottoni";

export function Casa() {
  return (
    <section className="casa" aria-labelledby="titolo-casa">
      <div className="casa-testo">
        <h2 id="titolo-casa" className="casa-titolo">
          Totò <span className="a-capo">e Carmela.</span>
        </h2>
        <p className="casa-chi">{LOCALE.pizzaiolo}, classe 1962, Rione Sanità.</p>
        <p>
          Ha imparato a 14 anni nel forno dello zio, a Napoli. Nel 1987 ha caricato tre sacchi di farina in macchina
          ed è salito ad Alessandria: il forno l&apos;ha murato lui, mattone per mattone.
        </p>
        <p>
          Oggi al banco c&apos;è anche sua figlia Carmela. Lui stende, lei inforna. La Zingarelli, quella con le
          nocciole, l&apos;ha inventata lei nel 2019.
        </p>
      </div>
      <figure className="casa-foto">
        <Image src="/img/pizzaiolo.webp" alt="Mani sporche di farina che chiudono un panetto davanti a una giacca bianca da pizzaiolo" width={1000} height={974} loading="lazy" sizes="(max-width: 860px) 78vw, 36vw" />
        <figcaption>Un panetto da 280 grammi, chiuso a mano.</figcaption>
      </figure>
      <Image className="ing casa-foglia" src="/img/ritagli/basilico-1.webp" alt="" width={700} height={826} loading="lazy" quality={75} sizes="(max-width: 760px) 30vw, 14vw" data-sposta="-30" />
    </section>
  );
}

export function Dove() {
  return (
    <section id="dove" className="luogo" aria-labelledby="titolo-dove">
      <h2 id="titolo-dove" className="luogo-titolo">
        Dove e quando.
      </h2>

      <div className="luogo-indirizzo">
        <p className="luogo-via">
          {LOCALE.via}
          <br />
          {LOCALE.citta}
        </p>
        <p>Cinque minuti a piedi dalla stazione, dieci da piazza della Libertà. Strisce blu gratis dopo le 19:30.</p>
        <p>
          <a className="link" href={LOCALE.telefonoHref}>
            Chiama il {LOCALE.telefono}
          </a>
        </p>
      </div>

      <div className="luogo-orari">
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
        <p className="luogo-piccolo">Cucina aperta fino a mezz&apos;ora prima della chiusura. Chiusi anche a Natale e a Capodanno.</p>
      </div>

      <figure className="luogo-mappa">
        <Mappa />
        <figcaption>Mappa disegnata, non in scala.</figcaption>
      </figure>

      <div className="luogo-asporto">
        <h3 className="luogo-asporto-titolo">Asporto e consegna</h3>
        <p>
          <strong>Asporto:</strong> ordini qui sul sito o al telefono, ritiri al banco all&apos;orario che scegli.
          Cartoni compostabili, paghi al ritiro anche con carta.
        </p>
        <p>
          <strong>Consegna:</strong> entro 3 km dal forno, con Mario in bici elettrica, dalle 19:30 alle 22:45. Costa
          2,50 €, gratis sopra i 30 €.
        </p>
        <ApriBanco scheda="asporto" className="btn btn-nero">
          Ordina da asporto
        </ApriBanco>
      </div>
    </section>
  );
}

function Mappa() {
  return (
    <svg viewBox="0 0 420 320" role="img" aria-label="Mappa disegnata: il forno è in via Milano, tra la stazione a sud e piazza della Libertà a nord-ovest">
      <rect width="420" height="320" fill="#fff" />
      {/* fiume */}
      <path d="M-10 40C40 70 30 140 60 190C90 240 60 290 80 340" fill="none" stroke="#D5E3E6" strokeWidth="26" strokeLinecap="round" />
      <text x="34" y="262" fontFamily="var(--f-testi)" fontSize="11" fontWeight="600" fill="#4E6C74" transform="rotate(-70 34 262)">
        Tanaro
      </text>
      {/* isolati */}
      <g fill="#F1E8D8">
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
      <rect x="220" y="110" width="70" height="70" fill="#DDE7D6" />
      <text x="255" y="149" textAnchor="middle" fontFamily="var(--f-testi)" fontSize="10" fontWeight="600" fill="#1A1512">
        p.za Libertà
      </text>
      {/* via Milano */}
      <path d="M110 100H440" stroke="#1A1512" strokeWidth="4" />
      <text x="128" y="94" fontFamily="var(--f-testi)" fontSize="11.5" fontWeight="800" fill="#1A1512">
        via Milano
      </text>
      {/* ferrovia */}
      <path d="M100 278H440" stroke="#1A1512" strokeWidth="3" />
      <path d="M100 278H440" stroke="#fff" strokeWidth="1.5" strokeDasharray="6 8" />
      <rect x="196" y="261" width="74" height="16" fill="#1A1512" />
      <text x="233" y="273" textAnchor="middle" fontFamily="var(--f-testi)" fontSize="10" fontWeight="800" letterSpacing="1" fill="#fff">
        STAZIONE
      </text>
      {/* percorso a piedi */}
      <path d="M233 261C236 230 300 215 300 180C300 140 320 118 356 104" fill="none" stroke="#CF2E1D" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />
      <text x="308" y="196" fontFamily="var(--f-testi)" fontSize="10.5" fontWeight="700" fill="#A82414">
        5 min a piedi
      </text>
      {/* il forno */}
      <circle cx="364" cy="100" r="11" fill="#CF2E1D" stroke="#fff" strokeWidth="3" />
      <text x="364" y="78" textAnchor="middle" fontFamily="var(--f-titoli)" fontSize="15" fill="#A82414">
        il forno
      </text>
    </svg>
  );
}

export function PieDiPagina() {
  return (
    <footer className="piede">
      <p className="piede-marchio">Forno Zingarelli</p>
      <div className="piede-colonne">
        <p>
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
        <p className="piede-demo">
          Sito dimostrativo realizzato da{" "}
          <a href={LOCALE.apex} target="_blank" rel="noopener">
            Apex Media
          </a>
          . Attività non reale: nomi, prezzi, indirizzo e telefono sono inventati.
        </p>
      </div>
      <p className="piede-crediti">Foto del forno: Unsplash. Pizze e ingredienti: immagini generate e ritagliate, vedi CREDITS.md.</p>
    </footer>
  );
}
