/** Il gancio d'ottone della gruccia: passa sopra la stanga e scende nel legno. */
export function Gancio({ classe, sinistra }: { classe?: string; sinistra?: string }) {
  return (
    <svg className={classe} style={sinistra ? { left: sinistra } : undefined} viewBox="0 0 30 52" aria-hidden="true">
      <path d="M4 17 C2 7 9 2.5 15.5 2.5 C23 2.5 27.5 8 26 15 C24.6 21.5 15 23 15 31 V52" fill="none" stroke="#5f4d2b" strokeWidth="4.2" strokeLinecap="round" />
      <path d="M4 17 C2 7 9 2.5 15.5 2.5 C23 2.5 27.5 8 26 15 C24.6 21.5 15 23 15 31 V52" fill="none" stroke="#cdb27a" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
