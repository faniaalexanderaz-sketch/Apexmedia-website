"use client";

import { useBanco, type Scheda } from "./Stato";

export function ApriBanco({
  scheda,
  className,
  children,
}: {
  scheda: Scheda;
  className?: string;
  children: React.ReactNode;
}) {
  const { apri } = useBanco();
  return (
    <button type="button" className={className} onClick={() => apri(scheda)}>
      {children}
    </button>
  );
}
