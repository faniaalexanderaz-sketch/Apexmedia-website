"use client";

import { useEffect, useState } from "react";
import { useAvviso } from "@/lib/vola";
import { useNegozio } from "@/lib/store";

export function Avviso() {
  const { testo, n } = useAvviso();
  const apri = useNegozio((s) => s.apriCarrello);
  const [visibile, setVisibile] = useState(false);
  useEffect(() => {
    if (!n) return;
    setVisibile(true);
    const t = setTimeout(() => setVisibile(false), 3800);
    return () => clearTimeout(t);
  }, [n]);
  return (
    <div aria-live="polite" className="pointer-events-none fixed top-[calc(var(--header)+0.75rem)] right-3 z-50 md:right-6">
      {visibile && (
        <div className="pointer-events-auto flex items-center gap-4 border border-inchiostro bg-carta py-2 pr-2 pl-4 text-[0.9375rem]">
          <span>{testo}</span>
          <button type="button" className="btn btn-linea btn-piccolo" onClick={() => apri(true)}>
            Vedi carrello
          </button>
        </div>
      )}
    </div>
  );
}
