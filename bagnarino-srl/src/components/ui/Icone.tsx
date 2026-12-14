/* Icone disegnate a mano per questo sito: tratto 1.6, angoli tondi. Solo dove servono
   a riconoscere un'azione (chiama, scrivi, richiamami), mai come decorazione. */

type P = { className?: string };

export function Freccia({ className }: P) {
  return (
    <svg viewBox="0 0 18 18" className={className} aria-hidden="true" focusable="false">
      <path d="M2.5 9h12.2M10 4.2 14.8 9 10 13.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Cornetta({ className }: P) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true" focusable="false">
      <path
        d="M6.4 2.8 4.2 3.4c-.8.2-1.3 1-1.2 1.8.6 5.6 4.9 10 10.5 10.7.8.1 1.6-.4 1.8-1.2l.6-2.2c.2-.6-.1-1.2-.7-1.5l-2.5-1.1c-.5-.2-1.1-.1-1.5.3l-.9 1c-1.8-.9-3.2-2.3-4.1-4.1l1-.9c.4-.4.5-1 .3-1.5L7.9 3.5c-.3-.6-.9-.9-1.5-.7Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Fumetto con cornetta: "scrivici su WhatsApp" senza copiare il marchio */
export function Messaggio({ className }: P) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true" focusable="false">
      <path
        d="M10 2.6a7.4 7.4 0 0 0-6.4 11.1L2.7 17.3l3.7-.9A7.4 7.4 0 1 0 10 2.6Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M7.2 7.3c.2 1.9 1.6 3.6 3.6 4.4l.9-.9 1.3.6-.3 1.1c-2.6-.2-5-2.6-5.2-5.2l1.1-.3.6 1.3-.9.9" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

/** Freccia che torna indietro verso una cornetta: "ti richiamiamo noi" */
export function Richiamo({ className }: P) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true" focusable="false">
      <path d="M16.5 7.5V3.5h-4M16.5 3.5l-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M5.6 4.4 4.1 4.8c-.6.2-1 .8-.9 1.4.5 4.4 3.9 7.9 8.3 8.4.6.1 1.2-.3 1.4-.9l.4-1.5c.1-.5-.1-1-.6-1.2l-1.9-.8c-.4-.2-.9-.1-1.2.2l-.6.7A7 7 0 0 1 6.1 8l.7-.6c.3-.3.4-.8.2-1.2l-.8-1.9c-.2-.4-.7-.7-1.2-.6Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Altoparlante({ acceso, className }: P & { acceso: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true" focusable="false">
      <path d="M3 7.6h2.8L9.6 4.4v11.2L5.8 12.4H3Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      {acceso ? (
        <path d="M12.6 7.2a3.6 3.6 0 0 1 0 5.6M14.8 5a6.6 6.6 0 0 1 0 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      ) : (
        <path d="m12.8 7.8 4.4 4.4M17.2 7.8l-4.4 4.4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function Avviso({ className }: P) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true" focusable="false">
      <circle cx="8" cy="8" r="6.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 4.6v4.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="8" cy="11.3" r="0.95" fill="currentColor" />
    </svg>
  );
}

export function Esterno({ className }: P) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true" focusable="false">
      <path d="M6 3.5H3.5v9h9V10M9 3.5h3.5V7M12.5 3.5 7.5 8.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
