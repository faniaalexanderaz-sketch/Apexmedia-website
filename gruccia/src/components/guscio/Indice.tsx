"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { MAISON } from "@data/maison";
import { foto } from "@/lib/foto";
import { negozio } from "@/lib/borsa";

const VOCI = [
  { href: "/#collezione", nome: "La collezione", nota: "18 capi, Autunno–Inverno 2026", img: "foto/campagna-1" },
  { href: "/#atelier", nome: "L'atelier", nota: "Sette laboratori, a un giorno di strada", img: "foto/atelier-taglio" },
  { href: "/su-appuntamento", nome: "Su appuntamento", nota: "Shopping privato, prove, sartoria", img: "foto/boutique-sera" },
  { href: "/#maison", nome: "Maison", nota: "Corso Roma, dal 1987", img: "foto/vetrina-1987" },
];

/** Il velo avorio dell'indice: scende dall'alto come una tenda di seta (maschera con bordo morbido). */
export function Indice({ aperto, chiudi }: { aperto: boolean; chiudi: () => void }) {
  const velo = useRef<HTMLDivElement>(null);
  const [sopra, setSopra] = useState(0);
  const [montato, setMontato] = useState(false);

  useEffect(() => {
    const el = velo.current;
    if (!el) return;
    const ridotto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const voci = el.querySelectorAll(".indice-voce");
    if (aperto) {
      const t0 = setTimeout(() => setMontato(true), 0);
      gsap.killTweensOf([el, voci]);
      gsap.set(el, { visibility: "visible" });
      if (ridotto) {
        gsap.set(el, { "--tenda": "0%" });
        gsap.set(voci, { opacity: 1, y: 0 });
      } else {
        gsap.fromTo(el, { "--tenda": "-100%" }, { "--tenda": "0%", duration: 1.25, ease: "expo.inOut" });
        gsap.fromTo(voci, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.07, delay: 0.55 });
      }
      const esc = (e: KeyboardEvent) => e.key === "Escape" && chiudi();
      window.addEventListener("keydown", esc);
      (el.querySelector("a") as HTMLElement | null)?.focus({ preventScroll: true });
      return () => {
        clearTimeout(t0);
        window.removeEventListener("keydown", esc);
      };
    }
    gsap.killTweensOf([el, voci]);
    if (ridotto) {
      gsap.set(el, { visibility: "hidden" });
      return;
    }
    gsap.to(el, { "--tenda": "-100%", duration: 0.95, ease: "expo.inOut", onComplete: () => gsap.set(el, { visibility: "hidden" }) });
  }, [aperto, chiudi]);

  return (
    <div id="indice" ref={velo} className="indice" role="dialog" aria-modal="true" aria-label="Indice" aria-hidden={!aperto} inert={!aperto}>
      <nav className="indice-voci">
        {VOCI.map((v, i) => (
          <Link key={v.href} href={v.href} className="indice-voce" onMouseEnter={() => setSopra(i)} onFocus={() => setSopra(i)} onClick={(e) => {
            chiudi();
            // già sullo specchio: si cambia capitolo con la tendina, senza ricaricare
            if (location.pathname === "/" && v.href.startsWith("/#")) {
              e.preventDefault();
              window.dispatchEvent(new CustomEvent("gruccia:vai", { detail: v.href.slice(2) }));
            }
          }}>
            <span className="t-xl">{v.nome}</span>
            <span className="etichetta secondario">{v.nota}</span>
          </Link>
        ))}
        <button
          type="button"
          className="indice-voce"
          onClick={() => {
            chiudi();
            negozio.apri(true);
          }}
        >
          <span className="t-xl">Borsa</span>
          <span className="etichetta secondario">Spedizione assicurata gratuita</span>
        </button>
      </nav>
      <div className="indice-foto" aria-hidden="true">
        {montato &&
          VOCI.map((v, i) => {
            const f = foto(v.img);
            return (
              <Image key={v.img} src={f.src} width={f.width} height={f.height} placeholder={f.blurDataURL ? "blur" : "empty"} blurDataURL={f.blurDataURL} alt="" sizes="30vw" className={i === sopra ? "su" : ""} quality={70} />
            );
          })}
      </div>
      <footer className="indice-piede">
        <div className="piccolo">
          <span className="etichetta">Boutique</span>
          <br />
          {MAISON.via}, {MAISON.citta}
          <br />
          {MAISON.orari[0].giorni} {MAISON.orari[0].ore}
        </div>
        <div className="piccolo">
          <span className="etichetta">Consulente</span>
          <br />
          <a className="azione" href={MAISON.whatsapp(`Buongiorno ${MAISON.consulente}, vorrei un consiglio su un capo della collezione.`)} target="_blank" rel="noreferrer">
            Scrivere a {MAISON.consulente} su WhatsApp
          </a>
        </div>
        <p className="piccolo secondario indice-disclaimer">{MAISON.disclaimer}</p>
      </footer>
    </div>
  );
}
