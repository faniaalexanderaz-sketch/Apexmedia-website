import { larghezzaEm } from "@/lib/krona";

/** Titolo a manifesto: ogni riga è larga quanto la colonna (corpo calcolato dalla larghezza vera del font). */
export function Manifesto({ righe }: { righe: readonly string[] }) {
  return (
    <span className="manifesto">
      {righe.map((r, i) => (
        <span key={i} className="manifesto-riga" style={{ "--em": larghezzaEm(r).toFixed(3) } as React.CSSProperties}>
          {r}{" "}
        </span>
      ))}
    </span>
  );
}
