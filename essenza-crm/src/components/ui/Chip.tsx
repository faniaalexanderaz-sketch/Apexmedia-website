"use client";

/** Scelta rapida a pulsante (gruppo radio): stato, operatrice, pagamento. */
export function Chip({ active, onClick, children, className = "" }: { active: boolean; onClick: () => void; children: React.ReactNode; className?: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={`min-h-11 rounded-full border px-4 py-2 text-center text-[14px] transition-colors duration-150 ${active ? "on-pine border-pine bg-pine text-on-pine" : "border-line-strong bg-surface text-ink hover:border-ink-2"} ${className}`}
    >
      {children}
    </button>
  );
}
