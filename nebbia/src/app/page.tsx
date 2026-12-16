import Image from "next/image";
import { Fragment } from "react";
import { PROFUMI, SET_CAMPIONI } from "@data/profumi";
import { BOTTEGA } from "@data/bottega";
import { FOTO } from "@/lib/immagini";
import { euro } from "@/lib/conti";
import { Emerge } from "@/components/Emerge";
import { Flacone } from "@/components/Flacone";
import { Aggiungi } from "@/components/Aggiungi";
import { Trova } from "@/components/Trova";
import { Pianura, Intensita } from "@/components/Pianura";
import { Vai } from "@/components/Vai";
import { Colophon } from "@/components/Colophon";

// Dopo quale capitolo compare ciascuna foto della pianura
const INTERMEZZI: Record<number, { src: keyof typeof FOTO; alt: string; didascalia: string }> = {
  1: { src: "filari", alt: "Filari di pioppi che spariscono nella nebbia all'alba, nella pianura fuori Alessandria", didascalia: "Filari fuori città, sette del mattino" },
  3: { src: "argine", alt: "L'argine del Tanaro nella nebbia, con canne e salici spogli", didascalia: "L'argine del Tanaro, novembre" },
  5: { src: "strada", alt: "Strada di campagna dritta tra platani spogli, nella nebbia", didascalia: "Strada per Spinetta, dicembre" },
};

