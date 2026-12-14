import Image from "next/image";
import Link from "next/link";
import { FARMACIA, TEAM } from "@/lib/dati";
import {
  CATEGORIE,
  coloreDi,
  euro,
  OFFERTE,
  PIU_SCELTI,
  perCategoria,
  prodotto,
  sconto,
  SPEDIZIONE,
} from "@/lib/negozio";
import { IconaFreccia, IconaTelefono } from "../Icone";
import { BottonePrenota } from "../prenota/BottonePrenota";
import { Griglia } from "./Card";
import { Confezione } from "./Confezione";

const scontoMassimo = Math.max(...OFFERTE.map(sconto));

function Pacco({ slug, className }: { slug: string; className: string }) {
  const p = prodotto(slug)!;
  return <Confezione forma={p.forma} colore={coloreDi(p)} etichetta={p.etichetta} className={className} />;
}

export function Vetrina() {
  return (
    <section className="vetrina" aria-labelledby="titolo-vetrina">
      <div className="vetrina-grande">
        <div className="vetrina-testo">
          <p className="occhiello">Offerte della settimana</p>
          <h1 id="titolo-vetrina" className="vetrina-titolo">
            Difese alte, <em>inverno leggero.</em>
          </h1>
          <p className="vetrina-sotto">
            Vitamine, spray per il naso, fermenti e misuratori fino al −{scontoMassimo}%. Ordini adesso, ritiri oggi in
            farmacia.
          </p>
          <div className="vetrina-azioni">
            <Link href="/negozio?cat=offerte" className="btn btn-inchiostro">
              Vedi le offerte
            </Link>
            <Link href="/negozio" className="link-freccia">
              Tutto il negozio <IconaFreccia size={20} />
            </Link>
          </div>
        </div>
        <div className="vetrina-pacchi" aria-hidden>
          <span className="vetrina-sole" />
          <Pacco slug="fermenti-lattici" className="pacco pacco-1" />
          <Pacco slug="vitamina-c-1000" className="pacco pacco-2" />
          <Pacco slug="spray-nasale-ipertonico" className="pacco pacco-3" />
          <span className="vetrina-bollo">
            fino al
            <strong>−{scontoMassimo}%</strong>
          </span>
        </div>
      </div>

      <div className="vetrina-lato">
        <Link href="/negozio" className="banner banner-salvia">
          <span className="banner-occhiello">Ritiro in farmacia</span>
          <span className="banner-titolo">Ordini online, ritiri in 2 ore. Gratis.</span>
          <span className="banner-link">
            Inizia a ordinare <IconaFreccia size={18} />
          </span>
          <span className="banner-foto">
            <Image
              src="/img/interno.webp"
              alt="L’interno della farmacia: pareti bianche, scaffali illuminati e il banco in legno chiaro"
              fill
              sizes="(max-width: 760px) 40vw, 14vw"
              className="foto"
            />
          </span>
        </Link>
        <div className="banner banner-corallo">
          <span className="banner-occhiello">In farmacia</span>
          <span className="banner-titolo">Pressione a € 3. Gratis dai 65 anni.</span>
          <BottonePrenota servizio="pressione" className="banner-bottone">
            Prenota la misurazione
          </BottonePrenota>
        </div>
      </div>
    </section>
  );
}

