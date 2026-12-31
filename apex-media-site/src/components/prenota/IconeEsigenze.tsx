import type { EsigenzaId } from "@/data/videocall";

/* Iconcine di "Di cosa hai bisogno?": contorno nero spesso e campiture piene, come i disegni dei servizi (home/Disegni.tsx). */
const I = "var(--ink)";
const B = "#fff";
const G = "var(--giallo)";

const DISEGNI: Partial<Record<EsigenzaId, React.ReactNode>> = {
  sito: (
    <>
      <rect x="4" y="8" width="40" height="32" rx="4" fill={B} />
      <path d="M4 17h40" />
      <path d="M10 12.5h.1M15 12.5h.1" strokeWidth="3.4" />
      <rect x="11" y="23" width="14" height="11" fill={G} />
      <path d="M31 24h7M31 29h7M31 34h4" />
    </>
  ),
  app: (
    <>
      <rect x="13" y="3" width="22" height="42" rx="5" fill={B} />
      <path d="M21 39.5h6" />
      <rect x="18" y="10" width="5" height="5" fill={I} />
      <rect x="26" y="10" width="5" height="5" fill={G} strokeWidth="2" />
      <rect x="18" y="19" width="5" height="5" fill={G} strokeWidth="2" />
      <rect x="26" y="19" width="5" height="5" fill={I} />
      <path d="M18 31h12" />
    </>
  ),
  gestionale: (
    <>
      <rect x="5" y="9" width="38" height="34" rx="4" fill={B} />
      <path d="M5 19h38M15 4v9M33 4v9" />
      <path d="M12 26h6M21 26h6M30 26h6M12 34h6M21 34h6" strokeWidth="5" strokeLinecap="butt" />
      <path d="M30 34h6" stroke={G} strokeWidth="5" strokeLinecap="butt" />
    </>
  ),
  social: (
    <>
      <path d="M5 7h38v28H24l-9 9v-9H5Z" fill={B} />
      <path d="M24 29s-9-5.4-9-10.6a4.7 4.7 0 0 1 9-1.7 4.7 4.7 0 0 1 9 1.7C33 23.600 24 29 24 29Z" fill="#e01e4b" />
    </>
  ),
  performance: (
    <>
      <rect x="5" y="30" width="8" height="13" fill={B} />
      <rect x="17" y="23" width="8" height="20" fill={B} />
      <rect x="29" y="16" width="8" height="27" fill={B} />
      <path d="M5 21 18 12l7 4L42 5M33 4h10v10" strokeWidth="3.6" />
    </>
  ),
  completo: (
    <>
      <path d="M5 18h38v26H5Z" fill={B} />
      <path d="M2 11h44v9H2Z" fill={G} />
      <path d="M24 11v33M24 11C14 12 11 3 17 3s7 8 7 8 1-8 7-8 3 9-7 8Z" />
    </>
  ),
  offerta: (
    <>
      <path d="M4 23 23 4h20v20L24 44Z" fill={B} />
      <path d="M35 13h.1" strokeWidth="6" />
      <path d="m18 23 9 9M23 18l9 9" />
    </>
  ),
  consiglio: (
    <>
      <circle cx="24" cy="24" r="20" fill={B} />
      <path d="M17.500 18.500c0-9 13-9 13-1 0 5.500-6.500 5.500-6.500 11" strokeWidth="4" />
      <path d="M24 35.500h.1" strokeWidth="5" />
    </>
  ),
};

export function IconaEsigenza({ id }: { id: EsigenzaId }) {
  return (
    <svg viewBox="0 0 48 48" className="pr-icona" fill="none" stroke={I} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {DISEGNI[id]}
    </svg>
  );
}
