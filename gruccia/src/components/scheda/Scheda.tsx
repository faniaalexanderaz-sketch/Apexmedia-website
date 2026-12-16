"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LABORATORI, euro, tabellaMisure, trovaCapo, type Capo } from "@data/collezione";
import { MAISON } from "@data/maison";
import { foto, fotoCapo, VISTE, NOME_VISTA } from "@/lib/foto";
import { negozio, useNegozio, MAX_PROVA } from "@/lib/borsa";
import { useLenis } from "@/lib/lenis";
import { registra, gsap, SplitText, ScrollTrigger, ridotto, telefono } from "@/lib/moto";
import { srcset } from "@/components/specchio/Specchio";
import { Freccia } from "@/components/Freccia";
import { Badge } from "@/components/guscio/Badge";
import { TrovaTaglia } from "./TrovaTaglia";
import "./scheda.css";

/** Dove guardare da vicino quando non c'è la macro dedicata: [vista, x%, y%, ingrandimento]. */
type Fuoco = [(typeof VISTE)[number], number, number, number];
function fuochi(c: Capo): Fuoco[] {
  if (c.genere === "borsa") return [["fronte", 50, 62, 2.2], ["profilo", 52, 55, 2.1], ["fronte", 50, 40, 2.3]];
  if (c.categoria === "Sartoriale uomo" && c.slug.startsWith("pantalone")) return [["fronte", 50, 55, 2.3], ["spalle", 50, 24, 2.2], ["fronte", 50, 18, 2.4]];
  if (c.slug.startsWith("pantalone") || c.slug.startsWith("gonna")) return [["fronte", 50, 55, 2.3], ["spalle", 50, 26, 2.2], ["fronte", 50, 20, 2.4]];
  return [["fronte", 42, 58, 2.3], ["spalle", 50, 24, 2.2], ["fronte", 50, 42, 2.4]];
}

