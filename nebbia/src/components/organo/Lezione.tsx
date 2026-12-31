"use client";
// La lezione. Cartellino: cosa c'è nella boccetta che stai guardando,
// appeso accanto alla boccetta (sul telefono sale dal basso).
import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { FAMIGLIE, MATERIE, SPIEGA_TIPI, TIPI, materiaDaNota } from "@data/materie";
import { PROFUMI } from "@data/profumi";
import { useBanco } from "@/lib/banco";
import { FOTO_FAMIGLIE, RITAGLI } from "@/lib/immagini";

export function Cartellino() {
  const id = useBanco((s) => s.materia);
  const fissa = useBanco((s) => s.fissa);
  const { guarda, scegli } = useBanco.getState();
  const carta = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number; lato: "d" | "s" } | null>(null);
  const m = id ? MATERIE.find((x) => x.id === id) : undefined;
  const formula = usePathname().startsWith("/profumi/");

  // accanto alla boccetta, dentro lo schermo
  useLayoutEffect(() => {
    if (!m) return;
    const b = document.querySelector<HTMLElement>(`[data-materia="${m.id}"]`);
    const c = carta.current;
    if (!b || !c) return;
    if (innerWidth < 860 || formula) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPos(null);
      return;
    }
    const r = b.getBoundingClientRect();
    const lato = r.left + r.width / 2 < innerWidth * 0.55 ? "d" : "s";
    const w = c.offsetWidth, h = c.offsetHeight;
    let x = lato === "d" ? r.right + 18 : r.left - 18 - w;
    x = Math.max(12, Math.min(innerWidth - w - 12, x));
    let y = r.top + r.height * 0.3 - 30;
    y = Math.max(72, Math.min(innerHeight - h - 12, y));
    setPos({ x, y, lato });
  }, [m, formula]);

  if (!m) return null;
  const usi = PROFUMI.filter((p) => (["testa", "cuore", "fondo"] as const).some((g) => p.note[g].some((n) => materiaDaNota(n)?.id === m.id)));
  const fam = FAMIGLIE[m.famiglia];
  return (
    <div
      ref={carta}
      className={`cartellino${pos ? ` cartellino--${pos.lato}` : " cartellino--basso"}${fissa ? " is-fisso" : ""}`}
      style={pos ? { left: pos.x, top: pos.y } : undefined}
      role="dialog"
      aria-label={`Scheda della materia: ${m.nome}`}
      onPointerLeave={(e) => e.pointerType === "mouse" && !fissa && guarda(null)}
    >
      <span className="cartellino__foro" aria-hidden />
      <button type="button" className="cartellino__chiudi" onClick={() => guarda(null, true)} aria-label="Chiudi la scheda">
        ×
      </button>
      <div className="cartellino__testa">
        <div className={`cartellino__foto${RITAGLI[m.id] ? " cartellino__foto--vera" : ""}`}>
          <Image src={RITAGLI[m.id]?.src ?? FOTO_FAMIGLIE[m.famiglia]} alt="" sizes="110px" />
        </div>
        <div>
          <p className="occhio">
            Nota di {m.gradino}, {fam.nome.toLowerCase()}
          </p>
          <p className="cartellino__nome">{m.nome}</p>
        </div>
      </div>
      <p className="cartellino__tipo">
        <b>{TIPI[m.tipo]}.</b> {SPIEGA_TIPI[m.tipo]}
      </p>
      <dl className="cartellino__voci">
        <div>
          <dt>Sa di</dt>
          <dd>{m.sa}</dd>
        </div>
        <div>
          <dt>Come si fa</dt>
          <dd>{m.come}</dd>
        </div>
      </dl>
      {usi.length ? (
        <p className="cartellino__usi">
          È in{" "}
          {usi.map((p, i) => (
            <span key={p.slug}>
              {i ? ", " : ""}
              <button type="button" className="sottolineato" onClick={() => scegli(p.slug)}>
                {p.nome}
              </button>
            </span>
          ))}
        </p>
      ) : (
        <p className="cartellino__usi">Riserva della bottega: per le formule su misura, non in questa collezione.</p>
      )}
    </div>
  );
}
