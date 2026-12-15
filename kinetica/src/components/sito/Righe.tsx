// Titolo diviso in righe con maschera: ogni riga sale da sotto il proprio bordo.
// "subito" = animazione CSS al caricamento (hero); altrimenti la fa GSAP quando entra nello schermo.

export function Righe({ righe, as: Tag = "h2", className = "", subito = false, ritardo = 0, id }: { righe: React.ReactNode[]; as?: "h1" | "h2" | "h3"; className?: string; subito?: boolean; ritardo?: number; id?: string }) {
  return (
    <Tag id={id} className={className} data-righe={subito ? undefined : ""}>
      {righe.map((r, i) => (
        <span key={i} className="riga">
          <span className={subito ? "riga-dentro riga-subito" : "riga-dentro"} style={subito ? { animationDelay: `${ritardo + i * 90}ms` } : undefined}>
            {r}
          </span>
        </span>
      ))}
    </Tag>
  );
}
