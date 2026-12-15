"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useTondo } from "@/lib/store";

/** Messaggio breve in basso ("Margherita nel carrello"). */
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
            initial={{ y: 30, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className="rounded-full bg-[var(--color-nero)] px-5 py-3 text-center font-semibold text-[var(--color-crema)] shadow-[0_6px_0_rgb(0_0_0/0.25)]"
          >
            {visibile.testo}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
