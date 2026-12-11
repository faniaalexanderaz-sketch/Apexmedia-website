// Titolo diviso in lettere già sul server: l'animazione a maschera è CSS e parte al primo frame,
// così il titolo (elemento LCP) non aspetta JavaScript.
type Segmento = { t: string; em?: boolean };

export function Lettere({ righe, className, as: Tag = "h1" }: { righe: Segmento[][]; className?: string; as?: "h1" | "h2" }) {
  let i = 0;
  const testo = righe.map((r) => r.map((s) => s.t).join("")).join(" ");
  return (
    <Tag className={`lettere ${className ?? ""}`} aria-label={testo}>
      {righe.map((riga, k) => (
        <span key={k} className="riga" aria-hidden="true">
          {riga.map((seg, j) => {
            const parole = seg.t.split(/(\s+)/);
            const contenuto = parole.map((p, w) =>
              /^\s+$/.test(p) ? (
                " "
              ) : (
                <span key={w} className="parola">
                  {[...p].map((c, z) => (
                    <span key={z} className="l" style={{ "--i": i++ } as React.CSSProperties}>
                      {c}
                    </span>
                  ))}
                </span>
              ),
            );
            return seg.em ? <em key={j}>{contenuto}</em> : <span key={j}>{contenuto}</span>;
          })}
        </span>
      ))}
    </Tag>
  );
}
