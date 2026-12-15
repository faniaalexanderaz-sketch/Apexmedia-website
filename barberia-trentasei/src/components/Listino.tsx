"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { PRODOTTI, REGOLE } from "@data/locale";
import { SERVIZI } from "@data/servizi";
import { Freccia, Lettere, Occhiello } from "./Lettere";
import { useStato } from "./Stato";

/**
 * Listino tipografico. Col mouse, la foto del servizio segue il cursore (solo transform,
 * mossa in requestAnimationFrame). Sul telefono la foto è una miniatura nella riga.
 * Clic su una riga = prenotazione già con quel servizio.
 */
export function Listino() {
  const { apri } = useStato();
  const area = useRef<HTMLDivElement>(null);
  const segui = useRef<HTMLDivElement>(null);
  const [attivo, setAttivo] = useState<string | null>(null);

  useEffect(() => {
    const el = area.current;
    const foto = segui.current;
    if (!el || !foto || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const fermo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    const muovi = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
      if (fermo) { x = tx; y = ty; }
      if (!raf) raf = requestAnimationFrame(passo);
    };
    const passo = () => {
      x += (tx - x) * 0.16;
      y += (ty - y) * 0.16;
      const inclina = Math.max(-8, Math.min(8, (tx - x) * 0.05));
      foto.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -55%) rotate(${inclina}deg)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(passo) : 0;
    };
    const entra = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      x = tx = e.clientX - r.left;
      y = ty = e.clientY - r.top;
      passo();
    };
    el.addEventListener("pointermove", muovi);
    el.addEventListener("pointerenter", entra);
    return () => {
      el.removeEventListener("pointermove", muovi);
      el.removeEventListener("pointerenter", entra);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="listino" id="listino" aria-labelledby="titolo-listino">
      <div className="testa-sezione">
        <Occhiello n="01">Listino</Occhiello>
        <h2 id="titolo-listino" className="titolo-enorme" data-lettere="">
          <Lettere testo="Sei cose. Fatte bene." />
        </h2>
        <p className="sottotitolo">Prezzi finali, si paga in bottega dopo il servizio. Tocca una voce per prenotarla.</p>
      </div>

      <div className="listino-righe" ref={area} onPointerLeave={() => setAttivo(null)}>
        <div className={`listino-segui${attivo ? " su" : ""}`} ref={segui} aria-hidden="true">
          {SERVIZI.map((s) => (
            <Image
              key={s.id}
              src={s.foto}
              alt=""
              width={360}
              height={450}
              sizes="300px"
              quality={65}
              className={attivo === s.id ? "su" : undefined}
            />
          ))}
        </div>

        <span className="rasoio" data-rasoio="" aria-hidden="true" />
        <ul>
          {SERVIZI.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                className="voce"
                onPointerEnter={() => setAttivo(s.id)}
                onFocus={() => setAttivo(s.id)}
                onBlur={() => setAttivo(null)}
                onClick={() => apri({ servizio: s.id })}
              >
                <span className="voce-n mono tab">{String(i + 1).padStart(2, "0")}</span>
                <span className="voce-nome">{s.nome}</span>
                <span className="voce-dettaglio">{s.dettaglio}</span>
                <span className="voce-durata mono tab">{s.durata} min</span>
                <span className="voce-prezzo tab">{s.prezzo} €</span>
                <span className="voce-azione mono">
                  Prenota <Freccia />
                </span>
                <span className="voce-mini" aria-hidden="true">
                  <Image src={s.foto} alt="" width={144} height={180} sizes="80px" quality={55} />
                </span>
              </button>
              <span className="rasoio" data-rasoio="" aria-hidden="true" />
            </li>
          ))}
        </ul>
      </div>

      <div className="listino-piede mono">
        <div>
          <h3>Regole della casa</h3>
          <ol>
            {REGOLE.map((r, i) => (
              <li key={r}>
                <span className="tab">{String(i + 1).padStart(2, "0")}</span> {r}
              </li>
            ))}
          </ol>
        </div>
        <div>
          <h3>In bottega usiamo</h3>
          <p>{PRODOTTI.join(" / ")}.</p>
          <h3>Si paga</h3>
          <p>Contanti, carta, bancomat, telefono.</p>
        </div>
      </div>
    </section>
  );
}
