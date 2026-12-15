// Wordmark Kinetica: la K parte in avanti e lascia una scia di tre linee (le stesse linee cinetiche del sito).

export function Logo({ className = "", tono = "scuro" }: { className?: string; tono?: "scuro" | "chiaro" }) {
  const scia = tono === "chiaro" ? "var(--color-cipria)" : "var(--color-arancio)";
  return (
    <span className={`inline-flex items-center font-display font-extrabold tracking-[-0.02em] leading-none ${className}`} role="img" aria-label="Kinetica">
      <svg aria-hidden="true" viewBox="0 0 26 20" className="h-[0.62em] w-auto mr-[0.06em] -translate-y-[0.02em]">
        <path d="M2 4h14M7 10h12M2 16h14" stroke={scia} strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <span aria-hidden="true" className="inline-block -skew-x-[14deg]">K</span>
      <span aria-hidden="true" className="logo-resto">INETICA</span>
    </span>
  );
}
