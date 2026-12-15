// Numeri che scorrono: ogni cifra è una colonna 0–9 che si sposta in verticale (solo transform).

export function Rotella({ testo, className = "" }: { testo: string; className?: string }) {
  return (
    <span className={`rotella ${className}`} aria-label={testo}>
      {testo.split("").map((c, i) =>
        /\d/.test(c) ? (
          <span key={i} className="rotella-cella" aria-hidden="true">
            <span className="rotella-colonna" style={{ transform: `translateY(${-Number(c) * 10}%)` }}>
              {"0123456789".split("").map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        ) : (
          <span key={i} aria-hidden="true">
            {c}
          </span>
        ),
      )}
    </span>
  );
}
