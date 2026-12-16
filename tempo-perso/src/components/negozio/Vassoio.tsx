"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { OROLOGI } from "@data/orologi";
import { euro } from "@/lib/carrello";
import { registra } from "@/lib/moto";
import "./negozio.css";

const ROMANI = ["I", "II", "III", "IV", "V"];

export function Vassoio() {
  const sezione = useRef<HTMLElement>(null);
  const binario = useRef<HTMLOListElement>(null);

  useEffect(() => {
    registra();
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      const b = binario.current!;
      const corsa = () => b.scrollWidth - innerWidth;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: sezione.current, start: "top top", end: () => "+=" + corsa(), pin: true, scrub: 0.8, invalidateOnRefresh: true },
      });
      tl.to(b, { x: () => -corsa(), ease: "none" });
      // ogni orologio ruota un poco mentre passa, il nome scorre più lento
      gsap.utils.toArray<HTMLElement>(".v-pezzo").forEach((el) => {
        const img = el.querySelector(".v-testa");
        const nome = el.querySelector(".v-nome-grande");
        gsap.fromTo(img, { rotate: 14, y: 30 }, { rotate: -10, y: -10, ease: "none", scrollTrigger: { trigger: el, containerAnimation: tl, start: "left right", end: "right left", scrub: true } });
        gsap.fromTo(nome, { xPercent: 18 }, { xPercent: -18, ease: "none", scrollTrigger: { trigger: el, containerAnimation: tl, start: "left right", end: "right left", scrub: true } });
      });
    });
    gsap.fromTo(".v-testata .maschera > span", { yPercent: 108 }, { yPercent: 0, duration: 1.1, ease: "tp.molla", stagger: 0.08, delay: 0.2 });
    return () => mm.revert();
  }, []);

  return (
    <main className="collezione">
      <header className="v-testata">
        <p className="mono ottone">La collezione · cinque orologi</p>
        <h1 className="t-xl">
          <span className="maschera"><span>Cinque nomi</span></span>{" "}
          <span className="maschera"><span>di qui.</span></span>
        </h1>
        <p className="corpo">
          Casse tornite a Lecco, movimenti svizzeri smontati, decorati e regolati uno per uno sul nostro banco ad Alessandria.
          Prezzi finali, IVA inclusa. Spedizione assicurata gratuita o ritiro in bottega.
        </p>
      </header>

      <section ref={sezione} className="v-sezione" aria-label="I cinque orologi">
        <ol ref={binario} className="v-binario">
          {OROLOGI.map((o, i) => (
            <li key={o.slug} className="v-pezzo">
              <Link href={`/orologi/${o.slug}`} className="v-link">
                <span className="v-nome-grande" aria-hidden="true">{o.nome}</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="v-testa" src={`/img/orologi/${o.slug}-fronte.webp`} srcSet={`/img/orologi/${o.slug}-fronte-m.webp 640w, /img/orologi/${o.slug}-fronte.webp 1400w`} sizes="(max-width: 899px) 70vw, 34vw" alt={`Tempo Perso ${o.nome}, quadrante ${o.quadrante.toLowerCase()}, ${euro(o.prezzo)}: apri la scheda`} loading={i < 2 ? "eager" : "lazy"} decoding="async" />
                <span className="v-ombra" aria-hidden="true" />
                <span className="v-scheda">
                  <span className="mono ottone">{ROMANI[i]} · {o.quadrante}</span>
                  <span className="v-nome t-m">{o.nome}</span>
                  <span className="corpo-s v-riga">{o.riga}</span>
                  <span className="mono acciaio">
                    {o.diametro} mm · {o.movimento.replace("Meccanico a ", "").replace("Meccanico ", "")} · {o.riserva} h
                  </span>
                  <span className="v-prezzo cifre">{euro(o.prezzo)}</span>
                </span>
              </Link>
            </li>
          ))}
          <li className="v-pezzo v-fine">
            <p className="t-m">Non trovi il tuo?</p>
            <p className="corpo-s">Ripariamo e revisioniamo orologi meccanici di qualsiasi marca, anche quelli del nonno.</p>
            <Link href="/revisione" className="corona-btn"><span className="tacche" /> Prenota una revisione</Link>
          </li>
        </ol>
      </section>

      <section className="v-confronto" aria-labelledby="confronto-t">
        <h2 id="confronto-t" className="t-l">Messi a confronto</h2>
        <div className="v-tabella" role="region" aria-label="Tabella di confronto" tabIndex={0}>
          <table className="mono-m">
            <thead>
              <tr>
                <th scope="col" className="mono acciaio">&nbsp;</th>
                {OROLOGI.map((o) => (
                  <th scope="col" key={o.slug}>
                    <Link href={`/orologi/${o.slug}`} className="filo">{o.nome}</Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(
                [
                  ["Diametro", (o) => `${o.diametro} mm`],
                  ["Spessore", (o) => `${o.spessore.toLocaleString("it-IT")} mm`],
                  ["Movimento", (o) => o.movimento],
                  ["Riserva", (o) => `${o.riserva} ore`],
                  ["Acqua", (o) => o.impermeabilita],
                  ["Quadrante", (o) => o.quadrante],
                  ["Al mese", (o) => `${o.pezzi} pezzi`],
                  ["Prezzo", (o) => euro(o.prezzo)],
                ] as [string, (o: (typeof OROLOGI)[number]) => string][]
              ).map(([k, f]) => (
                <tr key={k}>
                  <th scope="row" className="mono acciaio">{k}</th>
                  {OROLOGI.map((o) => (
                    <td key={o.slug}>{f(o)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="v-promesse mono">
          <li><span className="ottone">01</span> Spedizione assicurata gratuita, consegna con firma in 24–48 h</li>
          <li><span className="ottone">02</span> Oppure ritiro in bottega: te lo regoliamo al polso</li>
          <li><span className="ottone">03</span> Garanzia 3 anni, prima revisione a metà prezzo</li>
          <li><span className="ottone">04</span> 14 giorni per ripensarci, il reso lo paghiamo noi</li>
        </ul>
      </section>
    </main>
  );
}
