/**
 * Titolo diviso in parole già sul server: ogni parola sale da una maschera con un ritardo
 * crescente, solo CSS. Parte al primo disegno della pagina, senza aspettare JavaScript.
 */
type Parte = { testo: string; em?: boolean };

export function TitoloParole({ parti, id, className }: { parti: Parte[]; id?: string; className?: string }) {
  let i = 0;
  return (
    <h1 id={id} className={className}>
      {parti.map((p, k) => {
        const parole = p.testo.split(" ").filter(Boolean);
        const contenuto = parole.map((w, j) => (
          <span key={j}>
            <span className="parola">
              <span style={{ "--i": i++ } as React.CSSProperties}>{w}</span>
            </span>
            {j < parole.length - 1 || k < parti.length - 1 ? " " : ""}
          </span>
        ));
        return p.em ? <em key={k}>{contenuto}</em> : <span key={k}>{contenuto}</span>;
      })}
    </h1>
  );
}
