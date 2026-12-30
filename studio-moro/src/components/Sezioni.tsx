import Image from "next/image";
import { EQUIPE, nomeCompleto, qualifica, type Persona } from "@data/equipe";
import { ARRIVO, STUDIO } from "@data/studio";
import { FAQ } from "@data/faq";
import { BottonePrenota } from "./Prossimo";
import { Piu } from "./Icone";
import { OrariTabella } from "./Orari";
import igienista from "../../public/ritagli/igienista.webp";
import poltrona from "../../public/ritagli/poltrona.webp";
import dentistaUomo from "../../public/ritagli/dentista-uomo.webp";

/* ───────── Paura del dentista ───────── */

const COSE = [
  { t: "Ti spieghiamo ogni passaggio prima di farlo", d: "Cosa stiamo per fare, quanto dura, cosa sentirai. Se non è chiaro, lo rispieghiamo." },
  { t: "Sedute brevi, se preferisci", d: "Possiamo dividere una cura lunga in più appuntamenti da 30–40 minuti." },
  { t: "Sedazione cosciente, su valutazione medica", d: "Per chi ha un'ansia forte: un farmaco che aiuta a rilassarsi restando svegli. Non è adatta a tutti: la valuta il medico con te, alla visita." },
];

export function Paura() {
  return (
    <section className="paura" id="paura" aria-labelledby="paura-titolo">
      <div className="gabbia paura-griglia">
        <figure className="paura-figura">
          <Image src={igienista} alt="Un'igienista in divisa azzurra, con la mascherina abbassata" sizes="(max-width: 899px) 60vw, 420px" quality={70} data-deriva="2" />
          <figcaption>Foto dimostrativa</figcaption>
        </figure>
        <div className="paura-testo">
          <h2 id="paura-titolo" className="t-xl">
            Hai paura del dentista? Scrivilo quando prenoti
          </h2>
          <p className="paura-segnale">Alzi la mano sinistra e ci fermiamo. Sempre, anche a metà di un passaggio.</p>
          <p className="lead">Non ti diremo di stare tranquillo. Ti diciamo cosa succede, e il ritmo lo decidi tu.</p>
          <ul className="cose">
            {COSE.map((c) => (
              <li key={c.t}>
                <h3>{c.t}</h3>
                <p>{c.d}</p>
              </li>
            ))}
          </ul>
          <BottonePrenota className="btn btn--contorno" testo="Prenota una prima visita con calma" nota="Ho paura del dentista" />
        </div>
      </div>
    </section>
  );
}

/* ───────── Le persone dello studio: chi c'è e quando ───────── */

const GIORNI_TURNO = [
  { n: 1, breve: "lun", lungo: "lunedì" },
  { n: 2, breve: "mar", lungo: "martedì" },
  { n: 3, breve: "mer", lungo: "mercoledì" },
  { n: 4, breve: "gio", lungo: "giovedì" },
  { n: 5, breve: "ven", lungo: "venerdì" },
  { n: 6, breve: "sab", lungo: "sabato" },
];

/** Dai turni in minuti a "mattina", "pomeriggio", "tutto il giorno" o niente. */
function presenza(p: Persona, giorno: number) {
  const t = p.turni[giorno] ?? [];
  const mattina = t.some(([da]) => da < 780);
  const pomeriggio = t.some(([, a]) => a > 840);
  return { mattina, pomeriggio, testo: mattina && pomeriggio ? "tutto il giorno" : mattina ? "mattina" : pomeriggio ? "pomeriggio" : "non c'è" };
}

const chiama = (p: Persona) => (p.titolo ? `${p.titolo} ${p.nome.split(" ")[1]}` : p.nome.split(" ")[0]);

