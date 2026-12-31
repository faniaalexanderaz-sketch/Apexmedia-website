/** Icone a tratto disegnate qui: niente caratteri usati come frecce o spunte. */
type P = { className?: string; size?: number };

export function Freccia({ className, size = 20 }: P) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" strokeLinejoin="miter">
      <path d="M3 10h13M11 4.5 16.5 10 11 15.5" />
    </svg>
  );
}

export function FrecciaSx({ className, size = 20 }: P) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" strokeLinejoin="miter">
      <path d="M17 10H4M9 4.5 3.5 10 9 15.5" />
    </svg>
  );
}

export function Spunta({ className, size = 20 }: P) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="square" strokeLinejoin="miter">
      <path d="M3.5 10.5 8 15l8.5-9.5" />
    </svg>
  );
}

export function Scarica({ className, size = 20 }: P) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" strokeLinejoin="miter">
      <path d="M10 3v10M5 9l5 5 5-5M3.5 17h13" />
    </svg>
  );
}
