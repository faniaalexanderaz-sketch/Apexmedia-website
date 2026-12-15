import Image from "next/image";
import { EQUIPE, nomeCompleto, qualifica } from "@data/equipe";
import { ARRIVO, STUDIO } from "@data/studio";
import { FAQ } from "@data/faq";
import { Forma } from "./Marchio";
import { BottonePrenota } from "./Prossimo";
import { Autobus, Auto, Carrozzina, Mano, Parla, Piu, Pillola, Timer, Treno, Telefono, Posta, Luogo } from "./Icone";
import { OrariTabella } from "./Orari";
import spiegazione from "../../public/foto/spiegazione.webp";
import sala1 from "../../public/foto/sala-1.webp";
import strumenti from "../../public/foto/strumenti.webp";
import radiologia from "../../public/foto/radiologia.webp";
import diagnosi from "../../public/foto/diagnosi.webp";

/* ───────── Paura del dentista ───────── */

export function Paura() {
  const cose = [
    { I: Parla, t: "Ti spieghiamo ogni passaggio prima di farlo", d: "Cosa stiamo per fare, quanto dura, cosa sentirai. Se non è chiaro, lo rispieghiamo." },
    { I: Mano, t: "Un segnale di stop, deciso insieme", d: "Alzi la mano sinistra e ci fermiamo. Sempre, anche a metà di un passaggio." },
    { I: Timer, t: "Sedute brevi, se preferisci", d: "Possiamo dividere una cura lunga in più appuntamenti da 30–40 minuti." },
    { I: Pillola, t: "Sedazione cosciente, su valutazione medica", d: "Per chi ha un'ansia forte: un farmaco che aiuta a rilassarsi restando svegli. Non è adatta a tutti: la valuta il medico con te, alla visita." },
  ];
  return (
    <section className="sezione" id="paura" aria-labelledby="paura-titolo">
      <div className="gabbia paura">
        <div className="paura-foto" data-rivela>
          <Image src={spiegazione} alt="Un dentista mostra a una paziente le immagini sullo schermo prima di iniziare" sizes="(max-width: 899px) 100vw, 45vw" quality={70} placeholder="blur" />
        </div>
        <div>
          <p className="occhiello">Paura del dentista?</p>
          <h2 id="paura-titolo" className="t-xl" data-split style={{ marginTop: "1rem", color: "var(--color-bosco)" }}>
            Succede a molti. Ecco cosa facciamo, in concreto.
          </h2>
          <p className="lead" style={{ marginTop: "1.25rem" }}>
            Non ti diremo di stare tranquillo. Ti diciamo cosa succede, e decidi tu il ritmo.
          </p>
          <ul className="cose">
            {cose.map(({ I, t, d }) => (
              <li key={t}>
                <I size={30} />
                <div>
                  <b>{t}</b>
                  <span className="morbido">{d}</span>
                </div>
              </li>
            ))}
          </ul>
          <p className="morbido" style={{ marginTop: "1.5rem", fontSize: "0.9375rem" }}>
            Quando prenoti puoi scriverlo nelle note: &ldquo;ho paura&rdquo;. La prima visita la facciamo con più calma.
          </p>
          <div style={{ marginTop: "1.5rem" }}>
            <BottonePrenota className="btn btn--bosco" testo="Prenota una prima visita con calma" />
          </div>
        </div>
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
    <section className="sezione sullo-scuro" id="percorso" aria-labelledby="percorso-titolo">
      <div className="gabbia percorso">
        <div style={{ alignSelf: "start", position: "sticky", top: "calc(var(--testata) + 3rem)" }}>
          <p className="occhiello">Il tuo percorso</p>
          <h2 id="percorso-titolo" className="t-xl" data-split style={{ marginTop: "1rem" }}>
            Sai sempre a che punto sei.
          </h2>
          <p className="lead" style={{ marginTop: "1.25rem" }}>
            Quattro tappe, sempre le stesse. Il prezzo lo conosci alla seconda, prima di cominciare.
          </p>
        </div>
        <ol className="percorso-tappe">
          <svg className="percorso-linea" viewBox="0 0 48 1000" preserveAspectRatio="none" aria-hidden>
            <path d="M24 0 C 6 125, 42 250, 24 375 S 6 625, 24 750 S 42 900, 24 1000" stroke="rgb(201 216 204 / 0.22)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            <path className="linea-viva" d="M24 0 C 6 125, 42 250, 24 375 S 6 625, 24 750 S 42 900, 24 1000" stroke="#C9D8CC" strokeWidth="2" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray="1" strokeDashoffset="0" />
          </svg>
          {TAPPE.map((x, i) => (
            <li key={x.t} className="tappa" data-tappa={i}>
              <p className="quando">
                Tappa {i + 1} · {x.q}
              </p>
              <h3 className="t-l">{x.t}</h3>
              <p style={{ marginTop: "0.6rem" }}>{x.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────── Team ───────── */

export function Team() {
  return (
    <section className="sezione" id="team" aria-labelledby="team-titolo">
      <div className="gabbia">
        <div style={{ display: "grid", gap: "1.25rem", maxWidth: "44rem", marginBottom: "var(--sp-5)" }}>
          <p className="occhiello">Team</p>
          <h2 id="team-titolo" className="t-xl" data-split style={{ color: "var(--color-bosco)" }}>
            Quattro dentisti, due igieniste. Sempre gli stessi.
          </h2>
          <p className="lead">Scegli tu da chi andare. Chi ti visita la prima volta ti segue fino alla fine della cura.</p>
        </div>
        <ul className="team">
          {EQUIPE.map((p) => (
            <li key={p.id} className="ritratto">
              <div className="ritratto-foto">
                <Image src={p.foto} alt={`Ritratto di ${nomeCompleto(p)}`} width={720} height={900} sizes="(max-width: 599px) 100vw, (max-width: 1023px) 50vw, 30vw" quality={70} data-parallasse />
              </div>
              <div className="didascalia" data-didascalia>
                <h3 className="t-m">{nomeCompleto(p)}</h3>
                <p className="ruolo">
                  <span>{qualifica(p)}</span>
                  <span className="num">{p.anni} anni di esperienza</span>
                </p>
                <p style={{ marginTop: 0, color: "var(--color-grafite)" }}>{p.ambito}</p>
                <p>{p.frase}</p>
                <BottonePrenota className="link" testo={`Prenota con ${p.titolo ? `${p.titolo} ${p.nome.split(" ")[1]}` : p.nome.split(" ")[0]}`} motivo={p.segue[0]} persona={p.id} />
              </div>
            </li>
          ))}
        </ul>
        <p className="piccolo" style={{ marginTop: "2.5rem" }}>Foto da Unsplash a scopo dimostrativo: non ritraggono i professionisti descritti.</p>
      </div>
    </section>
  );
}

/* ───────── Lo studio ───────── */

export function Studio() {
  const foto = [
    { src: sala1, alt: "Sala operativa con poltrona e luce dalla finestra", t: "Tre sale operative", d: "Poltrone elettriche, aspirazione chirurgica. Tra un paziente e l'altro sanifichiamo superfici e circuiti dell'acqua: 10 minuti, ogni volta." },
    { src: strumenti, alt: "Specchietto e sonda in mano a un'assistente con guanti", t: "Sterilizzazione tracciata", d: "Autoclave di classe B. Ogni busta riporta data e numero del ciclo: te la apriamo davanti." },
    { src: radiologia, alt: "Tablet con un'immagine radiografica 3D dell'arcata", t: "Radiologia digitale", d: "Radiografie endorali a bassa dose e CBCT 3D in sede, così per un impianto non devi andare altrove." },
    { src: diagnosi, alt: "Un dentista osserva una serie di radiografie sul negativoscopio", t: "Le immagini te le diamo", d: "Ti mostriamo radiografie e foto sullo schermo e te ne mandiamo copia per email." },
  ];
  return (
    <section className="sezione" id="studio" aria-labelledby="studio-titolo">
      <div className="gabbia">
        <div style={{ display: "grid", gap: "1.25rem", maxWidth: "44rem", marginBottom: "var(--sp-5)" }}>
          <p className="occhiello">Lo studio</p>
          <h2 id="studio-titolo" className="t-xl" data-split style={{ color: "var(--color-bosco)" }}>
            Corso Roma 41, primo piano. Luce naturale in ogni sala.
          </h2>
        </div>
        <div className="galleria">
          {foto.map((f) => (
            <figure key={f.t}>
              <div className="cornice" data-rivela>
                <Image src={f.src} alt={f.alt} sizes="(max-width: 899px) 100vw, 55vw" quality={70} placeholder="blur" />
              </div>
              <figcaption>
                <b>{f.t}</b>
                <span>{f.d}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── Contatti e orari ───────── */

function Mappa() {
  return (
    <svg viewBox="0 0 600 420" role="img" aria-label="Mappa schematica: lo studio in Corso Roma 41, il parcheggio di Piazza Garibaldi a 3 minuti e la stazione in fondo al corso">
      <rect width="600" height="420" fill="#DFE8E1" />
      <g stroke="#F4F1EC" strokeLinecap="round" fill="none">
        <path d="M-10 310 L610 250" strokeWidth="26" />
        <path d="M170 -10 L230 430" strokeWidth="14" />
        <path d="M420 -10 L380 430" strokeWidth="14" />
        <path d="M-10 120 L610 80" strokeWidth="12" />
        <path d="M60 430 C 120 360 140 300 110 200 S 120 60 160 -10" strokeWidth="9" />
      </g>
      <path d="M-10 310 L610 250" stroke="#C9D8CC" strokeWidth="2" strokeDasharray="2 10" />
      <rect x="440" y="120" width="120" height="90" rx="10" fill="#C9D8CC" />
      <text x="500" y="160" textAnchor="middle" fontSize="15" fontFamily="var(--f-text)" fill="#0F2E25" fontWeight="600">Piazza</text>
      <text x="500" y="180" textAnchor="middle" fontSize="15" fontFamily="var(--f-text)" fill="#0F2E25" fontWeight="600">Garibaldi</text>
      <text x="500" y="198" textAnchor="middle" fontSize="12" fontFamily="var(--f-text)" fill="#1F2421">P · 3 min</text>
      <text x="40" y="300" fontSize="14" fontFamily="var(--f-text)" fill="#1F2421" transform="rotate(-5.7 40 300)">Corso Roma</text>
      <g transform="translate(40 370)">
        <rect x="-10" y="-22" width="150" height="34" rx="17" fill="#F4F1EC" />
        <text x="6" y="0" fontSize="13" fontFamily="var(--f-text)" fill="#1F2421">↙ Stazione, 12 min</text>
      </g>
      <g transform="translate(300 282)">
        <path d="M0 -58 C-22 -58 -34 -42 -34 -26 C-34 -4 0 18 0 18 C0 18 34 -4 34 -26 C34 -42 22 -58 0 -58 Z" fill="#0F2E25" />
        <circle cx="0" cy="-27" r="10" fill="#C9D8CC" />
        <rect x="-112" y="26" width="224" height="34" rx="17" fill="#0F2E25" />
        <text x="0" y="48" textAnchor="middle" fontSize="14" fontFamily="var(--f-text)" fill="#F4F1EC" fontWeight="600">Moro &amp; Associati · n. 41</text>
      </g>
    </svg>
  );
}

export function Contatti() {
  const icone = [Auto, Autobus, Treno, Carrozzina];
  return (
    <section className="sezione" id="contatti" aria-labelledby="contatti-titolo" style={{ background: "var(--color-porcellana-2)" }}>
      <div className="gabbia contatti">
        <div>
          <p className="occhiello">Contatti e orari</p>
          <h2 id="contatti-titolo" className="t-xl" data-split style={{ marginTop: "1rem", color: "var(--color-bosco)" }}>
            Dove siamo, quando ci trovi.
          </h2>
          <address style={{ fontStyle: "normal", marginTop: "1.5rem", display: "grid", gap: "0.25rem" }}>
            <span style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <Luogo size={20} /> {STUDIO.via}, {STUDIO.piano} · {STUDIO.cap} {STUDIO.citta}
            </span>
            <a className="link" href={`tel:${STUDIO.telefonoLink}`}>
              <Telefono size={20} /> <span className="num">{STUDIO.telefono}</span>
            </a>
            <a className="link" href={`tel:${STUDIO.urgenzeLink}`}>
              <Telefono size={20} /> Urgenze: <span className="num">{STUDIO.urgenze}</span>
            </a>
            <a className="link" href={`mailto:${STUDIO.email}`}>
              <Posta size={20} /> {STUDIO.email}
            </a>
          </address>
          <div style={{ marginTop: "2rem" }}>
            <OrariTabella />
          </div>
          <p className="piccolo" style={{ marginTop: "0.75rem" }}>Chiusi il 24, 25, 26 e 31 dicembre, il 1° e il 6 gennaio.</p>
        </div>
        <div>
          <div className="mappa" data-rivela>
            <Mappa />
          </div>
          <div className="arrivo">
            {ARRIVO.map((a, i) => {
              const I = icone[i];
              return (
                <div key={a.titolo}>
                  <b>
                    <I size={22} /> {a.titolo}
                  </b>
                  <p>{a.testo}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────── FAQ ───────── */

export function Domande() {
  return (
    <section className="sezione" id="domande" aria-labelledby="faq-titolo">
      <div className="gabbia">
        <p className="occhiello">Domande frequenti</p>
        <h2 id="faq-titolo" className="t-xl" data-split style={{ marginTop: "1rem", marginBottom: "var(--sp-4)", color: "var(--color-bosco)" }}>
          Le domande che ci fate al telefono.
        </h2>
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

export { Forma };
