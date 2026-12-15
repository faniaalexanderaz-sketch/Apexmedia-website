"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { memo, useId, useMemo } from "react";
import { base as trovaBase, finitura, impasto as trovaImpasto, ingrediente } from "@/data/ingredienti";
import type { Forma, Ricetta } from "@/data/tipi";
import { cerchioMorbido, posti, rng } from "./geometria";
import { Pezzo } from "./Pezzo";

const R_PIZZA = 196;
const R_SUGO = 156;

interface Strato {
  id: string;
  forma: Forma;
  colore: string;
  dettaglio: string;
  pezzi: number;
  misura: number;
}

function strati(r: Ricetta): Strato[] {
  const out: Strato[] = [];
  for (const id of r.ingredienti) {
    const i = ingrediente(id);
    if (i) out.push({ id: i.id, forma: i.forma, colore: i.colore, dettaglio: i.dettaglio, pezzi: i.pezzi, misura: i.misura });
  }
  for (const id of r.finiture) {
    const f = finitura(id);
    if (f) out.push({ id: `fin-${f.id}`, forma: f.forma, colore: f.colore, dettaglio: f.dettaglio, pezzi: f.pezzi, misura: f.misura });
  }
  return out;
}

/** Disegno di uno strato: tutti i pezzi di un ingrediente, che cadono uno dopo l'altro. */
const StratoPezzi = memo(function StratoPezzi({ s, animato }: { s: Strato; animato: boolean }) {
  const m = s.pezzi === 1 || s.forma === "filo" || s.forma === "puntini" ? s.misura : s.misura * 1.32;
  const raggio = s.forma === "filo" ? R_SUGO * 0.42 : m > 70 ? 30 : R_SUGO - m * 0.42;
  const lista = useMemo(() => posti(s.id, s.pezzi, raggio), [s.id, s.pezzi, raggio]);
  return (
    <g>
      {lista.map((p, k) => (
        <g key={k} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.rot.toFixed(0)}) scale(${p.scala.toFixed(2)})`}>
          <motion.g
            initial={animato ? { y: -150, scale: 1.35, opacity: 0 } : false}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={animato ? { y: -110, scale: 0.7, opacity: 0, transition: { duration: 0.22, delay: (lista.length - k) * 0.018 } } : { opacity: 0 }}
            transition={animato ? { type: "spring", stiffness: 520, damping: 17, mass: 0.7, delay: k * 0.04 } : { duration: 0 }}
          >
            <Pezzo forma={s.forma} colore={s.colore} dettaglio={s.dettaglio} m={m} variante={p.variante} chiave={`${s.id}:${k}`} />
          </motion.g>
        </g>
      ))}
    </g>
  );
});

interface Props {
  ricetta: Ricetta;
  /** Animazioni di caduta (spente sulle miniature). */
  animata?: boolean;
  className?: string;
  titolo?: string;
  /** Ruota lentamente tutta la pizza (hero). */
  giro?: boolean;
}

function PizzaBase({ ricetta, animata = true, className, titolo, giro }: Props) {
  const uid = useId().replace(/:/g, "");
  const ridotto = useReducedMotion();
  const animato = animata && !ridotto;
  const imp = trovaImpasto(ricetta.impasto);
  const bas = trovaBase(ricetta.base);
  const crosta = useMemo(() => cerchioMorbido(R_PIZZA, "crosta", 22, 0.022), []);
  const sugo = useMemo(() => cerchioMorbido(R_SUGO, "sugo", 18, 0.04), []);
  const macchie = useMemo(() => {
    // macchie di cottura sul cornicione ("leopardatura")
    const rand = rng("leopardo");
    return Array.from({ length: 22 }, (_, i) => {
      const a = rand() * Math.PI * 2;
      const r = 172 + rand() * 18;
      return { d: cerchioMorbido(2.5 + rand() * 5, `macchia${i}`, 6, 0.3, Math.cos(a) * r, Math.sin(a) * r), k: i };
    });
  }, []);
  const semi = useMemo(() => {
    const rand = rng("semi");
    return Array.from({ length: 46 }, () => {
      const a = rand() * Math.PI * 2;
      const r = 165 + rand() * 26;
      return { x: Math.cos(a) * r, y: Math.sin(a) * r, rot: rand() * 180, c: rand() };
    });
  }, []);
  const chiazze = useMemo(() => {
    const rand = rng("chiazze");
    return Array.from({ length: 7 }, (_, i) => {
      const a = rand() * Math.PI * 2;
      const r = rand() * 110;
      return { d: cerchioMorbido(14 + rand() * 18, `chiazza${i}`, 7, 0.3, Math.cos(a) * r, Math.sin(a) * r), k: i };
    });
  }, []);
  const lista = strati(ricetta);

  return (
    <svg
      viewBox="-210 -210 420 430"
      className={className}
      role="img"
      aria-label={titolo ?? "Pizza"}
      style={{ overflow: "visible" }}
    >
      <defs>
        <pattern id={`grana-${uid}`} width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="2" r="0.9" fill="#1A1A1A" opacity="0.22" />
          <circle cx="6" cy="6.5" r="0.7" fill="#1A1A1A" opacity="0.16" />
          <circle cx="7.5" cy="1.5" r="0.6" fill="#FFFFFF" opacity="0.35" />
          <circle cx="3" cy="7.5" r="0.5" fill="#FFFFFF" opacity="0.3" />
        </pattern>
      </defs>
      <g className={giro ? "pizza-giro" : undefined}>
        {/* ombra piatta */}
        <path d={crosta} fill="rgba(26,26,26,0.18)" transform="translate(6 12)" />
        {/* crosta */}
        <path d={crosta} fill={imp.colore} style={{ transition: "fill .35s" }} />
        <path d={cerchioMorbido(R_PIZZA - 14, "crosta-in", 20, 0.02)} fill="none" stroke={imp.bordo} strokeWidth={3} opacity={0.5} style={{ transition: "stroke .35s" }} />
        {(ricetta.impasto === "integrale" || ricetta.impasto === "multicereali") &&
          semi.map((s, i) =>
            ricetta.impasto === "multicereali" || i % 2 === 0 ? (
              <ellipse
                key={i}
                cx={s.x.toFixed(1)}
                cy={s.y.toFixed(1)}
                rx={ricetta.impasto === "multicereali" ? 3 : 1.6}
                ry={ricetta.impasto === "multicereali" ? 1.6 : 1.2}
                transform={`rotate(${s.rot.toFixed(0)} ${s.x.toFixed(1)} ${s.y.toFixed(1)})`}
                fill={s.c > 0.5 ? "#6B4A2B" : "#F3E3C2"}
                opacity={0.8}
              />
            ) : null,
          )}
        {macchie.map((m) => (
          <path key={m.k} d={m.d} fill="#5A3418" opacity={0.55} />
        ))}
        {/* base */}
        <motion.path
          d={sugo}
          animate={{ fill: bas.colore }}
          initial={false}
          transition={{ duration: animato ? 0.4 : 0 }}
        />
        {chiazze.map((c) => (
          <path key={c.k} d={c.d} fill={ricetta.base === "bianca" ? "#FFFFFF" : "#1A1A1A"} opacity={ricetta.base === "bianca" ? 0.5 : 0.07} />
        ))}
        {/* ingredienti e finiture: ognuno cade nel suo strato */}
        <AnimatePresence initial={false}>
          {lista.map((s) => (
            <StratoPezzi key={s.id} s={s} animato={animato} />
          ))}
        </AnimatePresence>
        {/* grana da stampa */}
        <path d={crosta} fill={`url(#grana-${uid})`} style={{ mixBlendMode: "multiply" }} pointerEvents="none" />
      </g>
    </svg>
  );
}

export const Pizza = memo(PizzaBase);
