"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect } from "react";
import { COLLEZIONE, LABORATORI, trovaCapo, euro } from "@data/collezione";
import { MAISON, STORIA } from "@data/maison";
import { SERVIZI } from "@data/servizi";
import { BOUTIQUE, CAMPAGNA, DA_VICINO, FIGURE, MENSOLA, NOME, SCATOLA, STANGHE } from "@data/inverno";
import { foto } from "@/lib/foto";
import { Freccia } from "@/components/Freccia";
import { Badge } from "@/components/guscio/Badge";
import { Gancio } from "./Gancio";
import { Stanga } from "./Stanga";
import "./home.css";

const cappotti = COLLEZIONE.filter((c) => c.categoria === "Cappotti");
const daCappotti = Math.min(...cappotti.map((c) => c.prezzo));
const prezzi = COLLEZIONE.map((c) => c.prezzo);

/**
 * Ingresso "da passerella": quello che sta sotto la prima schermata entra di lato, una volta sola.
 * Lo stato finale è quello del CSS: è lo script a spostare fuori scena solo ciò che non si vede ancora,
 * così senza script la pagina resta tutta visibile.
 */
function usePasserella() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const els = [...document.querySelectorAll<HTMLElement>("[data-passa]")].filter((e) => e.getBoundingClientRect().top > window.innerHeight * 0.92);
    els.forEach((e) => e.classList.add("fuori"));
    const io = new IntersectionObserver(
      (voci) => {
        voci.forEach((v) => {
          if (v.isIntersecting) {
            v.target.classList.remove("fuori");
            io.unobserve(v.target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => {
      io.disconnect();
      els.forEach((e) => e.classList.remove("fuori"));
    };
  }, []);
}

function Figura({ chi, classe }: { chi: keyof typeof FIGURE; classe: string }) {
  const f = FIGURE[chi];
  const capo = trovaCapo(f.slug)!;
  return (
    <Link href={`/capi/${f.slug}`} className={`c-figura ${classe}`} style={{ aspectRatio: `${f.img.w} / ${f.img.h}` }} aria-label={`${capo.nome}, ${euro(capo.prezzo)}: apri la scheda`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="c-ombra" src={f.ombra} alt="" width={f.img.w} height={f.img.h} aria-hidden="true" />
      <Image className="c-corpo" src={f.img.src} width={f.img.w} height={f.img.h} alt={f.alt} sizes="(max-width: 899px) 58vw, 30vw" quality={80} priority />
      <span className="c-cartellino" aria-hidden="true">
        {capo.nome}
        <span>{euro(capo.prezzo)}</span>
      </span>
    </Link>
  );
}

function Campagna() {
  return (
    <section className="c-apre" aria-labelledby="c-nome">
      <h1 id="c-nome" className="c-nome">
        {CAMPAGNA.nome}
        <span className="sr">, boutique di lusso ad Alessandria</span>
      </h1>
      <div className="c-scena">
        <Figura chi="lui" classe="c-lui" />
        <Figura chi="lei" classe="c-lei" />
      </div>
      <div className="c-testo">
        <p className="c-riga">{CAMPAGNA.riga}</p>
        <p className="c-cosa">{CAMPAGNA.cosa}</p>
        <p className="c-prezzo">
          {CAMPAGNA.stagione} · cappotti da {euro(daCappotti)}
        </p>
        <a href="#collezione" className="bottone b-avorio">
          {CAMPAGNA.azione} <Freccia verso="giu" />
        </a>
      </div>
    </section>
  );
}

function Mensola() {
  const lab = LABORATORI[MENSOLA.lab[0] as keyof typeof LABORATORI];
  return (
    <section id={MENSOLA.id} className="mensola" aria-labelledby="m-titolo">
      <header className="m-testa">
        <h3 id="m-titolo" className="st-titolo">
          {MENSOLA.titolo}
        </h3>
        <p className="m-lab">
          {lab.nome}, {lab.citta}, dal {lab.dal}: {lab.cosa}.
        </p>
      </header>
      <ul className="m-borse">
        {MENSOLA.borse.map((b, i) => {
          const c = trovaCapo(b.slug)!;
          return (
            <li key={b.slug} className={`m-borsa m-borsa-${i + 1}`} data-passa>
              <Link href={`/capi/${c.slug}`} className="m-link">
                <span className="m-foto" style={{ aspectRatio: `${b.img.w} / ${b.img.h}` }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="m-ombra" src={b.ombra} alt="" width={b.img.w} height={b.img.h} loading="lazy" aria-hidden="true" />
                  <Image src={b.img.src} width={b.img.w} height={b.img.h} alt={`${c.nome}: ${c.soggetto}`} sizes="(max-width: 899px) 50vw, 26vw" quality={80} />
                </span>
                <span className="st-nome">{c.nome}</span>
                <span className="st-colore">{c.colore} · {c.riga.split(",")[0]}</span>
                <span className="st-prezzo">{euro(c.prezzo)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function DaVicino() {
  const c = trovaCapo(DA_VICINO.slug)!;
  const lab = LABORATORI[c.lab];
  const macro = foto(DA_VICINO.macro);
  const nome = c.nome.replace(/^Cappotto\s+/, "");
  return (
    <section className="vicino" aria-labelledby="v-titolo">
      <div className="st-asta" aria-hidden="true" />
      <h2 id="v-titolo" className="v-titolo">
        <span className="sr">Cappotto </span>
        {nome}
      </h2>
      <div className="v-capo" data-passa>
        <Gancio classe="gancio" />
        <Image src={DA_VICINO.img.src} width={DA_VICINO.img.w} height={DA_VICINO.img.h} alt={DA_VICINO.alt} sizes="(max-width: 899px) 62vw, 30vw" quality={80} />
      </div>
      <div className="v-testo">
        <p className="v-riga">{c.vestibilita}</p>
        <dl className="v-dati">
          <div>
            <dt>Tessuto</dt>
            <dd>
              {c.composizione}, {c.grammatura}. {c.dettagli[0][1]}
            </dd>
          </div>
          <div>
            <dt>{c.dettagli[1][0]}</dt>
            <dd>{c.dettagli[1][1]}</dd>
          </div>
          <div>
            <dt>Laboratorio</dt>
            <dd>
              {lab.nome}, {lab.citta}, dal {lab.dal}.
            </dd>
          </div>
        </dl>
        <Link href={`/capi/${c.slug}`} className="bottone b-rosso">
          {DA_VICINO.azione} · {euro(c.prezzo)} <Freccia />
        </Link>
      </div>
      <figure className="v-macro" data-passa>
        <Image src={macro.src} width={macro.width} height={macro.height} alt={DA_VICINO.macroAlt} sizes="(max-width: 899px) 44vw, 22vw" quality={80} placeholder="blur" blurDataURL={macro.blurDataURL} />
        <figcaption>
          {c.dettagli[2][0]}. {c.dettagli[2][1]}
        </figcaption>
      </figure>
    </section>
  );
}

function Nome() {
  const lab = Object.values(LABORATORI);
  return (
    <section id="laboratori" className="nome" aria-labelledby="n-titolo">
      <div className="n-alto">
        <div className="st-asta" aria-hidden="true" />
        <div className="n-gruccia" data-passa>
          <Image src={NOME.img.src} width={NOME.img.w} height={NOME.img.h} alt={NOME.alt} sizes="(max-width: 899px) 62vw, 34vw" quality={80} />
        </div>
        <h2 id="n-titolo" className="tit n-titolo">
          {NOME.titolo}
        </h2>
      </div>
      <ol className="n-storia">
        {STORIA.map((s) => (
          <li key={s.anno}>
            <span className="n-anno">{s.anno}</span>
            <span className="n-cosa">{s.titolo}</span>
            <span className="n-testo">{s.testo}</span>
          </li>
        ))}
      </ol>
      <div className="n-lab">
        <h3 className="st-titolo">{NOME.laboratori}</h3>
        <ul className="lab-lista">
          {lab.map((l) => (
            <li key={l.nome}>
              <span className="lab-nome">{l.nome}</span>
              <span className="lab-dove">
                {l.citta}, dal {l.dal}
              </span>
              <span className="lab-cosa">{l.cosa}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Scatola() {
  const fondo = foto("ritagli/scatola-fondo");
  const coperchio = foto("ritagli/scatola-coperchio");
  return (
    <section id="confezione" className="scat" aria-labelledby="sc-titolo">
      <div className="sc-foto" role="img" aria-label={SCATOLA.alt}>
        <Image className="sc-fondo" src={fondo.src} width={fondo.width} height={fondo.height} alt="" sizes="(max-width: 899px) 70vw, 34vw" quality={70} />
        <Image className="sc-coperchio" src={coperchio.src} width={coperchio.width} height={coperchio.height} alt="" sizes="(max-width: 899px) 70vw, 34vw" quality={70} />
      </div>
      <div className="sc-testo">
        <h2 id="sc-titolo" className="tit">
          {SCATOLA.titolo}
        </h2>
        <ul className="sc-voci">
          {SCATOLA.voci.map((v) => (
            <li key={v.titolo}>
              <span className="sc-voce">{v.titolo}</span>
              <span>{v.testo}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Boutique() {
  const f = foto(BOUTIQUE.foto);
  return (
    <section id="boutique" className="bout" aria-labelledby="b-titolo">
      <figure className="b-foto" data-passa>
        <Image src={f.src} width={f.width} height={f.height} alt={BOUTIQUE.alt} sizes="(max-width: 899px) 100vw, 40vw" quality={80} placeholder="blur" blurDataURL={f.blurDataURL} />
      </figure>
      <div className="b-testo">
        <h2 id="b-titolo" className="tit">
          {BOUTIQUE.titolo}
        </h2>
        <p className="b-riga">{BOUTIQUE.testo}</p>
        <ul className="b-servizi">
          {SERVIZI.map((s) => (
            <li key={s.id}>
              <span className="b-nome">{s.nome}</span>
              <span className="b-durata">{s.durata} min</span>
              <span className="b-prezzo">{s.prezzo}</span>
            </li>
          ))}
        </ul>
        <Link href="/su-appuntamento" className="bottone b-rosso">
          {BOUTIQUE.azione} <Freccia />
        </Link>
        <address className="b-dove">
          <span>
            {MAISON.via}, {MAISON.cap} {MAISON.citta}
          </span>
          {MAISON.orari.map((o) => (
            <span key={o.giorni}>
              {o.giorni}: {o.ore}
            </span>
          ))}
          <a className="b-scrivi" href={MAISON.whatsapp(`Buongiorno ${MAISON.consulente}, vorrei un consiglio su un capo della collezione.`)} target="_blank" rel="noreferrer">
            Scrivete a {MAISON.consulente} su WhatsApp
          </a>
        </address>
      </div>
    </section>
  );
}

export function Home() {
  usePasserella();
  return (
    <main className="home">
      <Campagna />

      <section id="collezione" className="coll" aria-labelledby="coll-titolo">
        <header className="coll-testa">
          <h2 id="coll-titolo" className="tit">
            La collezione
          </h2>
          <p className="coll-meta">
            {CAMPAGNA.stagione} · {COLLEZIONE.length}&nbsp;capi · da {euro(Math.min(...prezzi))} a {euro(Math.max(...prezzi))}
          </p>
          <p className="coll-come">I capi sono appesi qui sotto. Toccatene uno per vedere misure, taglie e chi l&apos;ha cucito.</p>
          <nav className="coll-salti" aria-label="Vai a una parte della collezione">
            {[...STANGHE, MENSOLA].map((s) => (
              <a key={s.id} href={`#${s.id}`}>
                {s.titolo}
              </a>
            ))}
          </nav>
        </header>
        {STANGHE.map((s, i) => (
          <Stanga key={s.id} s={s} specchio={i % 2 === 1} />
        ))}
        <Mensola />
      </section>

      <DaVicino />
      <Nome />
      <Scatola />
      <Boutique />

      <footer className="piede">
        <p className="piede-marchio">GRUCCIA</p>
        <div className="piede-colonne">
          <p>
            {MAISON.via}, {MAISON.cap} {MAISON.citta}
            <br />
            {MAISON.telefono} · {MAISON.email}
          </p>
          <p>
            <a href="#collezione">La collezione</a>
            <br />
            <a href="#laboratori">I laboratori</a>
            <br />
            <Link href="/su-appuntamento">Shopping privato e sartoria</Link>
          </p>
        </div>
        <Badge inLinea />
        <p className="piede-nota">
          {MAISON.disclaimer} {MAISON.notaDemo}
        </p>
      </footer>
    </main>
  );
}
