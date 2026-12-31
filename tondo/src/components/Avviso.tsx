"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useTondo } from "@/lib/store";

/** Messaggio breve in basso ("Margherita nel cartone"). */
export function Avviso() {
  const avviso = useTondo((s) => s.avviso);
  const [visibile, setVisibile] = useState<{ testo: string; n: number } | null>(null);
  useEffect(() => {
    if (!avviso) return;
    setVisibile(avviso);
    const t = window.setTimeout(() => setVisibile(null), 2600);
    return () => window.clearTimeout(t);
  }, [avviso]);
  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-[60] flex justify-center px-4"
      style={{ bottom: "calc(var(--barra-basso) + var(--sicuro-basso) + 16px)" }}
      role="status"
      aria-live="polite"
    >
      <AnimatePresence>
        {visibile && (
          <motion.p
            key={visibile.n}
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            transition={{ type: "spring", stiffness: 520, damping: 34 }}
            className="rounded-[4px] border-2 border-[var(--color-giallo)] bg-[var(--color-nero)] px-4 py-3 text-center font-bold text-[var(--color-carta)]"
          >
            {visibile.testo}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
