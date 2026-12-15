/** Monogramma inciso "CV": anello doppio con tacche, C e V intrecciate in Erode corsivo. */
export function Monogramma({ className = "", titolo = true }: { className?: string; titolo?: boolean }) {
  const tacche = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2;
    const r1 = 29.2;
    const r2 = i % 4 === 0 ? 26.6 : 27.8;
    return `M${(32 + Math.cos(a) * r1).toFixed(2)} ${(32 + Math.sin(a) * r1).toFixed(2)}L${(32 + Math.cos(a) * r2).toFixed(2)} ${(32 + Math.sin(a) * r2).toFixed(2)}`;
  }).join("");
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden={!titolo} role={titolo ? "img" : undefined} aria-label={titolo ? "Cascina Valbrina" : undefined}>
      <circle cx="32" cy="32" r="30.6" fill="none" stroke="currentColor" strokeWidth="1.1" />
      <path d={tacche} stroke="currentColor" strokeWidth="0.7" />
      <circle cx="32" cy="32" r="25.6" fill="none" stroke="currentColor" strokeWidth="0.6" />
      <text x="25.5" y="41" textAnchor="middle" fontFamily="var(--f-titolo)" fontStyle="italic" fontWeight="500" fontSize="27" fill="currentColor">
        C
      </text>
      <text x="37.5" y="44.5" textAnchor="middle" fontFamily="var(--f-titolo)" fontStyle="italic" fontWeight="400" fontSize="25" fill="currentColor">
        V
      </text>
      <path d="M20 49.5h24" stroke="currentColor" strokeWidth="0.6" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <Monogramma className="h-11 w-11 flex-none" titolo={false} />
      <span className="leading-none">
        <span className="block font-[family-name:var(--f-titolo)] text-[1.3rem] font-medium tracking-[-0.01em]">Cascina Valbrina</span>
        <span className="mt-1 hidden text-[0.6875rem] tracking-[0.16em] whitespace-nowrap uppercase opacity-80 sm:block">Vignale Monferrato · 1931</span>
      </span>
    </span>
  );
}
