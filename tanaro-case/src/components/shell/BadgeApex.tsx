"use client";

import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { Finestra } from "@/components/ui/Finestra";

export function BadgeApex({ className }: { className?: string }) {
  const [aperta, setAperta] = useState(false);
  return (
    <>
      <button onClick={() => setAperta(true)} className={`btn btn-s justify-start gap-2 font-medium text-carbone-2 hover:bg-nebbia hover:text-carbone ${className ?? ""}`}>
        <span className="h-2 w-2 rounded-full bg-cobalto" aria-hidden />
        Demo · Apex Media
      </button>
      <Finestra aperta={aperta} onChiudi={() => setAperta(false)} titolo="Sito dimostrativo" larghezza={480}>
        <p className="text-carbone-2">
          Immobiliare Bellingeri non esiste: è una demo di Apex Media con dati inventati. Un gestionale così si costruisce su misura: match automatico, pipeline e agenda seguono come lavora la tua agenzia, con i tuoi quartieri e le tue provvigioni.
        </p>
        <a href="https://infoapex.eu" target="_blank" rel="noopener" className="btn btn-azione mt-5 w-full">
          Parla con Apex Media <ArrowUpRight size={16} />
        </a>
      </Finestra>
    </>
  );
}
