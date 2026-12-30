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
  type IdCategoria,
  type Prodotto,
} from "@/lib/negozio";
import { IconaFreccia, IconaTelefono } from "../Icone";
import { Insegna } from "../Insegna";
import { Aggiungi } from "./Aggiungi";
import { Prezzo } from "./Card";
import { Confezione } from "./Confezione";

const scontoMassimo = Math.max(...OFFERTE.map(sconto));
/** "Via San Rocco 18" senza andare a capo a metà. */
const VIA = FARMACIA.via.replace(/ /g, "\u00a0");

/** Foto vera senza sfondo. Le misure servono al browser per tenere il posto. */
function Ritaglio({
  src,
  w,
  h,
  alt,
  className = "",
  subito = false,
  steso = false,
  posa,
}: {
  src: string;
  w: number;
  h: number;
  alt: string;
  className?: string;
  subito?: boolean;
  /** Oggetto steso (erbe): ombra sotto tutta la forma invece dell'ellisse a terra. */
  steso?: boolean;
  posa?: string;
}) {
  return (
    <div className={`ritaglio${steso ? " ritaglio-steso" : ""} ${className}`} data-posa={posa}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/ritagli/${src}.webp`}
        width={w}
        height={h}
        alt={alt}
        loading={subito ? "eager" : "lazy"}
        fetchPriority={subito ? "high" : undefined}
        decoding="async"
      />
      {!steso && <span className="ritaglio-ombra" aria-hidden />}
    </div>
  );
}

/* ---------- 1. Apertura ---------- */

export function Apertura() {
  return (
    <section className="apertura" aria-labelledby="titolo-apertura">
      <div className="apertura-dentro">
        <div className="apertura-testo">
          <h1 id="titolo-apertura">
            <span>Farmacia</span> <span>Bovone</span>
          </h1>
          <p className="apertura-sotto">
            In {VIA} ad Alessandria. Ordini online, ritiro gratis in 2 ore.
          </p>
          <form action="/negozio" role="search" className="cerca-grande">
            <label htmlFor="cerca-grande">Cosa ti serve?</label>
            <input
              id="cerca-grande"
              name="q"
              type="search"
              placeholder="Vitamina C, termometro…"
              autoComplete="off"
              enterKeyHint="search"
            />
            <button type="submit" className="btn btn-primo">
              Cerca
            </button>
          </form>
          <ul className="scorciatoie" aria-label="Reparti">
            <li>
              <Link href="/negozio?cat=offerte" className="scorciatoia-offerte">
                Offerte fino al −{scontoMassimo}%
              </Link>
            </li>
            {CATEGORIE.map((c) => (
              <li key={c.id}>
                <Link href={`/negozio?cat=${c.id}`}>{c.nome}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="apertura-banco">
          <Insegna />
          <Ritaglio
            src="gruppo"
            w={1400}
            h={1178}
            alt="Sul banco: un flacone ambrato con contagocce, un vasetto e un tubo bianchi, una scatola, uno spray verde e un rametto di menta"
            className="apertura-gruppo"
            subito
          />
          <Ritaglio src="camomilla" w={1275} h={1299} alt="" className="apertura-camomilla" steso subito />
        </div>
      </div>
    </section>
  );
}

/* ---------- 2. Reparti come scaffale ---------- */

type Blocco = { id: IdCategoria | "offerte"; fondo: string; stile?: string; l: number; h: number; hd: number; largo?: boolean };

// Tre ripiani, scatole di misure diverse. `l` è la larghezza sul computer, `h` e `hd` le altezze.
const RIPIANI: Blocco[][] = [
  [
    { id: "offerte", fondo: "var(--limone)", l: 1.5, h: 170, hd: 310, largo: true },
    { id: "gola", fondo: "var(--cielo)", l: 1.15, h: 210, hd: 250 },
    { id: "integratori", fondo: "var(--bianco)", stile: "blocco-linea", l: 1, h: 180, hd: 290 },
  ],
  [
    { id: "viso", fondo: "var(--rosa)", l: 1.2, h: 200, hd: 270 },
    { id: "capelli", fondo: "var(--nebbia)", l: 0.9, h: 170, hd: 220 },
    { id: "bimbo", fondo: "var(--limone-2)", l: 1.1, h: 180, hd: 250 },
    { id: "igiene", fondo: "var(--cielo)", l: 0.95, h: 210, hd: 300 },
  ],
];
const ULTIMO: Blocco = { id: "sanitari", fondo: "var(--verde-scuro)", stile: "blocco-scuro", l: 1, h: 170, hd: 230, largo: true };

function BloccoReparto({ b }: { b: Blocco }) {
  const stile = { "--fondo": b.fondo, "--h": `${b.h}px`, "--hd": `${b.hd}px` } as React.CSSProperties;
  if (b.id === "offerte") {
    return (
      <li className={b.largo ? "largo" : undefined} style={{ "--l": b.l } as React.CSSProperties}>
        <Link href="/negozio?cat=offerte" className="blocco" style={stile}>
          <span className="blocco-nome">Offerte della settimana</span>
          <span className="blocco-sconto" aria-hidden>
            −{scontoMassimo}%
          </span>
        </Link>
        <span className="mensola">
          {OFFERTE.length} prodotti scontati, fino al −{scontoMassimo}%
        </span>
      </li>
    );
  }
  const c = CATEGORIE.find((x) => x.id === b.id)!;
  const elenco = perCategoria(c.id);
  const primo = elenco[0];
  const minimo = Math.min(...elenco.map((p) => p.prezzo));
  return (
    <li className={b.largo ? "largo" : undefined} style={{ "--l": b.l } as React.CSSProperties}>
      <Link href={`/negozio?cat=${c.id}`} className={`blocco${b.stile ? ` ${b.stile}` : ""}`} style={stile}>
        <span className="blocco-nome">{c.nome}</span>
        <span className="blocco-breve">{c.breve}</span>
        <Confezione forma={primo.forma} colore={coloreDi(primo)} etichetta={primo.etichetta} />
      </Link>
      <span className="mensola">
        {elenco.length} prodotti, da {euro(minimo)}
      </span>
    </li>
  );
}

export function Reparti() {
  return (
    <section className="reparti-scaffale" aria-labelledby="titolo-reparti">
      <div className="dentro">
        <div className="reparti-testa">
          <div>
            <h2 id="titolo-reparti" className="titolo-sezione">
              Reparti
            </h2>
            <p className="sotto-sezione">Sette reparti, più le offerte della settimana.</p>
          </div>
        </div>
        {RIPIANI.map((r, i) => (
          <ul className="ripiano" key={i}>
            {r.map((b) => (
              <BloccoReparto key={b.id} b={b} />
            ))}
            {i === RIPIANI.length - 1 && <BloccoReparto b={ULTIMO} />}
          </ul>
        ))}
      </div>
    </section>
  );
}

/* ---------- Righe prodotto (offerte e classici) ---------- */

function RigaProdotto({ p }: { p: Prodotto }) {
  return (
    <li className="riga-prodotto">
      <Confezione forma={p.forma} colore={coloreDi(p)} etichetta={p.etichetta} />
      <p className="riga-prodotto-nome">
        <Link href={`/prodotto/${p.slug}`}>{p.nome}</Link>
        <span>{p.formato}</span>
      </p>
      <Prezzo p={p} />
      <Aggiungi slug={p.slug} nome={p.nome} />
    </li>
  );
}

/* ---------- 3. Offerte della settimana ---------- */

export function Offerte() {
  const grande = prodotto("crema-mani-riparatrice")!;
  const altre = OFFERTE.filter((p) => p.slug !== grande.slug)
    .sort((a, b) => sconto(b) - sconto(a))
    .slice(0, 5);
  return (
    <section className="offerte" aria-labelledby="titolo-offerte">
      <div className="dentro">
        <h2 id="titolo-offerte" className="titolo-sezione">
          Offerte della settimana
        </h2>
        <p className="sotto-sezione">I prezzi sono già scontati.</p>
        <div className="offerte-griglia">
          <article className="offerta-grande">
            <div className="offerta-foto">
              <Ritaglio
                src="crema"
                w={1213}
                h={1169}
                alt="Un vasetto e un tubo di crema bianchi, senza etichetta"
                posa="giu"
              />
              <p className="cartellino" data-cartellino>
                <span className="sr-only">Prezzo: </span>
                <strong>{euro(grande.prezzo)}</strong>
                <s>
                  <span className="sr-only">invece di </span>
                  {euro(grande.pieno!)}
                </s>
                <em>−{sconto(grande)}%</em>
              </p>
            </div>
            <h3 className="offerta-nome">
              <Link href={`/prodotto/${grande.slug}`}>{grande.nome}</Link>
            </h3>
            <p className="offerta-testo">
              {grande.formato}. {grande.descrizione}
            </p>
            <div className="offerta-azione">
              <Aggiungi slug={grande.slug} nome={grande.nome} grande />
            </div>
          </article>
          <div>
            <ul className="righe-prodotto">
              {altre.map((p) => (
                <RigaProdotto key={p.slug} p={p} />
              ))}
            </ul>
            <Link href="/negozio?cat=offerte" className="link-freccia offerte-tutte">
              Tutte le {OFFERTE.length} offerte <IconaFreccia size={20} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 4. Ritiro in 2 ore ---------- */

export function Ritiro() {
  return (
    <section className="ritiro" aria-labelledby="titolo-ritiro">
      <div className="dentro ritiro-griglia">
        <div className="ritiro-testo">
          <h2 id="titolo-ritiro" className="titolo-sezione">
            Ritiro in 2 ore
          </h2>
          <ol className="ritiro-passi">
            <li>
              <h3>Ordini dal sito</h3>
              <p>Scegli il ritiro in farmacia: è gratis e non ti chiediamo i dati della carta.</p>
            </li>
            <li>
              <h3>Ti arriva un SMS</h3>
              <p>Dopo 2 ore, nei nostri orari, l’ordine è pronto al banco.</p>
            </li>
            <li>
              <h3>Dici il nome e paghi lì</h3>
              <p>Carta, bancomat o contanti. Lo teniamo da parte per 7 giorni.</p>
            </li>
          </ol>
          <p className="ritiro-casa">
            Preferisci a casa? Arriva in {SPEDIZIONE.giorni}: {euro(SPEDIZIONE.costo)}, gratis da{" "}
            {euro(SPEDIZIONE.gratisDa)}.
          </p>
          <Link href="/negozio" className="btn btn-scuro ritiro-azione">
            Vai al negozio
          </Link>
        </div>
        <Ritaglio
          src="sacchetto"
          w={893}
          h={1400}
          alt="Sacchetto di carta bianco con due scatole e un flacone ambrato che spuntano"
          className="ritiro-foto"
          posa="giu"
        />
      </div>
    </section>
  );
}

/* ---------- 6. Classici del banco ---------- */

export function Classici() {
  return (
    <section className="classici" aria-labelledby="titolo-classici">
      <div className="dentro">
        <div className="classici-testa">
          <div>
            <h2 id="titolo-classici" className="titolo-sezione">
              I più richiesti
            </h2>
            <p className="sotto-sezione">I prodotti che ci chiedono di più, tutto l’anno.</p>
          </div>
          <Ritaglio
            src="flacone"
            w={456}
            h={1400}
            alt="Flacone di vetro ambrato con contagocce nero, senza etichetta"
            className="classici-flacone"
            posa="giu"
          />
        </div>
        <ul className="righe-prodotto">
          {PIU_SCELTI.map((p) => (
            <RigaProdotto key={p.slug} p={p} />
          ))}
        </ul>
        <Link href="/negozio" className="link-freccia classici-tutto">
          Tutto il negozio <IconaFreccia size={20} />
        </Link>
      </div>
    </section>
  );
}

/* ---------- 7. Il farmacista risponde ---------- */

export function Farmacista() {
  return (
    <section className="farmacista" aria-labelledby="titolo-farmacista">
      <Ritaglio src="menta" w={1149} h={1338} alt="" className="farmacista-menta" steso posa="scivola" />
      <div className="dentro farmacista-griglia">
        <div className="farmacista-testo">
          <h2 id="titolo-farmacista" className="titolo-sezione">
            I farmacisti
          </h2>
          <p>
            Al telefono risponde un farmacista, non un centralino. Ti diciamo cosa serve davvero, e spesso cosa puoi
            lasciare sullo scaffale.
          </p>
          <a href={`tel:${FARMACIA.telefono.replace(/\s/g, "")}`} className="btn btn-limone farmacista-numero">
            <IconaTelefono size={26} /> Chiama lo {FARMACIA.telefono}
          </a>
        </div>
        <ul className="squadra" aria-label="Chi risponde">
          {TEAM.map((t) => (
            <li key={t.nome}>
              <h3>{t.nome}</h3>
              <p className="squadra-ruolo">{t.ruolo}</p>
              <p className="squadra-segue">{t.segue}</p>
              <p className="squadra-quando">{t.quando}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
