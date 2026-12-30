"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, type CSSProperties } from "react";
import { VINI_IN_ORDINE, type Vino } from "@data/vini";
import { PARCELLE } from "@data/parcelle";
import { Bottiglia } from "../Bottiglia";
import { euro } from "@/lib/soldi";
import { aggiungiBottiglia } from "@/lib/vola";
import { useScena } from "@/hooks/useScena";

/**
 * Larghezza della riga più lunga del nome in Marcellus maiuscolo, in em, spaziatura compresa
 * (misurata sul file del font): il corpo del titolo si calcola da qui e il nome riempie la colonna.
 */
const EM: Record<string, number> = {
  "metodo-classico": 4.7,
  cortese: 4.29,
  grignolino: 6.46,
  dolcetto: 5.37,
  "barbera-d-asti": 4.36,
  "barbera-superiore": 5.18,
};

const COLORI = { carta: "#F4F0E6", inchiostro: "#161311" } as const;

/** Sei manifesti, uno per vino: colore pieno, bottiglia che esce dal bordo, annata, due righe, prezzo. */
export function Manifesti() {
  const ref = useRef<HTMLDivElement>(null);

  // Ogni bottiglia sale di poco quando il suo manifesto entra: solo transform, niente contenuto nascosto.
  useScena(ref, ({ gsap }) => {
    gsap.utils.toArray<HTMLElement>(".manifesto").forEach((m) => {
      gsap.from(m.querySelector(".manifesto-bottiglia"), {
        yPercent: 5,
        duration: 1.1,
        ease: "power3.out",
        scrollTrigger: { trigger: m, start: "top 78%", once: true },
      });
    });
  });

  return (
    <div ref={ref} id="vini" className="manifesti">
      <h2 className="sr">I sei vini</h2>
      {VINI_IN_ORDINE.map((v, i) => (
        <Manifesto key={v.slug} vino={v} lato={i % 2 ? "sinistra" : "destra"} />
      ))}
    </div>
  );
}

function Manifesto({ vino, lato }: { vino: Vino; lato: "destra" | "sinistra" }) {
  const bott = useRef<HTMLAnchorElement>(null);
  const vigne = vino.parcelle.map((id) => PARCELLE.find((p) => p.id === id)?.nome).filter(Boolean);
  // il tasto è pieno nel colore del testo; la sua scritta è sempre l'altro dei due (carta o inchiostro), mai la tinta
  const stile = {
    "--tinta": vino.tinta,
    "--su-tinta": COLORI[vino.suTinta],
    "--su-tasto": COLORI[vino.suTinta === "carta" ? "inchiostro" : "carta"],
    "--em": EM[vino.slug],
  } as CSSProperties;
  const superiore = vino.slug === "barbera-superiore";

  return (
    <article id={`vino-${vino.slug}`} className={`manifesto ${vino.suTinta === "carta" ? "su-scuro" : ""}`} data-lato={lato} style={stile} aria-labelledby={`nome-${vino.slug}`}>
      <div className="manifesto-testo">
        <h3 id={`nome-${vino.slug}`} className="manifesto-nome">
          {vino.righe.map((r) => (
            <span key={r}>{r} </span>
          ))}
        </h3>
        <p className="manifesto-meta num">
          {vino.annata} · {vino.denominazione} · {vino.gradazione}
        </p>
        <p className="manifesto-riga">{vino.riga}</p>
        <p className="manifesto-naso">Al naso: {minuscola(vino.note.naso)}</p>
        <p className="manifesto-prezzo">
          {euro(vino.prezzo)}
          <small>bottiglia da 0,75 l</small>
        </p>
        <div className="manifesto-azioni">
          <button
            type="button"
            className="btn manifesto-tasto"
            aria-label={`Aggiungi ${vino.breve} ${vino.annata} al carrello`}
            onClick={() => aggiungiBottiglia(vino.slug, bott.current?.querySelector(".bottiglia"))}
          >
            Aggiungi al carrello
          </button>
          <Link href={`/vini/${vino.slug}`} className="link inline-flex min-h-11 items-center text-[0.9375rem] font-medium">
            Scheda del vino
          </Link>
        </div>
      </div>

      <Link ref={bott} href={`/vini/${vino.slug}`} className="manifesto-bottiglia alza" aria-label={`${vino.nome} ${vino.annata}, scheda del vino`} tabIndex={-1}>
        <Bottiglia vino={vino} decorativa />
      </Link>

      {superiore ? (
        <figure className="manifesto-foto">
          <div className="foto">
            <Image src="/foto/viti-vecchie.jpg" alt="Ceppi vecchi di Barbera, grossi e contorti, legati al filo" fill sizes="(min-width: 1024px) 32vw, 1px" quality={70} />
          </div>
          <figcaption>Bricco del Pozzo: i ceppi sono del 1958.</figcaption>
        </figure>
      ) : (
        <div className="manifesto-scheda">
          <dl>
            <div>
              <dt>Uve</dt>
              <dd>{vino.vitigno}</dd>
            </div>
            <div>
              <dt>{vigne.length > 1 ? "Vigne" : "Vigna"}</dt>
              <dd>{vigne.join(", ")}</dd>
            </div>
            <div>
              <dt>Affinamento</dt>
              <dd>{vino.affinamento}</dd>
            </div>
            <div>
              <dt>A tavola</dt>
              <dd>{vino.abbinamenti.slice(0, 3).join(", ")}</dd>
            </div>
            <div>
              <dt>Si serve a</dt>
              <dd className="num">{vino.temperatura}</dd>
            </div>
          </dl>
        </div>
      )}
    </article>
  );
}

const minuscola = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
