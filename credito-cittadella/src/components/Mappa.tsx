import { esagono, rivellini, stella } from "@/lib/pianta";

/**
 * Mappa disegnata nello stile della pianta: il Tanaro, la Cittadella oltre il fiume,
 * l'isolato del centro e la filiale. Schematica, non in scala.
 */
export function Mappa({ className = "" }: { className?: string }) {
  const isolati: [number, number, number, number][] = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) isolati.push([380 + c * 62, 150 + r * 62, 50, 50]);
  return (
    <svg viewBox="0 0 800 520" className={className} role="img" aria-label="Mappa schematica: la filiale è in Via dei Mercanti di Lana 12, nel centro di Alessandria, tra piazza della Libertà e il Duomo. La Cittadella è sull'altra riva del Tanaro.">
      <rect width="800" height="520" fill="var(--c-carta)" />
      <g fill="none" stroke="var(--c-ottone)" strokeWidth="1">
        {/* fiume */}
        <path d="M250 -10C210 120 300 220 250 330S170 470 210 540" strokeWidth="26" stroke="#DCE6E4" />
        <path d="M237 -10C197 120 287 220 237 330S157 470 197 540M263 -10C223 120 313 220 263 330S183 470 223 540" opacity="0.7" />
        {/* ponte */}
        <path d="M200 262H330" stroke="var(--c-muto)" strokeWidth="5" opacity="0.5" />
        {/* cittadella */}
        <g transform="translate(110 250)">
          <path d={stella(86)} />
          <path d={stella(76)} opacity="0.5" />
          <path d={rivellini(86)} opacity="0.7" />
          <path d={esagono(30)} opacity="0.6" />
        </g>
        {/* isolati */}
        {isolati.map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} stroke="var(--c-pietra-2)" fill={i === 8 ? "#EFE7D6" : "none"} />
        ))}
        {/* piazza della Libertà */}
        <rect x="442" y="212" width="112" height="112" fill="#EAE3D2" stroke="var(--c-pietra-2)" />
      </g>
      {/* filiale */}
      <g transform="translate(659 243)">
        <circle r="26" fill="var(--c-notte)" opacity="0.12" />
        <path d={stella(16)} fill="var(--c-notte)" stroke="var(--c-ottone)" strokeWidth="1.2" />
      </g>
      <g style={{ font: "500 15px var(--f-sans)", fill: "var(--c-grafite)" }}>
        <text x="110" y="370" textAnchor="middle">Cittadella</text>
        <text x="282" y="70" transform="rotate(-72 282 70)" style={{ fill: "var(--c-muto)", fontStyle: "italic" }}>
          Fiume Tanaro
        </text>
        <text x="498" y="272" textAnchor="middle" style={{ font: "400 13px var(--f-sans)", fill: "var(--c-muto)" }}>
          P.za della Libertà
        </text>
        <g transform="translate(600 300)">
          <rect x="-6" y="-18" width="214" height="52" rx="4" fill="var(--c-notte)" />
          <text x="8" y="2" style={{ font: "600 14px var(--f-sans)", fill: "#F7F3EA" }}>Credito Cittadella</text>
          <text x="8" y="22" style={{ font: "400 12.5px var(--f-sans)", fill: "#C9A878" }}>Via dei Mercanti di Lana 12</text>
        </g>
      </g>
      <g transform="translate(748 470)" stroke="var(--c-muto)" fill="none">
        <path d="M0 -26V12M-7 -16L0 -26L7 -16" />
        <text x="0" y="30" textAnchor="middle" stroke="none" style={{ font: "600 12px var(--f-sans)", fill: "var(--c-muto)" }}>N</text>
      </g>
    </svg>
  );
}
