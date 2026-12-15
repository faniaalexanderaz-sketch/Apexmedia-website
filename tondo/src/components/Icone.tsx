import type { Allergene } from "@/data/tipi";

type P = { size?: number; className?: string };
const base = (size = 22) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
});

export const IcoCartone = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M3 9.5 12 5l9 4.5v8L12 21l-9-3.5z" />
    <path d="M3 9.5 12 13l9-3.5M12 13v8" />
  </svg>
);
export const IcoPiu = ({ size, className }: P) => (
  <svg {...base(size)} className={className} strokeWidth={2.6}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const IcoMeno = ({ size, className }: P) => (
  <svg {...base(size)} className={className} strokeWidth={2.6}>
    <path d="M5 12h14" />
  </svg>
);
export const IcoChiudi = ({ size, className }: P) => (
  <svg {...base(size)} className={className} strokeWidth={2.6}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);
export const IcoFreccia = ({ size, className }: P) => (
  <svg {...base(size)} className={className} strokeWidth={2.4}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
export const IcoIndietro = ({ size, className }: P) => (
  <svg {...base(size)} className={className} strokeWidth={2.4}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);
export const IcoSpunta = ({ size, className }: P) => (
  <svg {...base(size)} className={className} strokeWidth={3}>
    <path d="M5 12.5 10 17l9-10" />
  </svg>
);
export const IcoTelefono = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
  </svg>
);
export const IcoMatita = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M4 20h4L19 9l-4-4L4 16z" />
    <path d="m13.5 6.5 4 4" />
  </svg>
);
export const IcoCestino = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
  </svg>
);
export const IcoDado = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
    <circle cx="8.5" cy="8.5" r="1.1" fill="currentColor" />
    <circle cx="15.5" cy="15.5" r="1.1" fill="currentColor" />
    <circle cx="12" cy="12" r="1.1" fill="currentColor" />
  </svg>
);
export const IcoPin = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);
export const IcoRipeti = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5" />
  </svg>
);
export const IcoCasa = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" />
  </svg>
);

/* ---------- Allergeni: pittogrammi semplici, sempre con il nome accanto o in title ---------- */
export const NOMI_ALLERGENI: Record<Allergene, string> = {
  glutine: "Glutine",
  latte: "Latte e lattosio",
  uova: "Uova",
  "frutta-guscio": "Frutta a guscio",
  pesce: "Pesce",
  solfiti: "Solfiti",
  sedano: "Sedano",
  senape: "Senape",
  soia: "Soia",
};

const DISEGNI: Record<Allergene, React.ReactNode> = {
  glutine: (
    <>
      <path d="M12 21V8" />
      <path d="M12 8c-2.5 0-3.5-2-3.5-4 2.5 0 3.5 2 3.5 4zM12 8c2.5 0 3.5-2 3.5-4-2.5 0-3.5 2-3.5 4z" />
      <path d="M12 13c-2.5 0-3.5-2-3.5-4 2.5 0 3.5 2 3.5 4zM12 13c2.5 0 3.5-2 3.5-4-2.5 0-3.5 2-3.5 4z" />
      <path d="M12 18c-2.5 0-3.5-2-3.5-4 2.5 0 3.5 2 3.5 4zM12 18c2.5 0 3.5-2 3.5-4-2.5 0-3.5 2-3.5 4z" />
    </>
  ),
  latte: (
    <>
      <path d="M9 3h6M9.5 3v3L7 10v10a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V10l-2.5-4V3" />
      <path d="M7 13h10" />
    </>
  ),
  uova: <path d="M12 3c3.5 0 6 6 6 10a6 6 0 0 1-12 0c0-4 2.5-10 6-10z" />,
  "frutta-guscio": (
    <>
      <path d="M12 4c4 0 7 3 7 7 0 5-3.5 9-7 9s-7-4-7-9c0-4 3-7 7-7z" />
      <path d="M12 4v16M8.5 8c1 1.5 1 3 0 4.5M15.5 8c-1 1.5-1 3 0 4.5" />
    </>
  ),
  pesce: (
    <>
      <path d="M3 12c3-4.5 8-5.5 12-3.5L20 6v12l-5-2.5C11 17.5 6 16.5 3 12z" />
      <circle cx="8" cy="11" r="0.6" fill="currentColor" />
    </>
  ),
  solfiti: (
    <>
      <path d="M8 3h8l-1 7a3 3 0 0 1-6 0z" />
      <path d="M12 13v7M8.5 21h7" />
    </>
  ),
  sedano: (
    <>
      <path d="M9 21V9M12 21V6M15 21V9" />
      <path d="M12 6c-1-2-3-3-5-2.5M12 6c1-2 3-3 5-2.5" />
    </>
  ),
  senape: (
    <>
      <path d="M9 3h6v4l2 2v12H7V9l2-2z" />
      <path d="M7 13h10" />
    </>
  ),
  soia: (
    <>
      <path d="M6 18c-1-5 2-11 8-13 2 4 1 11-4 14-1.5.8-3 .5-4-1z" />
      <circle cx="10" cy="13" r="1.4" />
      <circle cx="12.5" cy="9" r="1.4" />
    </>
  ),
};

export function IcoAllergene({ a, size = 20 }: { a: Allergene; size?: number }) {
  return (
    <svg {...base(size)} strokeWidth={1.8} role="img" aria-label={NOMI_ALLERGENI[a]}>
      <title>{NOMI_ALLERGENI[a]}</title>
      {DISEGNI[a]}
    </svg>
  );
}

/* ---------- Simboli dei filtri ---------- */
export const IcoFoglia = ({ size = 16, className }: P) => (
  <svg {...base(size)} className={className} strokeWidth={2.2}>
    <path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15" />
    <path d="M5 19 13 11" />
  </svg>
);
export const IcoPeperoncino = ({ size = 16, className }: P) => (
  <svg {...base(size)} className={className} strokeWidth={2.2}>
    <path d="M14 7c3 0 5 2 5 5 0 6-8 9-14 9 5-2 6-6 6-9 0-3 1-5 3-5z" />
    <path d="M14 7c0-2 1-3 3-4" />
  </svg>
);
export const IcoGoccia = ({ size = 16, className }: P) => (
  <svg {...base(size)} className={className} strokeWidth={2.2}>
    <path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z" />
    <path d="M4 4l16 16" />
  </svg>
);
