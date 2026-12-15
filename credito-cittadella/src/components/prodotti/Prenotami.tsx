"use client";

import { useRouter } from "next/navigation";
import type { IdMotivo } from "@data/consulenti";
import { useBanca } from "@/lib/store";

/** Bottone che porta alla prenotazione con motivo e nota già scritti. Nessun modulo con dati personali qui. */
export function Prenotami({ motivo, nota, children, className = "btn btn-primario" }: { motivo: IdMotivo; nota: string; children: React.ReactNode; className?: string }) {
  const router = useRouter();
  const setPrecompila = useBanca((s) => s.setPrecompila);
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        setPrecompila({ motivo, nota });
        router.push("/prenota");
      }}
    >
      {children}
    </button>
  );
}
