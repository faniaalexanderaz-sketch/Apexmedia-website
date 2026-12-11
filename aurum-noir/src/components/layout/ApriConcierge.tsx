"use client";
// Apre il pannello del Concierge da qualunque punto della pagina.
export function ApriConcierge({ children, className, interesse }: { children: React.ReactNode; className?: string; interesse?: string }) {
  return (
    <button type="button" className={className} data-magnetico="0.2" data-interesse={interesse} onClick={() => window.dispatchEvent(new Event("an-concierge"))}>
      {children}
    </button>
  );
}
