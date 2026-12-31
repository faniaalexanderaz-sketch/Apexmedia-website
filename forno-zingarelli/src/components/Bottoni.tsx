"use client";

import { useBanco, type Scheda } from "./Stato";

export function ApriBanco({
  scheda,
  className,
  id,
  children,
}: {
  scheda: Scheda;
  className?: string;
  id?: string;
  children: React.ReactNode;
}) {
  const { apri } = useBanco();
  return (
    <button type="button" id={id} className={className} onClick={() => apri(scheda)}>
      {children}
    </button>
  );
}
