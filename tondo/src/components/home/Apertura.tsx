"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FOTO_APERTURA, fotoPizza } from "@/data/foto";
import { voceMenu } from "@/data/menu";
import { TEMPO_ASPORTO } from "@/data/zone";
import { calcolaTotali, contaPezzi, contaPizze } from "@/lib/carrello";
import { euro } from "@/lib/soldi";
import { useIdratato, useTondo } from "@/lib/store";
import { calcolaFasce, oraRoma } from "@/lib/tempo";
import { IcoFreccia, IcoIndietro } from "../Icone";

gsap.registerPlugin(useGSAP);

const PIZZE = FOTO_APERTURA.map((id) => ({ voce: voceMenu(id)!, foto: fotoPizza(id)! }));

/**
 * L'apertura è l'ordine: una pizza vera dall'alto, tagliata dal bordo, con nome, prezzo e un tasto.
 * Frecce o dito passano alla pizza dopo: quella che c'è rotola fuori, l'altra rotola dentro.
 */
export function Apertura() {
  const radice = useRef<HTMLElement>(null);
  const occupato = useRef(false);
  const tocco = useRef<{ x: number; y: number } | null>(null);
  const [stato, setStato] = useState<{ i: number; prec: number | null }>({ i: 0, prec: null });
  const aggiungi = useTondo((s) => s.aggiungiVoce);
  const { i, prec } = stato;
  const p = PIZZE[i];

  // Un solo momento orchestrato: la prima pizza arriva rotolando dal bordo.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-pizza][data-attiva='true']", { xPercent: 42, rotation: 58, duration: 1.1, ease: "power3.out", clearProps: "transform" });
      });
    },
    { scope: radice },
  );

  // Cambio pizza: quella vecchia rotola fuori a destra, la nuova rotola dentro.
  useGSAP(
    () => {
      if (prec === null) return;
      const fine = () => {
        occupato.current = false;
        setStato((s) => (s.prec === null ? s : { i: s.i, prec: null }));
      };
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        fine();
        return;
      }
      const foto = gsap.utils.toArray<HTMLImageElement>("[data-pizza]");
      const testi = gsap.utils.toArray<HTMLElement>("[data-cambia]");
      gsap
        .timeline({ onComplete: fine })
        .set(foto[i], { xPercent: 118, rotation: 135 })
        .to(foto[prec], { xPercent: 118, rotation: 135, duration: 0.32, ease: "power2.in" })
        .fromTo(testi, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.04, ease: "power2.out", clearProps: "transform,opacity" }, 0.1)
        .to(foto[i], { xPercent: 0, rotation: 0, duration: 0.6, ease: "power3.out", clearProps: "transform" }, 0.28)
        .set(foto[prec], { clearProps: "transform" });
    },
    { scope: radice, dependencies: [i, prec] },
  );

  function vai(dir: 1 | -1) {
    if (occupato.current) return;
    occupato.current = true;
    setStato((s) => ({ i: (s.i + dir + PIZZE.length) % PIZZE.length, prec: s.i }));
  }

  return (
    <section ref={radice} className="apertura" aria-labelledby="apertura-titolo">
      <div className="apertura-palco">
        <div
          className="apertura-ruota"
          onPointerDown={(e) => (tocco.current = { x: e.clientX, y: e.clientY })}
          onPointerUp={(e) => {
            const t = tocco.current;
            tocco.current = null;
            if (!t) return;
            const dx = e.clientX - t.x;
            if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(e.clientY - t.y) * 1.4) vai(dx < 0 ? 1 : -1);
          }}
          onPointerCancel={() => (tocco.current = null)}
        >
          {PIZZE.map((x, k) => (
            <img
              key={x.voce.id}
              data-pizza
              data-attiva={k === i || k === prec}
              className="ritaglio"
              src={x.foto.src}
              width={x.foto.w}
              height={x.foto.h}
              alt={k === i ? `Pizza ${x.voce.nome} vista dall'alto: ${x.voce.descrizione}` : ""}
              loading={k === 0 ? "eager" : "lazy"}
              fetchPriority={k === 0 ? "high" : "low"}
              decoding="async"
            />
          ))}
        </div>

        <div className="apertura-testo contenitore pb-5 lg:flex lg:min-h-[inherit] lg:flex-col lg:justify-center lg:py-12">
          <h1 id="apertura-titolo" className="apertura-titolo">
            Pizza d&apos;asporto ad Alessandria
          </h1>

          <div className="flex items-end justify-between gap-3 lg:mt-6 lg:block">
            <p data-cambia className="titolo apertura-nome" style={{ ["--car" as string]: Math.max(6, p.voce.nome.length) }} aria-live="polite">
              {p.voce.nome}
            </p>
            <div className="flex flex-none items-center gap-1.5 pb-1 lg:hidden">
              <Frecce vai={vai} i={i} />
            </div>
          </div>

          <p data-cambia className="mt-2.5 max-w-[40ch] text-[0.98rem] leading-snug lg:mt-5 lg:text-[1.15rem]">
            {p.voce.descrizione}
          </p>

          <div className="mt-4 flex items-center gap-3 lg:mt-8 lg:gap-6">
            <p data-cambia className="prezzo flex-none text-[1.7rem] lg:text-[2.8rem]">
              {euro(p.voce.prezzo)}
            </p>
            <button
              type="button"
              onClick={() => aggiungi(p.voce.id)}
              className="btn btn-nero min-h-[58px] min-w-0 flex-1 px-3 text-[1.4rem] lg:min-h-[68px] lg:flex-none lg:px-9 lg:text-[1.9rem]"
            >
              Aggiungi al cartone
            </button>
          </div>

          <div className="mt-7 hidden items-center gap-2 lg:flex">
            <Frecce vai={vai} i={i} />
            <p className="ml-2 font-bold">Prossima: {PIZZE[(i + 1) % PIZZE.length].voce.nome}</p>
          </div>
        </div>
      </div>

      <BarraRitiro />
    </section>
  );
}

