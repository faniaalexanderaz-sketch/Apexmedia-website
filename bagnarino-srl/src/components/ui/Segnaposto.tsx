import { isDaCompilare, type Testo } from "@/config/site";

/** Mostra un testo, oppure un riquadro tratteggiato ben visibile se il dato manca ancora */
export function Valore({ v }: { v: Testo }) {
  if (isDaCompilare(v)) return <Segnaposto>{v.daCompilare}</Segnaposto>;
  return <>{v}</>;
}

export function Segnaposto({ children }: { children: React.ReactNode }) {
  return (
    <span className="segnaposto" title="Dato da compilare prima della pubblicazione">
      [[DA_COMPILARE: {children}]]
    </span>
  );
}