export function Persone() {
  return (
    <section className="sezione persone" id="persone" aria-labelledby="persone-titolo">
      <div className="gabbia">
        <div className="persone-testa">
          <h2 id="persone-titolo" className="t-xl">
            Quattro dentisti e due igieniste: chi c&apos;è, e in che giorni
          </h2>
          <p className="lead">Scegli tu da chi andare. Chi ti visita la prima volta ti segue fino alla fine della cura.</p>
        </div>
        <p className="legenda" aria-hidden>
          <span>
            <span className="turno" data-m="" /> mattina
          </span>
          <span>
            <span className="turno" data-p="" /> pomeriggio
          </span>
          <span>
            <span className="turno" data-m="" data-p="" /> tutto il giorno
          </span>
        </p>
        <ul className="elenco-persone">
          {EQUIPE.map((p) => (
            <li key={p.id} className="persona">
              <div className="persona-chi">
                <h3>{nomeCompleto(p)}</h3>
                <p>
                  {qualifica(p)} · {p.anni} anni di esperienza
                </p>
              </div>
              <p className="persona-ambito">
                <span>{p.ambito}</span>
                {p.frase}
              </p>
              <ul className="settimana" aria-label={`Giorni di ${nomeCompleto(p)}`}>
                {GIORNI_TURNO.map((g) => {
                  const pr = presenza(p, g.n);
                  return (
                    <li key={g.n} data-assente={!pr.mattina && !pr.pomeriggio ? "" : undefined}>
                      <span aria-hidden>{g.breve}</span>
                      <span className="turno" data-m={pr.mattina ? "" : undefined} data-p={pr.pomeriggio ? "" : undefined} aria-hidden />
                      <span className="sr">
                        {g.lungo}: {pr.testo}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <BottonePrenota className="link persona-prenota" testo={`Prenota con ${chiama(p)}`} motivo={p.segue[0]} persona={p.id} icona={false} />
            </li>
          ))}
        </ul>
        <p className="piccolo persone-nota">Le foto di questo sito sono dimostrative: non ritraggono le persone dello studio.</p>
      </div>
    </section>
  );
}

/* ───────── Il percorso ───────── */

const TAPPE = [
  { t: "Prima visita", q: "45 minuti · 60 €", d: "Ascoltiamo cosa ti preoccupa, guardiamo denti e gengive, facciamo radiografie solo se servono." },
  { t: "Piano di cura e preventivo scritto", q: "Lo porti a casa", d: "Ogni voce con il suo prezzo, le priorità e le alternative. Niente firme il giorno stesso: puoi pensarci." },
  { t: "Le cure", q: "Nelle date che scegli tu", d: "Prima l'urgente, poi il resto. Se qualcosa cambia durante la cura, te lo diciamo prima di farlo." },
  { t: "Controlli e igiene", q: "Ogni 6 mesi", d: "Ti scriviamo noi quando è ora. Il controllo entro un anno da una cura è gratuito." },
];

export function Percorso() {
  return (
    <section className="sezione percorso" id="percorso" aria-labelledby="percorso-titolo">
      <div className="gabbia">
        <h2 id="percorso-titolo" className="t-xl">
          Quattro tappe, sempre le stesse. Il prezzo lo conosci alla seconda
        </h2>
        <ol className="tappe">
          {TAPPE.map((x, i) => (
            <li key={x.t} className="tappa">
              <span className="tappa-numero" aria-hidden>
                {i + 1}
              </span>
              <h3>{x.t}</h3>
              <p className="tappa-quando">{x.q}</p>
              <p>{x.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────── Studio, orari e contatti ───────── */

const DOTAZIONE = [
  { t: "Tre sale operative", d: "Poltrone elettriche, aspirazione chirurgica. Tra un paziente e l'altro sanifichiamo superfici e circuiti dell'acqua: 10 minuti, ogni volta." },
  { t: "Sterilizzazione tracciata", d: "Autoclave di classe B. Ogni busta riporta data e numero del ciclo: te la apriamo davanti." },
  { t: "Radiologia digitale", d: "Radiografie endorali a bassa dose e CBCT 3D in sede, così per un impianto non devi andare altrove." },
  { t: "Le immagini te le diamo", d: "Ti mostriamo radiografie e foto sullo schermo e te ne mandiamo copia per email." },
];

function Mappa() {
  return (
    <svg viewBox="0 0 600 380" role="img" aria-label="Mappa schematica: lo studio in Corso Roma 41, il parcheggio di Piazza Garibaldi a 3 minuti e la stazione in fondo al corso">
      <rect width="600" height="380" fill="#FFFFFF" />
      <g stroke="#D6E9F8" strokeLinecap="round" fill="none">
        <path d="M-10 280 L610 220" strokeWidth="30" />
        <path d="M170 -10 L230 400" strokeWidth="14" />
        <path d="M420 -10 L380 400" strokeWidth="14" />
        <path d="M-10 100 L610 60" strokeWidth="12" />
        <path d="M60 400 C 120 330 140 270 110 170 S 120 40 160 -10" strokeWidth="9" />
      </g>
      <rect x="440" y="96" width="124" height="84" rx="8" fill="#A9CFEE" />
      <text x="502" y="132" textAnchor="middle" fontSize="16" fontFamily="var(--f-testo)" fill="#12233A">Piazza Garibaldi</text>
      <text x="502" y="156" textAnchor="middle" fontSize="14" fontFamily="var(--f-testo)" fill="#12233A">parcheggio, 3 min</text>
      <text x="36" y="270" fontSize="15" fontFamily="var(--f-testo)" fill="#44556B" transform="rotate(-5.5 36 270)">Corso Roma</text>
      <text x="30" y="350" fontSize="14" fontFamily="var(--f-testo)" fill="#44556B">verso la stazione, 12 min</text>
      <g transform="translate(300 250)">
        <path d="M0 -56 C-21 -56 -33 -41 -33 -25 C-33 -4 0 17 0 17 C0 17 33 -4 33 -25 C33 -41 21 -56 0 -56 Z" fill="#12233A" />
        <circle cx="0" cy="-26" r="10" fill="#FFDF7A" />
        <rect x="-116" y="26" width="232" height="36" rx="6" fill="#12233A" />
        <text x="0" y="50" textAnchor="middle" fontSize="15" fontFamily="var(--f-testo)" fill="#FFFFFF">Moro &amp; Associati, n. 41</text>
      </g>
    </svg>
  );
}

export function Studio() {
  return (
    <section className="studio" id="studio" aria-labelledby="studio-titolo">
      <div className="gabbia">
        <div className="studio-testa">
          <h2 id="studio-titolo" className="t-xl">
            Corso Roma 41, primo piano con ascensore
          </h2>
          <Image className="studio-poltrona" src={poltrona} alt="Una poltrona da dentista con la lampada e il vassoio degli strumenti" sizes="(max-width: 899px) 62vw, 460px" quality={70} data-deriva="-2" />
        </div>
        <div className="studio-griglia" id="contatti">
          <div className="studio-contatti">
            <address>
              <span>
                {STUDIO.via}, {STUDIO.cap} {STUDIO.citta}
              </span>
              <a href={`tel:${STUDIO.telefonoLink}`}>
                <small>Segreteria</small> {STUDIO.telefono}
              </a>
              <a href={`tel:${STUDIO.urgenzeLink}`}>
                <small>Urgenze</small> {STUDIO.urgenze}
              </a>
              <a href={`mailto:${STUDIO.email}`} className="studio-email">
                {STUDIO.email}
              </a>
            </address>
            <OrariTabella />
            <p className="piccolo">Chiusi il 24, 25, 26 e 31 dicembre, il 1° e il 6 gennaio.</p>
          </div>
          <div className="studio-arrivo">
            <div className="mappa">
              <Mappa />
            </div>
            <dl className="arrivo">
              {ARRIVO.map((a) => (
                <div key={a.titolo}>
                  <dt>{a.titolo}</dt>
                  <dd>{a.testo}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <ul className="dotazione">
          {DOTAZIONE.map((x) => (
            <li key={x.t}>
              <h3>{x.t}</h3>
              <p>{x.d}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────── Domande ───────── */

export function Domande() {
  return (
    <section className="sezione domande" id="domande" aria-labelledby="faq-titolo">
      <div className="gabbia domande-griglia">
        <div className="domande-testa">
          <h2 id="faq-titolo" className="t-xl">
            Le domande che ci fate al telefono
          </h2>
          <figure className="domande-figura">
            <Image src={dentistaUomo} alt="Un dentista con gli occhiali e il camice bianco" sizes="(max-width: 899px) 50vw, 360px" quality={70} />
            <figcaption>Foto dimostrativa</figcaption>
          </figure>
        </div>
        <div className="faq">
          {FAQ.map((f) => (
            <details key={f.d}>
              <summary>
                {f.d}
                <Piu size={22} />
              </summary>
              <p>{f.r}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
