// Marchio di Banco: uno scontrino con il bordo strappato e la riga del totale. Disegnato qui, niente immagini.
export function Marchio({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className={className}>
      <rect width="32" height="32" rx="5" fill="#C4122F" />
      <path d="M9 6h14v18.5l-1.75 1.5-1.75-1.5-1.75 1.5-1.75-1.5-1.75 1.5-1.75-1.5-1.75 1.5L9 24.5z" fill="#FFFFFF" />
      <path d="M12 10.5h8M12 13.5h5.5" stroke="#1B2340" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M12 19h8" stroke="#1B2340" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Logotipo({ sotto = true }: { sotto?: boolean }) {
  return (
    <span className="flex items-center gap-2.5 text-inherit">
      <Marchio />
      <span className="leading-none">
        <span className="block text-[21px] font-extrabold tracking-[-0.03em]">Banco</span>
        {sotto && <span className="mt-1 block text-[13px] opacity-75">Bottega Galimberti</span>}
      </span>
    </span>
  );
}
