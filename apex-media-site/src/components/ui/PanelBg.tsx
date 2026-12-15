/**
 * Fondo pieno delle sezioni a colore: un blocco netto, da bordo a bordo, come le grafiche.
 * Niente angoli curvi e niente allargamento allo scroll (scartati dal titolare).
 * La sezione che lo contiene deve avere `relative isolate`.
 */
export function PanelBg({ className = "bg-ink" }: { className?: string }) {
  return <div aria-hidden="true" className={`absolute inset-0 -z-10 ${className}`} />;
}
