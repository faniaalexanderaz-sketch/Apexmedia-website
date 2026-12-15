/** Marchio Tanaro Case: una casa disegnata come pianta (un solo tratto) e il nome in serif. */
export function Marchio({ className, compatto }: { className?: string; compatto?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className ?? ""}`}>
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square">
        <rect x="3" y="3" width="26" height="26" strokeWidth="2.6" />
        <path d="M3 17 H15 V29 M15 17 V3 M15 11 H29" />
        <path d="M21 11 A6 6 0 0 1 15 17" strokeWidth="1" />
        <path d="M7 29 h5" stroke="var(--color-albicocca)" strokeWidth="2.6" />
      </svg>
      {!compatto && (
        <span className="leading-none">
          <span className="serif block text-[1.2rem] font-medium tracking-[-0.01em]">Tanaro Case</span>
          <span className="mt-0.5 block text-[0.68rem] font-semibold uppercase tracking-[0.12em] opacity-70">Alessandria · CRM</span>
        </span>
      )}
    </span>
  );
}
