"use client";
import Link from "next/link";
import Image, { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import { COLLEZIONE, euro, type Capo } from "@data/collezione";
import { MAISON } from "@data/maison";
import { NATALE, FILTRI, type FiltroId } from "@data/natale";
import { foto, fotoCapo } from "@/lib/foto";
import { Freccia } from "@/components/Freccia";
import { Badge } from "@/components/guscio/Badge";
import { Lookbook } from "./Lookbook";
import "./home.css";

const passa: Record<FiltroId, (c: Capo) => boolean> = {
  tutto: () => true,
  lei: (c) => c.genere === "donna",
  lui: (c) => c.genere === "uomo",
  maglia: (c) => c.genere === "maglia",
  pelle: (c) => c.genere === "borsa",
  sotto1500: (c) => c.prezzo < 1500,
};

/** Foto con dissolvenza all'ingresso: nessuna libreria, solo IntersectionObserver e una transizione CSS. */
function useEntra() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>("[data-entra]");
    const io = new IntersectionObserver(
      (voci) => {
        voci.forEach((v) => {
          if (v.isIntersecting) {
            v.target.classList.add("dentro");
            io.unobserve(v.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
}

function Hero() {
  const d = foto("foto/natale-hero");
  const m = foto("foto/natale-hero-m");
  const comune = { alt: NATALE.hero.alt, quality: 80, priority: true } as const;
  const { props: pd } = getImageProps({ ...comune, src: d.src, width: d.width, height: d.height, sizes: "100vw" });
  const { props: pm } = getImageProps({ ...comune, src: m.src, width: m.width, height: m.height, sizes: "100vw" });
  return (
    <section className="h-hero" aria-labelledby="h-hero-titolo">
      <picture>
        <source media="(max-width: 760px)" srcSet={pm.srcSet} sizes="100vw" />
        {/* eslint-disable-next-line jsx-a11y/alt-text */}
        <img {...pd} className="h-hero-foto" />
      </picture>
      <div className="h-hero-velo" aria-hidden="true" />
      <div className="h-hero-testo">
        <p className="etichetta">{NATALE.hero.occhiello}</p>
        <h1 id="h-hero-titolo" className="h-hero-titolo">
          {NATALE.hero.titolo}
        </h1>
        <p className="h-hero-sotto">{NATALE.hero.sottotitolo}</p>
        <p className="h-hero-stagione">{NATALE.hero.stagione}</p>
        <div className="h-azioni">
          <a href="#regali" className="h-bottone h-bottone-chiaro">
            {NATALE.hero.cta}
          </a>
          <Link href="/su-appuntamento" className="h-bottone h-bottone-vuoto">
            Prenotate lo shopping privato
          </Link>
        </div>
      </div>
    </section>
  );
}

function Scheda({ c, i }: { c: Capo; i: number }) {
  const f = fotoCapo(c.slug, "fronte");
  const s = fotoCapo(c.slug, "spalle");
  return (
    <li className="h-capo">
      <Link href={`/capi/${c.slug}`} className="h-capo-link">
        <div className="h-capo-foto">
          <Image src={f.src} width={f.width} height={f.height} alt={`${c.nome}, ${c.colore.toLowerCase()}: ${c.soggetto}`} sizes="(max-width: 760px) 50vw, 25vw" quality={80} priority={i < 4} placeholder="blur" blurDataURL={f.blurDataURL} />
          <Image src={s.src} width={s.width} height={s.height} alt="" aria-hidden="true" sizes="(max-width: 760px) 50vw, 25vw" quality={80} className="h-capo-retro" />
        </div>
        <div className="h-capo-testo">
          <span className="h-capo-nome">{c.nome}</span>
          <span className="h-capo-riga">{c.categoria} · {c.colore}</span>
          <span className="h-capo-prezzo">{euro(c.prezzo)}</span>
        </div>
      </Link>
    </li>
  );
}

export function Home() {
  const [filtro, setFiltro] = useState<FiltroId>("tutto");
  const griglia = useRef<HTMLElement>(null);
  useEntra();

  const scegli = (f: FiltroId) => {
    setFiltro(f);
    griglia.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };
  const capi = COLLEZIONE.filter(passa[filtro]);

  return (
    <main className="home">
      <Hero />

      {/* idee regalo, su fondo rosso */}
      <section id="regali" className="h-rosso" aria-labelledby="h-regali-titolo">
        <div className="h-testata">
          <p className="etichetta">Idee regalo</p>
          <h2 id="h-regali-titolo" className="h-titolo">{NATALE.regali.titolo}</h2>
          <p className="h-sotto">{NATALE.regali.testo}</p>
        </div>
        <ul className="h-tessere">
          {NATALE.regali.tessere.map((t) => {
            const f = foto(t.img);
            return (
              <li key={t.filtro}>
                <button type="button" className="h-tessera" onClick={() => scegli(t.filtro)} data-entra>
                  <span className="h-tessera-foto">
                    <Image src={f.src} width={f.width} height={f.height} alt={t.alt} sizes="(max-width: 760px) 50vw, 25vw" quality={80} placeholder="blur" blurDataURL={f.blurDataURL} />
                  </span>
                  <span className="h-tessera-nome">{t.nome}</span>
                  <span className="h-tessera-nota">{t.nota}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <Lookbook />

      {/* la collezione */}
      <section id="collezione" ref={griglia} className="h-collezione" aria-labelledby="h-coll-titolo">
        <div className="h-coll-alto">
          <h2 id="h-coll-titolo" className="h-titolo">La collezione</h2>
          <div className="h-filtri" role="group" aria-label="Filtra la collezione">
            {FILTRI.map((f) => (
              <button key={f.id} type="button" aria-pressed={filtro === f.id} onClick={() => setFiltro(f.id)}>
                {f.nome}
              </button>
            ))}
          </div>
        </div>
        <p className="h-conta" aria-live="polite">
          {capi.length} {capi.length === 1 ? "capo" : "capi"}
        </p>
        <ul className="h-griglia">
          {capi.map((c, i) => (
            <Scheda key={c.slug} c={c} i={i} />
          ))}
        </ul>
      </section>

      {/* due campagne affiancate */}
      <section className="h-coppia" aria-label="Campagna di Natale">
        {NATALE.coppia.map((p) => {
          const f = foto(p.img);
          return (
            <button key={p.filtro} type="button" className="h-coppia-voce" onClick={() => scegli(p.filtro)} data-entra>
              <Image src={f.src} width={f.width} height={f.height} alt={p.alt} sizes="(max-width: 760px) 100vw, 50vw" quality={80} placeholder="blur" blurDataURL={f.blurDataURL} />
              <span className="h-coppia-testo">
                <span className="h-coppia-titolo">{p.titolo}</span>
                <span className="h-link">Scoprite <Freccia /></span>
              </span>
            </button>
          );
        })}
      </section>

      {/* la confezione regalo */}
      <section className="h-confezione" aria-labelledby="h-conf-titolo">
        <div className="h-confezione-foto" data-entra>
          <Image src={foto("foto/natale-fiocco").src} width={2400} height={1350} alt={NATALE.confezione.alt} sizes="(max-width: 760px) 100vw, 58vw" quality={80} placeholder="blur" blurDataURL={foto("foto/natale-fiocco").blurDataURL} />
        </div>
        <div className="h-confezione-testo">
          <p className="etichetta">Il regalo, già pronto</p>
          <h2 id="h-conf-titolo" className="h-titolo">{NATALE.confezione.titolo}</h2>
          <ul className="h-servizi">
            {NATALE.confezione.servizi.map((s) => (
              <li key={s.titolo}>
                <span className="h-servizio-titolo">{s.titolo}</span>
                <span className="h-servizio-testo">{s.testo}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* la boutique a dicembre */}
      <section id="boutique" className="h-vetrina" aria-labelledby="h-vetrina-titolo">
        <Image src={foto("foto/natale-vetrina").src} width={2400} height={1350} alt={NATALE.vetrina.alt} sizes="100vw" quality={80} placeholder="blur" blurDataURL={foto("foto/natale-vetrina").blurDataURL} className="h-vetrina-foto" />
        <div className="h-vetrina-velo" aria-hidden="true" />
        <div className="h-vetrina-testo">
          <p className="etichetta">{MAISON.via} · {MAISON.citta}</p>
          <h2 id="h-vetrina-titolo" className="h-titolo">{NATALE.vetrina.titolo}</h2>
          <p className="h-sotto">{NATALE.vetrina.testo}</p>
          <div className="h-azioni">
            <Link href="/su-appuntamento" className="h-bottone h-bottone-chiaro">
              Prenotate un appuntamento
            </Link>
            <a className="h-bottone h-bottone-vuoto" href={MAISON.whatsapp(`Buongiorno ${MAISON.consulente}, vorrei un consiglio per un regalo di Natale.`)} target="_blank" rel="noreferrer">
              Scrivete a {MAISON.consulente} su WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* shopping privato */}
      <section className="h-privato" aria-labelledby="h-priv-titolo">
        <div className="h-privato-testo">
          <p className="etichetta">Su appuntamento</p>
          <h2 id="h-priv-titolo" className="h-titolo">{NATALE.privato.titolo}</h2>
          <p className="h-sotto">{NATALE.privato.testo}</p>
          <Link href="/su-appuntamento" className="h-bottone h-bottone-rosso">
            Scegliete giorno e ora
          </Link>
        </div>
        <div className="h-privato-foto" data-entra>
          <Image src={foto("foto/natale-salotto").src} width={2400} height={1350} alt={NATALE.privato.alt} sizes="(max-width: 760px) 100vw, 58vw" quality={80} placeholder="blur" blurDataURL={foto("foto/natale-salotto").blurDataURL} />
        </div>
      </section>

      <footer className="h-piede">
        <p className="h-piede-marchio">GRUCCIA</p>
        <div className="h-piede-colonne">
          <div>
            <p className="etichetta">Boutique</p>
            <p>
              {MAISON.via}, {MAISON.cap} {MAISON.citta}
            </p>
            {MAISON.orari.map((o) => (
              <p key={o.giorni}>
                {o.giorni}: {o.ore}
              </p>
            ))}
          </div>
          <div>
            <p className="etichetta">Servizi</p>
            <p><Link href="/su-appuntamento">Shopping privato e sartoria</Link></p>
            <p><a href="#regali">Idee regalo</a></p>
            <p><a href="#collezione">La collezione</a></p>
          </div>
          <div>
            <p className="etichetta">Contatti</p>
            <p>{MAISON.telefono}</p>
            <p>{MAISON.email}</p>
          </div>
        </div>
        <Badge inLinea />
        <p className="h-piede-nota">
          {MAISON.disclaimer} {MAISON.notaDemo}
        </p>
      </footer>
    </main>
  );
}
