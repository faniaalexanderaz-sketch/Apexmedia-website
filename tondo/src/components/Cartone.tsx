import type { ReactNode } from "react";

/**
 * Il cartone della pizza visto dall'alto: coperchio con il marchio stampato e,
 * se c'è, il nome della pizza scritto a pennarello su un'etichetta.
 */
export function CoperchioCartone({ nome, className = "", piccolo = false }: { nome?: string; className?: string; piccolo?: boolean }) {
  return (
    <svg viewBox="0 0 320 320" className={className} role="img" aria-label={nome ? `Cartone con scritto ${nome}` : "Cartone della pizza"}>
      <rect x="6" y="12" width="308" height="302" rx="14" fill="rgba(26,26,26,.2)" />
      <rect x="2" y="2" width="308" height="302" rx="14" fill="#F6E7CF" stroke="#1A1A1A" strokeWidth="3" />
      {/* pieghe */}
      <path d="M22 22h268v262H22z" fill="none" stroke="#E8CFA8" strokeWidth="3" strokeDasharray="1 0" />
      <path d="M2 34h308" stroke="#E8CFA8" strokeWidth="2" />
      {/* fori di aerazione */}
      <rect x="40" y="16" width="22" height="7" rx="3.5" fill="#E8CFA8" />
      <rect x="250" y="16" width="22" height="7" rx="3.5" fill="#E8CFA8" />
      {/* stampa */}
      <circle cx="156" cy={nome ? 128 : 156} r={piccolo ? 74 : 86} fill="none" stroke="#2B3FBF" strokeWidth="5" />
      <text
        x="156"
        y={nome ? 140 : 168}
        textAnchor="middle"
        fontFamily="var(--f-unbounded), sans-serif"
        fontWeight="900"
        fontSize="31"
        fill="#2B3FBF"
        letterSpacing="-1"
      >
        TONDO
      </text>
      <text x="156" y={nome ? 166 : 194} textAnchor="middle" fontFamily="var(--f-onest), sans-serif" fontWeight="700" fontSize="9.5" fill="#2B3FBF" letterSpacing="1.2">
        PIZZA CONTEMPORANEA
      </text>
      {nome && (
        <g transform="rotate(-4 156 250)">
          <rect x="56" y="222" width="200" height="54" rx="8" fill="#FFFFFF" stroke="#1A1A1A" strokeWidth="2.5" />
          <text
            x="156"
            y="257"
            textAnchor="middle"
            fontFamily="var(--f-unbounded), sans-serif"
            fontWeight="800"
            fontSize={nome.length > 14 ? 15 : 20}
            fill="#1A1A1A"
          >
            {nome.length > 22 ? `${nome.slice(0, 21)}…` : nome}
          </text>
        </g>
      )}
    </svg>
  );
}

/** Contenitore a forma di cartone aperto: coperchio come linguetta, fondo con il contenuto. */
export function Cartone({ children, titolo, className = "" }: { children: ReactNode; titolo?: ReactNode; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <div
        aria-hidden="true"
        className="mx-3 h-5 rounded-t-[14px] border-x-[3px] border-t-[3px] border-[var(--color-nero)] bg-[var(--color-cartone-scuro)]"
      />
      <div className="relative rounded-[18px] border-[3px] border-[var(--color-nero)] bg-[var(--color-cartone)] shadow-[0_8px_0_rgb(26_26_26/0.2)]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-2 rounded-[12px] border-2 border-dashed border-[var(--color-cartone-scuro)]" />
        <div className="relative p-5 md:p-6">
          {titolo}
          {children}
        </div>
      </div>
    </div>
  );
}