function Frecce({ vai, i }: { vai: (dir: 1 | -1) => void; i: number }) {
  return (
    <>
      <button type="button" className="btn-icona bg-transparent text-[var(--color-nero)] shadow-[inset_0_0_0_2px_var(--color-nero)] hover:bg-black/10" onClick={() => vai(-1)} aria-label="Pizza precedente">
        <IcoIndietro size={22} />
      </button>
      <button type="button" className="btn-icona bg-transparent text-[var(--color-nero)] shadow-[inset_0_0_0_2px_var(--color-nero)] hover:bg-black/10" onClick={() => vai(1)} aria-label="Pizza successiva">
        <IcoFreccia size={22} />
      </button>
      <span className="prezzo ml-1 text-[0.95rem]" aria-hidden="true">
        {i + 1}/{PIZZE.length}
      </span>
    </>
  );
}

/** Sotto la pizza, a filo: quando si ritira e cosa c'è nel cartone. */
function BarraRitiro() {
  const pronto = useIdratato((s) => s.pronto);
  const righe = useTondo((s) => s.righe);
  const apri = useTondo((s) => s.apriCassetto);
  const [ritiro, setRitiro] = useState<string | null>(null);
  const pizze = pronto ? contaPizze(righe) : 0;

  useEffect(() => {
    const calcola = () => {
      const f = calcolaFasce(oraRoma(), TEMPO_ASPORTO[0], Math.max(1, pizze));
      const prima = f.fasce[f.primaPossibile];
      setRitiro(prima ? `Ritiro ${f.servizio.etichetta} dalle ${prima.etichetta}` : `Forno pieno ${f.servizio.etichetta}`);
    };
    calcola();
    const t = window.setInterval(calcola, 60_000);
    return () => window.clearInterval(t);
  }, [pizze]);

  const n = pronto ? contaPezzi(righe) : 0;
  const totale = pronto ? calcolaTotali({ righe, modalita: "asporto", zona: null, pizzaGratis: false }).totale : 0;

  return (
    <div className="su-scuro relative z-[1] bg-[var(--color-nero)] text-[var(--color-carta)]">
      {/* in basso a sinistra resta libero il posto del cartellino "Demo · Apex Media" */}
      <div className="contenitore flex min-h-[118px] flex-col items-end justify-between gap-1 pt-3 pb-2 lg:min-h-[68px] lg:flex-row lg:items-center lg:justify-end lg:gap-10 lg:py-2">
        <p className="w-full leading-tight lg:w-auto">
          <span className="block font-[family-name:var(--font-titolo)] text-[1.6rem] leading-none font-extrabold text-[var(--color-giallo)] uppercase italic lg:inline lg:text-[1.7rem]">
            {ritiro ?? `Ritiro in ${TEMPO_ASPORTO[0]}–${TEMPO_ASPORTO[1]} minuti`}
          </span>
          <span className="hidden text-[0.92rem] text-[#d9d4c8] lg:ml-4 lg:inline">Via dei Martiri 31, oppure consegna a casa</span>
        </p>
        {n ? (
          <div className="flex flex-none items-center gap-3">
            <button type="button" onClick={() => apri(true)} className="hidden min-h-11 items-center font-bold underline decoration-2 underline-offset-4 lg:inline-flex">
              {n} nel cartone
            </button>
            <Link href="/cassa" className="btn btn-giallo btn-piccolo">
              Alla cassa · <span className="prezzo text-[1rem]">{euro(totale)}</span>
            </Link>
          </div>
        ) : (
          <p className="flex min-h-11 flex-none items-center font-bold text-[#d9d4c8]">Cartone vuoto</p>
        )}
      </div>
    </div>
  );
}