export function Scheda({ slug, dopo }: { slug: string; dopo: string }) {
  const c = trovaCapo(slug)!;
  const d = trovaCapo(dopo)!;
  const lab = LABORATORI[c.lab];
  const stato = useNegozio();
  const unica = c.taglie.length === 1;
  const [taglia, setTaglia] = useState<string | null>(unica ? c.taglie[0] : null);
  const [avviso, setAvviso] = useState<{ testo: string; prova?: boolean } | null>(null);
  const [vista, setVista] = useState(1);
  const radice = useRef<HTMLElement>(null);
  const cta = useRef<HTMLButtonElement>(null);
  const [ctaFuori, setCtaFuori] = useState(false);
  const tabella = tabellaMisure(c);
  const riga = taglia ? tabella.find((t) => t.taglia === taglia) : null;
  const inProva = stato.prova.some((r) => r.slug === c.slug);
  useLenis();

  // ---------- ingresso: le ante, chiuse nello specchio, si riaprono qui ----------
  useEffect(() => {
    registra();
    const el = radice.current!;
    if (ridotto()) return;
    const ctx = gsap.context(() => {
      const ante = el.querySelectorAll<HTMLElement>(".trittico .anta");
      const tl = gsap.timeline({ defaults: { ease: "sipario" } });
      if (!telefono()) {
        tl.fromTo(ante[0], { rotateY: 178 }, { rotateY: 4, duration: 1.3 }, 0.05);
        tl.fromTo(ante[2], { rotateY: -178 }, { rotateY: -4, duration: 1.3 }, 0.15);
        tl.fromTo(ante[1].querySelector("img"), { scale: 1.06 }, { scale: 1, duration: 1.6 }, 0);
      } else {
        tl.fromTo(el.querySelector(".trittico"), { clipPath: "inset(0% 50% 0% 50%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut", clearProps: "clipPath" }, 0);
      }
      // il nome: lettera per lettera, la spaziatura si stringe
      const nome = el.querySelector<HTMLElement>(".scheda-nome");
      if (nome) {
        const split = new SplitText(nome, { type: "chars,words", charsClass: "lettera" });
        tl.fromTo(nome, { letterSpacing: "0.16em" }, { letterSpacing: "-0.012em", duration: 1.6, ease: "expo.out" }, 0.35);
        tl.fromTo(split.chars, { opacity: 0 }, { opacity: 1, duration: 1, ease: "power2.out", stagger: 0.028 }, 0.35);
      }
      tl.fromTo(el.querySelectorAll(".scheda-testo > *:not(.scheda-nome)"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.05 }, 0.7);

      // dettagli: si aprono dal centro, come due ante
      el.querySelectorAll<HTMLElement>(".dettaglio-foto").forEach((f, i) => {
        gsap.fromTo(
          f,
          { clipPath: "inset(0% 50% 0% 50%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut", delay: (i % 3) * 0.12, scrollTrigger: { trigger: f, start: "top 82%", once: true } },
        );
        gsap.fromTo(f.querySelector("img"), { scale: 1.12 }, { scale: 1, duration: 1.8, ease: "sipario", delay: (i % 3) * 0.12, scrollTrigger: { trigger: f, start: "top 82%", once: true } });
      });
      const prossimo = el.querySelector<HTMLElement>(".prossimo-nome");
      if (prossimo) {
        gsap.fromTo(prossimo, { letterSpacing: "0.12em" }, { letterSpacing: "-0.02em", ease: "none", scrollTrigger: { trigger: prossimo, start: "top bottom", end: "bottom 70%", scrub: 0.8 } });
      }
    }, el);
    const t = setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => {
      clearTimeout(t);
      ctx.revert();
    };
  }, []);

  // ---------- telefono: la fascia resta in basso quando quella vera esce di vista ----------
  useEffect(() => {
    const b = cta.current;
    if (!b) return;
    const io = new IntersectionObserver(([e]) => setCtaFuori(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(b);
    return () => io.disconnect();
  }, []);

  const scegli = (t: string) => {
    setTaglia(t);
    setAvviso(null);
  };
  const aggiungi = () => {
    if (!taglia) {
      setAvviso({ testo: "Scegliete prima la taglia." });
      radice.current?.querySelector<HTMLButtonElement>(".taglie button")?.focus();
      return;
    }
    negozio.aggiungi(c.slug, taglia);
    setAvviso(null);
  };
  const prova = () => {
    if (!taglia) {
      setAvviso({ testo: "Scegliete la taglia da provare." });
      radice.current?.querySelector<HTMLButtonElement>(".taglie button")?.focus();
      return;
    }
    const ok = negozio.prova(c.slug, taglia);
    setAvviso(
      ok
        ? { testo: `Tenuto da parte in taglia ${taglia}. Capi in prova: ${Math.min(MAX_PROVA, stato.prova.length + (inProva ? 0 : 1))} di ${MAX_PROVA}.`, prova: true }
        : { testo: `Avete già ${MAX_PROVA} capi in prova: toglietene uno per aggiungere questo.`, prova: true },
    );
  };

  const fronte = fotoCapo(c.slug, "fronte");
  const tessuto = c.macro ? foto(`foto/macro-${c.slug}`) : fronte;
  const fz = fuochi(c);
  const wa = MAISON.whatsapp(`Buongiorno ${MAISON.consulente}, vorrei un consiglio sul ${c.nome}${taglia ? ` in taglia ${taglia}` : ""}.`);

  return (
    <main className="scheda" ref={radice}>
      <div className="scheda-alto">
        {/* il trittico: profilo, davanti, spalle */}
        <div className="trittico-box">
          <div className="trittico" data-vista={vista}>
            {VISTE.map((v, a) => {
              const f = fotoCapo(c.slug, v);
              return (
                <figure key={v} className="anta" data-a={a}>
                  <div className="cornice">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={f.src}
                      srcSet={srcset(f.src, f.width)}
                      sizes="(max-width: 760px) 100vw, 20vw"
                      width={f.width}
                      height={f.height}
                      alt={`${c.nome}, ${NOME_VISTA[v].toLowerCase()}: ${c.soggetto}`}
                      fetchPriority={a === 1 ? "high" : "auto"}
                      style={{ backgroundImage: `url(${f.blurDataURL})` }}
                      draggable={false}
                    />
                  </div>
                  <figcaption className="etichetta secondario">{NOME_VISTA[v]}</figcaption>
                </figure>
              );
            })}
          </div>
          <div className="viste-scheda" role="tablist" aria-label="Angolazione">
            {VISTE.map((v, i) => (
              <button key={v} type="button" role="tab" aria-selected={vista === i} className={`azione${vista === i ? " sottolineata" : ""}`} onClick={() => setVista(i)}>
                {NOME_VISTA[v]}
              </button>
            ))}
          </div>
        </div>

        {/* il testo: stretto, con molto spazio intorno */}
        <div className="scheda-testo">
          <p className="etichetta secondario">
            {c.categoria} · {c.colore}
          </p>
          <h1 className="scheda-nome t-l">{c.nome}</h1>
          <p className="scheda-prezzo num">{euro(c.prezzo)}</p>
          <p className="corpo">{c.descrizione[0]}</p>

          <div className="scheda-scelta">
            <div className="riga-scelta">
              <span className="etichetta">Colore</span>
              <span className="tessera" style={{ backgroundImage: `url(${tessuto.src})`, backgroundSize: c.macro ? "cover" : "900% auto", backgroundPosition: c.macro ? "50% 50%" : "50% 58%" }} aria-hidden="true" />
              <span className="piccolo">{c.colore}</span>
            </div>

            {!unica && (
              <div className="riga-scelta riga-taglie">
                <span className="etichetta" id="tg">
                  Taglia
                </span>
                <div className="taglie" role="group" aria-labelledby="tg">
                  {c.taglie.map((t) => (
                    <button key={t} type="button" aria-pressed={taglia === t} className={taglia === t ? "scelta-taglia" : undefined} onClick={() => scegli(t)}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {unica && <p className="piccolo secondario">Taglia unica. {c.vestibilita}</p>}
            {riga && !unica && (
              <p className="piccolo secondario num misure-riga">
                Taglia {riga.taglia}: {c.misure.map((m, i) => `${m.nome.toLowerCase()} ${String(riga.valori[i]).replace(".", ",")} cm`).join(" · ")}
              </p>
            )}
            {!unica && <TrovaTaglia capo={c} scegli={scegli} />}
          </div>

          <div className="scheda-azioni">
            <button ref={cta} type="button" className="fascia" onClick={aggiungi}>
              <span>Aggiungi alla borsa</span>
              <span className="num">{euro(c.prezzo)}</span>
            </button>
            <button type="button" className="azione" onClick={prova}>
              {inProva ? "Cambia la taglia in prova" : "Prenota la prova in boutique"}
            </button>
            <p className="avviso piccolo" role="status" aria-live="polite">
              {avviso?.testo}{" "}
              {avviso?.prova && (
                <Link href="/su-appuntamento?servizio=prova" className="azione sottolineata">
                  Fissate il giorno
                </Link>
              )}
            </p>
            <p className="piccolo secondario">Spedizione assicurata gratuita in 2–3 giorni. Resi entro 30 giorni. Confezione regalo con biglietto scritto a mano.</p>
            <a className="azione" href={wa} target="_blank" rel="noopener noreferrer">
              Chiedete a {MAISON.consulente} su WhatsApp <Freccia />
            </a>
          </div>

          <dl className="scheda-dati">
            <div>
              <dt className="etichetta">Tessuto</dt>
              <dd className="piccolo">
                {c.composizione}. {c.grammatura}. {c.tessuto}.
              </dd>
            </div>
            <div>
              <dt className="etichetta">Laboratorio</dt>
              <dd className="piccolo">
                {lab.nome}, {lab.citta}, dal {lab.dal}: {lab.cosa}.
              </dd>
            </div>
            <div>
              <dt className="etichetta">Vestibilità</dt>
              <dd className="piccolo">{c.vestibilita}</dd>
            </div>
            {c.descrizione[1] && (
              <div>
                <dt className="etichetta">Dettagli</dt>
                <dd className="piccolo">{c.descrizione.slice(1).join(" ")}</dd>
              </div>
            )}
            <div>
              <dt className="etichetta">Cura</dt>
              <dd className="piccolo">{c.cura.join(". ")}.</dd>
            </div>
          </dl>

          {!unica && (
            <details className="misure">
              <summary className="azione">Misure del capo, in piano</summary>
              <div className="misure-scorri">
                <table className="num">
                  <thead>
                    <tr>
                      <th scope="col">Taglia</th>
                      {c.misure.map((m) => (
                        <th key={m.nome} scope="col">
                          {m.nome}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tabella.map((t) => (
                      <tr key={t.taglia} className={t.taglia === taglia ? "scelta-riga" : undefined}>
                        <th scope="row">{t.taglia}</th>
                        {t.valori.map((v, i) => (
                          <td key={i}>{String(v).replace(".", ",")}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="piccolo secondario">Centimetri, capo disteso. La circonferenza è il doppio della misura in piano.</p>
            </details>
          )}

          <p className="disclaimer piccolo secondario">{MAISON.disclaimer}</p>
        </div>
      </div>

      {/* tre dettagli da vicino, a tutta larghezza */}
      <section className="dettagli" aria-label="Da vicino">
        {c.dettagli.map(([titolo, testo], i) => {
          const usaMacro = c.macro && i === 0;
          const [v, x, y, s] = fz[i];
          const f = usaMacro ? tessuto : fotoCapo(c.slug, v);
          return (
            <figure key={titolo} className="dettaglio">
              <div className="dettaglio-foto">
                <div className={usaMacro ? "zoom-box" : "zoom-box zoom"} style={usaMacro ? undefined : { transformOrigin: `${x}% ${y}%`, transform: `scale(${s})` }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={f.src}
                  alt={`${c.nome}, da vicino: ${titolo.toLowerCase()}`}
                  loading="lazy"
                  decoding="async"
                  width={f.width}
                  height={f.height}
                />
                </div>
              </div>
              <figcaption>
                <span className="etichetta">{titolo}</span>
                <span className="piccolo secondario">{testo}</span>
              </figcaption>
            </figure>
          );
        })}
      </section>

      <Link href={`/capi/${d.slug}`} className="prossimo" data-cursore="Guarda">
        <span className="etichetta secondario">Il capo successivo</span>
        <span className="prossimo-nome t-xxl">{d.nome}</span>
        <span className="prossimo-riga piccolo secondario">
          {d.riga} · <span className="num">{euro(d.prezzo)}</span> <Freccia />
        </span>
      </Link>

      <footer className="scheda-piede">
        <Link href="/#collezione" className="azione">
          <Freccia verso="sinistra" /> Torna allo specchio
        </Link>
        <p className="piccolo secondario">
          {MAISON.via}, {MAISON.citta} · {MAISON.notaDemo}
        </p>
        <Badge inLinea />
      </footer>

      <div className={`cta-fissa${ctaFuori ? " su" : ""}`} aria-hidden={!ctaFuori}>
        <button type="button" className="fascia" onClick={aggiungi} tabIndex={ctaFuori ? 0 : -1}>
          <span>{taglia ? `Aggiungi · taglia ${taglia}` : "Scegliete la taglia"}</span>
          <span className="num">{euro(c.prezzo)}</span>
        </button>
      </div>
    </main>
  );
}
