"use client";

import { motion, useReducedMotion } from "framer-motion";
import { SOGLIA_COMPATIBILE, SOGLIA_FORTE } from "@/lib/match";

const colorePunteggio = (p: number) => (p >= SOGLIA_FORTE ? "var(--color-ok)" : p >= SOGLIA_COMPATIBILE ? "var(--color-quasi)" : "var(--color-no)");

/**
 * Indicatore circolare del match. Un arco su una traccia, con tacche alle due soglie (60 e 75%):
 * si capisce a colpo d'occhio se il match è da proporre. Il numero è sempre scritto, il colore aiuta.
 */
export function Punteggio({ valore, size = 44, spessore }: { valore: number; size?: number; spessore?: number }) {
  const riduci = useReducedMotion();
  const s = spessore ?? Math.max(3, size / 11);
  const r = (size - s) / 2;
  const c = 2 * Math.PI * r;
  const tacca = (p: number) => {
    const a = (p / 100) * Math.PI * 2 - Math.PI / 2;
    return { x1: size / 2 + Math.cos(a) * (r - s / 2 - 1), y1: size / 2 + Math.sin(a) * (r - s / 2 - 1), x2: size / 2 + Math.cos(a) * (r + s / 2 + 1), y2: size / 2 + Math.sin(a) * (r + s / 2 + 1) };
  };
  return (
    <span className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }} role="img" aria-label={`Compatibilità ${valore}%`}>
      <svg width={size} height={size} className="absolute inset-0">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-nebbia-scura)" strokeWidth={s} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={colorePunteggio(valore)}
          strokeWidth={s}
          strokeLinecap="round"
          strokeDasharray={c}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          initial={riduci ? false : { strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - valore / 100) }}
          transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
        />
        {size >= 40 && [SOGLIA_COMPATIBILE, SOGLIA_FORTE].map((p) => <line key={p} {...tacca(p)} stroke="var(--color-bianco)" strokeWidth={1.5} />)}
      </svg>
      <span className="num relative font-semibold leading-none" style={{ fontSize: size * 0.3 }}>
        {valore}
        <span style={{ fontSize: size * 0.18 }} className="font-medium">%</span>
      </span>
    </span>
  );
}
