"use client";

// Timeline SdI: Bozza → Inviata → Consegnata / Scartata / Mancata consegna. Il passo in corso pulsa.

import { motion, useReducedMotion } from "framer-motion";
import { STATI_SDI } from "@/lib/documenti/fattura";
import type { Fattura, StatoSdi } from "@/lib/tipi";

const colore: Record<StatoSdi, string> = { bozza: "#8A8A85", inviata: "#1D2E6B", consegnata: "#2F7A55", scartata: "#D2402F", mancata: "#B3311F" };

export function TimelineSdi({ f }: { f: Fattura }) {
  const riduci = useReducedMotion();
  const eventi = f.timeline;
  const inCorso = f.stato === "inviata";
  return (
    <ol className="relative" aria-label="Percorso della fattura nello SdI">
      {eventi.map((e, i) => {
        const ultimo = i === eventi.length - 1;
        return (
          <motion.li key={i} className="relative flex gap-3 pb-4 last:pb-0" initial={riduci ? false : { opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>
            {!ultimo && <span aria-hidden className="absolute left-[7px] top-5 h-[calc(100%-12px)] w-px bg-riga-forte" />}
            <span aria-hidden className="relative mt-1 grid h-[15px] w-[15px] shrink-0 place-items-center rounded-full" style={{ background: colore[e.stato] }}>
              {ultimo && inCorso && !riduci && <motion.span className="absolute inset-0 rounded-full" style={{ background: colore[e.stato] }} animate={{ scale: [1, 2], opacity: [0.5, 0] }} transition={{ repeat: Infinity, duration: 1.2 }} />}
            </span>
            <span className="min-w-0">
              <span className="block text-[14px] font-medium">{STATI_SDI[e.stato].nome}</span>
              <span className="block text-[12.5px] text-grafite">
                <span className="num">{new Date(e.quando).toLocaleString("it-IT", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</span>
                {e.nota && ` · ${e.nota}`}
              </span>
            </span>
          </motion.li>
        );
      })}
      {inCorso && <li className="ml-[27px] text-[12.5px] text-grafite" aria-live="polite">In attesa dell&apos;esito dello SdI (simulato: pochi secondi)…</li>}
    </ol>
  );
}