export function Reparti() {
  return (
    <section className="scaffale" aria-labelledby="titolo-reparti">
      <div className="scaffale-testa">
        <h2 id="titolo-reparti" className="titolo-scaffale">
          Cerca per reparto
        </h2>
      </div>
      <ul className="reparti-griglia">
        <li>
          <Link href="/negozio?cat=offerte" className="reparto reparto-promo">
            <span className="reparto-nome">Offerte</span>
            <span className="reparto-breve">{OFFERTE.length} prodotti scontati</span>
            <span className="reparto-sconto">−{scontoMassimo}%</span>
          </Link>
        </li>
        {CATEGORIE.map((c) => {
          const primo = perCategoria(c.id)[0];
          return (
            <li key={c.id}>
              <Link href={`/negozio?cat=${c.id}`} className="reparto" style={{ background: c.fondo }}>
                <span className="reparto-nome">{c.nome}</span>
                <span className="reparto-breve">{c.breve}</span>
                <Confezione forma={primo.forma} colore={coloreDi(primo)} etichetta={primo.etichetta} className="reparto-pacco" />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const VANTAGGI = [
  { t: "Ritiro gratis in 2 ore", d: "Ordini online, passi in farmacia: è già pronto al banco." },
  { t: `Spedizione gratis da ${euro(SPEDIZIONE.gratisDa)}`, d: `Sotto, ${euro(SPEDIZIONE.costo)}. Arriva in ${SPEDIZIONE.giorni}.` },
  { t: "Paghi quando lo ricevi", d: "Al banco o al corriere, con carta o in contanti." },
  { t: "Un farmacista al telefono", d: `Dubbi su un prodotto? Chiama lo ${FARMACIA.telefono}.` },
];

export function Vantaggi() {
  return (
    <section className="vantaggi" aria-label="Perché ordinare da noi">
      <ul>
        {VANTAGGI.map((v, i) => (
          <li key={v.t}>
            <span className="vantaggio-numero" aria-hidden>
              {i + 1}
            </span>
            <p>
              <strong>{v.t}</strong>
              {v.d}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Fila({
  id,
  titolo,
  sotto,
  link,
  prodotti,
  colore,
}: {
  id: string;
  titolo: string;
  sotto?: string;
  link: { href: string; testo: string };
  prodotti: ReturnType<typeof perCategoria>;
  colore?: string;
}) {
  return (
    <section className={`scaffale${colore ? ` scaffale-${colore}` : ""}`} aria-labelledby={id}>
      <div className="scaffale-testa">
        <div>
          <h2 id={id} className="titolo-scaffale">
            {titolo}
          </h2>
          {sotto && <p className="scaffale-sotto">{sotto}</p>}
        </div>
        <Link href={link.href} className="link-freccia">
          {link.testo} <IconaFreccia size={20} />
        </Link>
      </div>
      <Griglia prodotti={prodotti} />
    </section>
  );
}

export function Offerte() {
  return (
    <Fila
      id="titolo-offerte"
      titolo="Le offerte della settimana"
      sotto="Prezzi già scontati: quello che vedi è quello che paghi."
      link={{ href: "/negozio?cat=offerte", testo: "Tutte le offerte" }}
      prodotti={OFFERTE.slice(0, 8)}
      colore="burro"
    />
  );
}

export function Classici() {
  return (
    <Fila
      id="titolo-classici"
      titolo="I classici del banco"
      sotto="Quello che ci chiedono di più, tutto l’anno."
      link={{ href: "/negozio", testo: "Tutto il negozio" }}
      prodotti={PIU_SCELTI}
    />
  );
}

export function Bimbi() {
  return (
    <Fila
      id="titolo-bimbi"
      titolo="Per i più piccoli"
      sotto="Scelti da Giulia, che segue la cura dei bambini."
      link={{ href: "/negozio?cat=bimbo", testo: "Mamma e bimbo" }}
      prodotti={perCategoria("bimbo")}
    />
  );
}

export function Consiglio() {
  return (
    <section className="consiglio" aria-labelledby="titolo-consiglio">
      <div className="consiglio-testo">
        <h2 id="titolo-consiglio" className="titolo-scaffale">
          Non sai cosa prendere? <em>Chiedi a noi.</em>
        </h2>
        <p>
          Al telefono risponde un farmacista, non un centralino. Ti diciamo cosa serve davvero, e spesso cosa puoi
          lasciare sullo scaffale.
        </p>
        <a href={`tel:${FARMACIA.telefono.replace(/\s/g, "")}`} className="btn btn-corallo">
          <IconaTelefono size={20} /> Chiama lo {FARMACIA.telefono}
        </a>
      </div>
      <ul className="consiglio-volti">
        {TEAM.map((t) => (
          <li key={t.nome}>
            <span className="volto">
              <Image src={t.foto} alt="" fill sizes="120px" className="foto" />
            </span>
            <span className="volto-nome">{t.nome.replace(/^Dott(\.ssa|\.) /, "")}</span>
            <span className="volto-ruolo">{t.ruolo}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
