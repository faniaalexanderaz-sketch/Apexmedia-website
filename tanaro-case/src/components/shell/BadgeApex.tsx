"use client";

import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { Finestra } from "@/components/ui/Finestra";

export function BadgeApex({ className }: { className?: string }) {
  const [aperta, setAperta] = useState(false);
  return (
    <>
      <button onClick={() => setAperta(true)} className={`btn btn-s justify-start gap-2 font-medium text-carbone-3 hover:bg-carbone/5 hover:text-carbone ${className ?? ""}`}>
        <span className="h-1.5 w-1.5 rounded-full bg-albicocca" aria-hidden />
        Demo · Apex Media
      </button>
      <Finestra aperta={aperta} onChiudi={() => setAperta(false)} titolo="Un CRM fatto su misura per la tua agenzia, non un software generico da adattare." larghezza={480}>
        <p className="text-carbone-2">
          Tanaro Case non esiste: è una demo di Apex Media con dati inventati. Il match automatico, la pipeline e l&apos;agenda si costruiscono intorno a come lavora la tua agenzia, con i tuoi quartieri e le tue provvigioni.
        </p>
        <a href="https://infoapex.eu" target="_blank" rel="noopener" className="btn btn-azione mt-5 w-full">
          Parla con Apex Media <ArrowUpRight size={16} />
        </a>
      </Finestra>
    </>
  );
}
