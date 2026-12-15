// Icone disegnate a mano (tratto 1.8, angoli arrotondati). Nessuna libreria, nessuna emoji.

const P: Record<string, React.ReactNode> = {
  casa: <path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z" />,
  calendario: (
    <>
      <rect x="4" y="5.5" width="16" height="14.5" rx="2" />
      <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
    </>
  ),
  qr: (
    <>
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <path d="M14 14h2.5v2.5H14zM17.5 17.5H20V20h-2.5zM14 20h1M20 14v1" />
    </>
  ),
  grafico: <path d="M5 20V11M10 20V6M15 20v-7M20 20V9M3.5 20.5h17" />,
  utente: (
    <>
      <circle cx="12" cy="8.5" r="3.8" />
      <path d="M4.5 20c1-3.6 4-5.5 7.5-5.5s6.5 1.9 7.5 5.5" />
    </>
  ),
  colonne: (
    <>
      <rect x="3.5" y="4.5" width="5" height="15" rx="1.2" />
      <rect x="9.5" y="4.5" width="5" height="10" rx="1.2" />
      <rect x="15.5" y="4.5" width="5" height="12.5" rx="1.2" />
    </>
  ),
  persone: (
    <>
      <circle cx="9" cy="8.5" r="3.3" />
      <path d="M3 19.5c.8-3.1 3.2-4.8 6-4.8s5.2 1.7 6 4.8M15.5 5.6a3.3 3.3 0 0 1 0 6M17.5 14.9c1.7.6 3 2 3.5 4.6" />
    </>
  ),
  euro: <path d="M17.5 6.5A6.5 6.5 0 0 0 7 12a6.5 6.5 0 0 0 10.5 5.5M4.5 10.5h8M4.5 13.5h8" />,
  impostazioni: (
    <>
      <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
      <circle cx="15" cy="7" r="2" />
      <circle cx="9" cy="17" r="2" />
    </>
  ),
  dashboard: (
    <>
      <rect x="4" y="4" width="7" height="9" rx="1.5" />
      <rect x="13" y="4" width="7" height="5" rx="1.5" />
      <rect x="13" y="11" width="7" height="9" rx="1.5" />
      <rect x="4" y="15" width="7" height="5" rx="1.5" />
    </>
  ),
  telefono: <path d="M6.5 4h3l1.5 4-2 1.3a10 10 0 0 0 5.7 5.7L16 13l4 1.5v3a2 2 0 0 1-2 2A15 15 0 0 1 4.5 6a2 2 0 0 1 2-2z" />,
  messaggio: <path d="M5 18.5V6.5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2H9.5z" />,
  chat: (
    <>
      <path d="M12 4a8 8 0 0 0-6.9 12L4 20l4.1-1.1A8 8 0 1 0 12 4z" />
      <path d="M9 10.5c.3 1.6 2 3.4 3.8 3.9l1-.9 1.6.8" />
    </>
  ),
  nota: (
    <>
      <path d="M6 4h9l3 3v13H6z" />
      <path d="M9 10h6M9 13.5h6M9 17h3.5" />
    </>
  ),
  freccia: <path d="M5 12h14M13 6l6 6-6 6" />,
  indietro: <path d="M19 12H5M11 6l-6 6 6 6" />,
  giu: <path d="M6 9l6 6 6-6" />,
  destra: <path d="M9 6l6 6-6 6" />,
  sinistra: <path d="M15 6l-6 6 6 6" />,
  chiudi: <path d="M6 6l12 12M18 6 6 18" />,
  piu: <path d="M12 5v14M5 12h14" />,
  cerca: (
    <>
      <circle cx="11" cy="11" r="6" />
      <path d="M15.5 15.5 20 20" />
    </>
  ),
  scarica: <path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14" />,
  attenzione: (
    <>
      <path d="M12 4 3 19.5h18z" />
      <path d="M12 10v4M12 16.8v.2" />
    </>
  ),
  ok: <path d="M5 12.5 10 17.5 19 7" />,
  orologio: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  trascina: <path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" strokeWidth="3" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  esci: <path d="M14 4.5h4a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5h-4M10 8l-4 4 4 4M6 12h9" />,
  ricomincia: <path d="M5 12a7 7 0 1 0 2.1-5M5 4.5V8h3.5" />,
  persona_piu: (
    <>
      <circle cx="10" cy="8.5" r="3.6" />
      <path d="M3.5 19.5c.9-3.3 3.5-5 6.5-5 1.5 0 2.9.4 4 1.2M18 13.5v6M15 16.5h6" />
    </>
  ),
  fuoco: <path d="M12 3.5c.5 3-3.5 5-3.5 9A3.5 3.5 0 0 0 12 16a3.5 3.5 0 0 0 3.5-3.5c0-1.2-.5-2-1-2.6M12 20.5a6.5 6.5 0 0 1-6.5-6.5c0-5 5-6.5 6.5-10.5 1.5 3 6.5 5.5 6.5 10.5a6.5 6.5 0 0 1-6.5 6.5z" />,
  info: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 11v5M12 8v.2" />
    </>
  ),
  lista: <path d="M9 7h11M9 12h11M9 17h11M4.5 7h.01M4.5 12h.01M4.5 17h.01" />,
  pin: (
    <>
      <path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 12 3.5 6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.3" />
    </>
  ),
};

export type NomeIcona = keyof typeof P;

export function Icona({ nome, size = 20, className = "", titolo }: { nome: NomeIcona; size?: number; className?: string; titolo?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
      aria-hidden={titolo ? undefined : true}
      role={titolo ? "img" : undefined}
      aria-label={titolo}
    >
      {P[nome]}
    </svg>
  );
}
