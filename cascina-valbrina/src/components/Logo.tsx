/** Sigillo "CV": due capitali incise dentro un'etichetta rettangolare. */
export function Monogramma({ className = "", titolo = true }: { className?: string; titolo?: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden={!titolo} role={titolo ? "img" : undefined} aria-label={titolo ? "Cascina Valbrina" : undefined}>
      <rect x="6.5" y="6.5" width="51" height="51" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <rect x="10.5" y="10.5" width="43" height="43" fill="none" stroke="currentColor" strokeWidth="0.6" />
      <text x="32" y="40.5" textAnchor="middle" fontFamily="var(--f-titolo)" fontSize="22" letterSpacing="2" fill="currentColor">
        CV
      </text>
    </svg>
  );
}

/** Il marchio è il nome scritto in Marcellus: niente disegno accanto. */
export function Logo({ className = "" }: { className?: string }) {
  return <span className={`marchio ${className}`}>Cascina Valbrina</span>;
}
