export function Spunta({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" className={`mt-0.5 flex-none text-rosso drop-shadow-[0_0_6px_rgb(226_59_51/0.6)] ${className}`} aria-hidden="true">
      <path d="m4 10.5 4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
