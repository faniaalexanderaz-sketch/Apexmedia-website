"use client";

import { ID_CLIENTE_DEMO } from "@/data/seed";
import { useDati } from "@/components/ui/Avvio";
import { getMember } from "@/lib/repo";

/** La cliente con cui si entra nella demo. */
export function useCliente() {
  const dati = useDati();
  const io = dati ? getMember(dati, ID_CLIENTE_DEMO) : undefined;
  return { dati, io };
}

export function TestataArea({ titolo, sotto, children }: { titolo: string; sotto?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="px-5 pb-4 pt-[calc(1.5rem+env(safe-area-inset-top))]">
      <h1 className="titolo-m text-[1.9rem]">{titolo}</h1>
      {sotto && <p className="mt-1 text-grafite-2">{sotto}</p>}
      {children}
    </header>
  );
}
