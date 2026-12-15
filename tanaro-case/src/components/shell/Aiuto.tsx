"use client";

import { Finestra } from "@/components/ui/Finestra";
import { useUI } from "@/lib/ui";
import { VOCI } from "./navigazione";

const RIGHE: { tasti: string[]; cosa: string }[] = [
  { tasti: ["⌘", "K"], cosa: "Cerca contatti, immobili e trattative (Ctrl+K su Windows)" },
  { tasti: ["/"], cosa: "Cerca" },
  { tasti: ["N"], cosa: "Nuovo contatto" },
  { tasti: ["I"], cosa: "Nuovo immobile" },
  { tasti: ["?"], cosa: "Questo pannello" },
  { tasti: ["Esc"], cosa: "Chiude la scheda o la finestra aperta" },
];

export function Aiuto() {
  const { aiuto, set } = useUI();
  return (
    <Finestra aperta={aiuto} onChiudi={() => set({ aiuto: false })} titolo="Scorciatoie da tastiera" sottotitolo="Funzionano ovunque, tranne mentre scrivi in un campo." larghezza={520}>
      <div className="grid gap-6 sm:grid-cols-2">
        <section>
          <h3 className="etichetta mb-2">Azioni</h3>
          <dl className="space-y-2">
            {RIGHE.map((r) => (
              <div key={r.cosa} className="flex items-start justify-between gap-3 text-sm">
                <dt className="text-carbone-2">{r.cosa}</dt>
                <dd className="flex shrink-0 gap-1">{r.tasti.map((t) => <kbd key={t} className="kbd">{t}</kbd>)}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <h3 className="etichetta mb-2">Vai a…</h3>
          <dl className="space-y-2">
            {VOCI.map((v) => (
              <div key={v.href} className="flex items-center justify-between gap-3 text-sm">
                <dt className="text-carbone-2">{v.label}</dt>
                <dd className="flex gap-1"><kbd className="kbd">G</kbd><span className="text-carbone-3">poi</span><kbd className="kbd">{v.tasto}</kbd></dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </Finestra>
  );
}
