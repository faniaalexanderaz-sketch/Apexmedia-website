"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, X } from "lucide-react";
import { useCallback, useRef } from "react";
import { useTrappola } from "@/components/ui/Finestra";
import { SchedaContatto } from "@/components/contatti/SchedaContatto";
import { SchedaImmobile } from "@/components/immobili/SchedaImmobile";
import { SchedaTrattativa } from "@/components/pipeline/SchedaTrattativa";
import { useUI } from "@/lib/ui";

/**
 * Le schede si aprono di lato senza cambiare pagina. Larghezza trascinabile dal bordo sinistro
 * (si ricorda), a tutto schermo sul telefono. "Indietro" torna alla scheda precedente.
 */
export function Drawer() {
  const { schede, indietro, chiudi, larghezzaDrawer, set } = useUI();
  const cima = schede[schede.length - 1];
  const onChiudi = useCallback(() => chiudi(), [chiudi]);
  const ref = useTrappola(!!cima, onChiudi);
  const trascina = useRef<{ x: number; w: number } | null>(null);

  return (
    <AnimatePresence>
      {cima && (
        <div className="fixed inset-0 z-[60]">
          <motion.div className="absolute inset-0 bg-carbone/25" onClick={chiudi} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={cima.tipo === "contatto" ? "Scheda contatto" : cima.tipo === "immobile" ? "Scheda immobile" : "Scheda trattativa"}
            className="absolute inset-y-0 right-0 flex w-full flex-col bg-carta shadow-[var(--ombra-l)] md:w-[var(--w)] md:max-w-[calc(100vw-120px)] md:border-l md:border-linea"
            style={{ ["--w" as string]: `${larghezzaDrawer}px` }}
            initial={{ x: 48, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 32, opacity: 0, transition: { duration: 0.15 } }}
            transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Ridimensiona la scheda"
              aria-valuenow={larghezzaDrawer}
              aria-valuemin={440}
              aria-valuemax={960}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft") set({ larghezzaDrawer: Math.min(960, larghezzaDrawer + 40) });
                if (e.key === "ArrowRight") set({ larghezzaDrawer: Math.max(440, larghezzaDrawer - 40) });
              }}
              onPointerDown={(e) => {
                trascina.current = { x: e.clientX, w: larghezzaDrawer };
                (e.target as HTMLElement).setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!trascina.current) return;
                set({ larghezzaDrawer: Math.max(440, Math.min(960, trascina.current.w + trascina.current.x - e.clientX)) });
              }}
              onPointerUp={() => (trascina.current = null)}
              className="group absolute inset-y-0 -left-1.5 hidden w-3 cursor-col-resize md:block"
            >
              <span className="absolute inset-y-0 left-1.5 w-px bg-transparent transition-colors group-hover:bg-petrolio group-focus-visible:bg-petrolio" />
            </div>
            <div className="flex items-center gap-1 border-b border-linea px-2 py-1.5 pt-[max(0.375rem,env(safe-area-inset-top))]">
              {schede.length > 1 ? (
                <button className="btn btn-vuoto btn-s" onClick={indietro}><ArrowLeft size={16} /> Indietro</button>
              ) : <span />}
              <span className="flex-1" />
              <span className="mr-1 hidden text-xs text-carbone-3 md:inline">Esc per chiudere</span>
              <button className="btn btn-vuoto btn-icona" onClick={chiudi} aria-label="Chiudi la scheda"><X size={18} /></button>
            </div>
            <div className="scroll-sottile flex-1 overflow-y-auto" key={cima.tipo + cima.id}>
              {cima.tipo === "contatto" && <SchedaContatto id={cima.id} />}
              {cima.tipo === "immobile" && <SchedaImmobile id={cima.id} />}
              {cima.tipo === "trattativa" && <SchedaTrattativa id={cima.id} />}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
