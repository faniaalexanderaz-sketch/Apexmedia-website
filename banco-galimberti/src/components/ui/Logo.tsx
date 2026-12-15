// Marchio di Banco: uno scontrino con il bordo strappato e la riga del totale. Disegnato qui, niente immagini.
export function Marchio({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className={className}>
      <rect width="32" height="32" rx="7" fill="#1D2E6B" />
      <path d="M9 6h14v18.5l-1.75 1.5-1.75-1.5-1.75 1.5-1.75-1.5-1.75 1.5-1.75-1.5-1.75 1.5L9 24.5z" fill="#FBF8F1" />
      <path d="M12 10.5h8M12 13.5h5.5" stroke="#1D2E6B" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M12 19h8" stroke="#7A1F2B" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Logotipo({ sotto = true }: { sotto?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <Marchio />
      <span className="leading-none">
        <span className="block text-[19px] font-semibold tracking-[-0.02em] text-inchiostro">Banco</span>
        {sotto && <span className="mt-1 block text-[11.5px] text-grafite">Bottega Galimberti</span>}
      </span>
    </span>
  );
}
