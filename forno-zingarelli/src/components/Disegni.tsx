// Forme disegnate a mano: pomodori, basilico, fiamma, peperoncino. Tutte decorative (aria-hidden),
// tranne i badge del menu che hanno il loro testo per gli screen reader.

type P = { className?: string; style?: React.CSSProperties };

export function Pomodoro({ className, style }: P) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden="true" focusable="false">
      <path d="M50 19C73 16 91 33 89 56C87 79 69 93 48 91C26 89 10 75 12 53C14 33 29 21 50 19Z" fill="var(--pomodoro)" />
      <path d="M50 19C73 16 91 33 89 56C87 79 69 93 48 91" fill="none" stroke="#A51A14" strokeWidth="5" strokeLinecap="round" opacity=".45" />
      <path d="M27 44C29 35 36 29 44 28" fill="none" stroke="var(--crema)" strokeWidth="5" strokeLinecap="round" opacity=".75" />
      <path d="M50 24L43 10L51 17L58 7L56 19L70 16L58 26L65 34L51 29L42 37L45 26L31 28Z" fill="var(--basilico)" />
    </svg>
  );
}

export function Basilico({ className, style }: P) {
  return (
    <svg viewBox="0 0 100 60" className={className} style={style} aria-hidden="true" focusable="false">
      <path d="M3 33C19 7 60 -1 97 25C72 52 31 61 3 33Z" fill="var(--basilico)" />
      <path d="M7 33C37 31 63 28 93 26" fill="none" stroke="#1D5A21" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M30 31C36 22 43 17 50 15M48 29C54 22 61 18 69 17M33 32C39 39 46 43 55 44M54 30C60 36 67 39 75 38" fill="none" stroke="#1D5A21" strokeWidth="1.8" strokeLinecap="round" opacity=".8" />
      <path d="M18 27C26 18 38 13 50 11" fill="none" stroke="#5DAA5F" strokeWidth="3" strokeLinecap="round" opacity=".55" />
    </svg>
  );
}

export function Fiamma({ className, style }: P) {
  return (
    <svg viewBox="0 0 60 90" className={className} style={style} aria-hidden="true" focusable="false">
      <path d="M30 88C10 86 2 68 8 52C12 42 21 37 18 23C28 29 31 39 30 45C35 30 41 18 38 2C55 16 61 40 57 58C54 76 46 88 30 88Z" fill="var(--arancio)" />
      <path d="M30 86C19 84 15 74 19 64C22 57 28 55 27 46C36 53 42 63 41 74C40 82 36 86 30 86Z" fill="var(--pomodoro)" />
    </svg>
  );
}

export function Peperoncino({ className, titolo }: { className?: string; titolo?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} role={titolo ? "img" : undefined} aria-hidden={titolo ? undefined : true} aria-label={titolo} focusable="false">
      <path d="M18.5 5.5C20.5 9.5 19.3 15 14.4 18.8C10.4 21.8 5.2 22 2.8 21.2C7 19.3 11 16.2 12.9 11.4C14 8.4 15.3 6.3 18.5 5.5Z" fill="var(--pomodoro)" />
      <path d="M18.3 5.7C18.1 3.6 19.6 2.3 21.4 2.2" fill="none" stroke="var(--basilico)" strokeWidth="2" strokeLinecap="round" />
      <path d="M16.4 5.9C17.4 5 18.6 4.9 19.8 5.6" fill="none" stroke="var(--basilico)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function Foglia({ className, titolo }: { className?: string; titolo?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} role={titolo ? "img" : undefined} aria-hidden={titolo ? undefined : true} aria-label={titolo} focusable="false">
      <path d="M3.5 20.5C3 12 8 4.2 20.8 3.2C21.4 13.8 14.8 20.4 3.5 20.5Z" fill="var(--basilico)" />
      <path d="M4 20C8.5 15 12.5 11 17.5 6.5" fill="none" stroke="var(--crema)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** Scintilla a otto punte: separatore della striscia che scorre. */
export function Scintilla({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path d="M12 1.5L13.6 9L20.5 4.6L15.6 11L23 12.4L15.5 13.6L19.8 20.4L13.4 15.4L12 23L10.4 15.4L4 20.2L8.5 13.5L1 12L8.4 10.6L3.8 4.2L10.5 8.8Z" fill="currentColor" />
    </svg>
  );
}

/** Tratto a pennello sotto la categoria attiva del menu. */
export function Pennellata({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 14" preserveAspectRatio="none" className={className} aria-hidden="true" focusable="false">
      <path d="M3 9C40 4 86 3 128 5C152 6 176 7 197 5C176 10 150 12 120 11C80 10 40 12 3 9Z" fill="currentColor" />
    </svg>
  );
}
