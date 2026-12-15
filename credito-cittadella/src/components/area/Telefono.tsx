import { stella } from "@/lib/pianta";

/** Telefono illustrato (design originale) con la richiesta di conferma dell'app Cittadella. */
export function Telefono({ importo, className = "" }: { importo?: string; className?: string }) {
  return (
    <svg viewBox="0 0 200 380" className={className} aria-hidden="true">
      <rect x="6" y="4" width="188" height="372" rx="30" fill="#12263F" />
      <rect x="14" y="12" width="172" height="356" rx="23" fill="#F7F3EA" />
      <rect x="78" y="20" width="44" height="9" rx="4.5" fill="#12263F" />
      <g transform="translate(100 92)">
        <path d={stella(30)} fill="none" stroke="#B08D57" strokeWidth="1.3" />
        <path d={stella(30)} fill="none" stroke="#12263F" strokeWidth="0.6" transform="scale(.55)" />
      </g>
      <text x="100" y="150" textAnchor="middle" style={{ font: "600 12px var(--f-sans)", fill: "#12263F" }}>Cittadella</text>
      <text x="100" y="178" textAnchor="middle" style={{ font: "500 15px var(--f-serif)", fill: "#12263F" }}>Confermi l&apos;operazione?</text>
      <text x="100" y="198" textAnchor="middle" style={{ font: "400 10.5px var(--f-sans)", fill: "#5E5A52" }}>
        {importo ? `Bonifico di ${importo}` : "Accesso all'area clienti"}
      </text>
      <rect x="30" y="252" width="140" height="38" rx="5" fill="#12263F" />
      <text x="100" y="275" textAnchor="middle" style={{ font: "600 12px var(--f-sans)", fill: "#F7F3EA" }}>Conferma</text>
      <rect x="30" y="298" width="140" height="34" rx="5" fill="none" stroke="#12263F" />
      <text x="100" y="319" textAnchor="middle" style={{ font: "600 11px var(--f-sans)", fill: "#12263F" }}>Non sono io</text>
      <rect x="70" y="350" width="60" height="4" rx="2" fill="#12263F" opacity="0.4" />
    </svg>
  );
}
