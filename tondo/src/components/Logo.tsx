/** "Tondo" con la O fatta a pizza. */
export function Logo({ className = "", grande = false }: { className?: string; grande?: boolean }) {
  return (
    <span className={`logo inline-flex items-center font-[family-name:var(--font-titolo)] font-black tracking-[-0.04em] leading-none ${className}`}>
      <span>T</span>
      <svg viewBox="-12 -12 24 24" className={grande ? "logo-o mx-[0.02em] h-[0.82em] w-[0.82em]" : "logo-o mx-[0.03em] h-[0.8em] w-[0.8em]"} aria-hidden="true">
        <circle r="11.5" fill="#E9B872" />
        <circle r="11.5" fill="none" stroke="#1A1A1A" strokeWidth="1.6" />
        <circle r="8" fill="#E5482F" />
        <circle cx="-3" cy="-2.5" r="2.2" fill="#FFF6E9" />
        <circle cx="3.2" cy="1" r="1.9" fill="#FFF6E9" />
        <circle cx="-0.8" cy="4" r="1.6" fill="#FFF6E9" />
        <path d="M2.5 -5.2 q1.6 -0.6 2.4 0.8 q-1.5 0.7 -2.4 -0.8z" fill="#3E8E3A" />
      </svg>
      <span>ndo</span>
      <span className="sr-only">Tondo, pizza contemporanea</span>
    </span>
  );
}