export default function Libretto() {
  return (
    <main className="libretto">
      <header className="frontespizio">
        <p className="frontespizio__sopra">Profumi d&apos;Alessandria</p>
        <Emerge as="h1" className="titolo-xxl" subito>
          Nebbia
        </Emerge>
        <p className="frontespizio__sotto">Sei profumi fatti con la nebbia della pianura e le strade di Alessandria.</p>
        <p className="frontespizio__invito">
          <span className="linea" aria-hidden />
          <span className="solo-mouse">Muovi il cursore per diradare la nebbia</span>
          <span className="solo-dito">Passa il dito per diradare la nebbia</span>
        </p>
      </header>

      <section aria-labelledby="sommario-titolo" id="capitoli">
        <p className="occhiello" id="sommario-titolo">
          I sei capitoli
        </p>
        <ol className="sommario">
          {PROFUMI.map((p) => (
            <li key={p.slug}>
              <Vai href={`#${p.slug}`} data-cursore="leggi">
                <span className="sommario__num">{p.numero}</span>
                <span className="sommario__nome">{p.nome}</span>
                <span className="sommario__luogo">{p.luogo}</span>
              </Vai>
            </li>
          ))}
        </ol>
      </section>

      {PROFUMI.map((p, i) => (
        <Fragment key={p.slug}>
          <article className="capitolo" id={p.slug} aria-labelledby={`t-${p.slug}`}>
            <p className="occhiello">Capitolo {p.numero}</p>
            <Emerge as="h2" className="capitolo__titolo" id={`t-${p.slug}`}>
              {p.nome}
            </Emerge>
            <p className="capitolo__luogo">
              {p.luogo}, {p.ora}
            </p>
            <Flacone p={p} idFlacone={`flacone-${p.slug}`} />
            <p className="capitolo__frase">{p.frase}</p>
            <div className="capitolo__racconto">
              {p.racconto.map((t) => (
                <p key={t.slice(0, 20)}>{t}</p>
              ))}
            </div>
            <dl className="dati">
              <div>
                <dt>Intensità</dt>
                <dd>
                  <Intensita valore={p.intensita} />
                </dd>
              </div>
              <div>
                <dt>Durata sulla pelle</dt>
                <dd>{p.durata}</dd>
              </div>
            </dl>
            <div className="azioni">
              <Aggiungi slug={p.slug} formato="50" sorgente={`flacone-${p.slug}`} etichetta={p.nome}>
                <span>Aggiungi 50 ml</span>
                <span>95 €</span>
              </Aggiungi>
              <Vai href={`/profumi/${p.slug}`} className="collegamento" data-cursore="apri">
                100 ml, campioncino e note
              </Vai>
            </div>
          </article>
          {INTERMEZZI[i] && <Pianura src={FOTO[INTERMEZZI[i].src]} alt={INTERMEZZI[i].alt} didascalia={INTERMEZZI[i].didascalia} />}
        </Fragment>
      ))}

      <section className="sezione" id="trova" aria-labelledby="trova-titolo">
        <p className="occhiello">Non sai quale scegliere</p>
        <Emerge className="titolo-l" id="trova-titolo">
          Trova il tuo profumo in quattro domande.
        </Emerge>
        <Trova />
      </section>

      <section className="sezione" id="campioni" aria-labelledby="campioni-titolo">
        <p className="occhiello">Per cominciare</p>
        <Emerge className="titolo-l" id="campioni-titolo">
          Prima provali tutti e sei.
        </Emerge>
        <div className="testo">
          <p>{SET_CAMPIONI.descrizione} Ogni fiala basta per una settimana di prove, sulla pelle e non su una cartina.</p>
        </div>
        <figure className="foto">
          <Image src={FOTO.materie} alt="Gocce di resina, radice di iris essiccata, un petalo di iris e foglie bagnate su ardesia" sizes="(max-width: 600px) 92vw, 544px" placeholder="blur" quality={70} id="foto-set" />
          <figcaption>Resina, radice di iris e foglie bagnate: tre delle materie che usiamo.</figcaption>
        </figure>
        <div className="riquadro">
          <div className="riquadro__riga">
            <span style={{ fontFamily: "var(--f-titolo)", fontSize: "1.7rem", lineHeight: 1 }}>{SET_CAMPIONI.nome}</span>
            <span>{euro(SET_CAMPIONI.prezzo)}</span>
          </div>
          <p className="testo" style={{ margin: "0.8rem 0 1.2rem" }}>
            {SET_CAMPIONI.scalabile}
          </p>
          <Aggiungi slug={SET_CAMPIONI.id} formato="set" sorgente="foto-set">
            <span>Aggiungi il set</span>
            <span>24 €</span>
          </Aggiungi>
        </div>
      </section>

      <section className="sezione" id="regalo" aria-labelledby="regalo-titolo">
        <p className="occhiello">Da regalare</p>
        <Emerge className="titolo-l" id="regalo-titolo">
          La scatola grigia, il biglietto scritto a mano.
        </Emerge>
        <figure className="foto">
          <Image src={FOTO.mani} alt="Due mani aprono una scatola grigia con carta velina, un flacone e un biglietto piegato" sizes="(max-width: 600px) 92vw, 544px" placeholder="blur" quality={70} />
        </figure>
        <div className="testo">
          <p>
            La confezione regalo è gratuita: la scegli nel carrello e ci scrivi il messaggio. Il biglietto lo scriviamo noi, a penna, in bottega. Il prezzo non
            compare da nessuna parte.
          </p>
        </div>
      </section>

      <section className="sezione" id="bottega" aria-labelledby="bottega-titolo">
        <p className="occhiello">La bottega</p>
        <Emerge className="titolo-l" id="bottega-titolo">
          Un bancone di legno in Via San Lorenzo.
        </Emerge>
        <figure className="foto">
          <Image src={FOTO.bottega} alt="La bottega: bancone di legno con flaconi, bilancia d'ottone e cartine, finestra sulla nebbia" sizes="(max-width: 600px) 92vw, 544px" placeholder="blur" quality={70} />
        </figure>
        <div className="testo">
          <p>
            Li componiamo, li maceriamo per sei settimane e li imbottigliamo qui, a mano, pochi litri alla volta. Se passi, puoi sentirli tutti sulla pelle e
            portare via una cartina.
          </p>
        </div>
        <ul className="orari">
          {BOTTEGA.orari.map((o) => (
            <li key={o.giorni}>
              <span>{o.giorni}</span>
              <span>{o.ore}</span>
            </li>
          ))}
        </ul>
        <p className="testo" style={{ marginTop: "1.2rem" }}>
          {BOTTEGA.via}, {BOTTEGA.citta} · <a href={`mailto:${BOTTEGA.email}`}>{BOTTEGA.email}</a>
        </p>
        <div className="azioni" style={{ justifyContent: "flex-start" }}>
          <Vai href="/prova" className="tasto">
            <span>Prenota una prova in bottega</span>
            <span>30 min, gratis</span>
          </Vai>
        </div>
      </section>

      <Colophon />
    </main>
  );
}
