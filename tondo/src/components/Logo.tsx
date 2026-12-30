/** Il marchio: TONDO in un'etichetta piena, come il timbro su un pacco. */
export function Logo({ className = "", chiaro = false }: { className?: string; chiaro?: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-[4px] px-[0.32em] pt-[0.1em] pb-[0.06em] font-[family-name:var(--font-titolo)] leading-none font-extrabold tracking-[0.01em] uppercase italic ${chiaro ? "bg-[var(--color-giallo)] text-[var(--color-nero)]" : "bg-[var(--color-nero)] text-[var(--color-giallo)]"} ${className}`}
    >
      Tondo
      <span className="sr-only">, pizza d&apos;asporto</span>
    </span>
  );
}
