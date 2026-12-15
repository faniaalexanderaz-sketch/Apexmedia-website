import { useMemo } from "react";
import { generaPianta } from "@/lib/planimetria";

type Props = {
  seme: string;
  locali: number;
  mq: number;
  bagni?: number;
  className?: string;
  etichette?: boolean;
  /** Le linee si disegnano all'apertura (loader, stati vuoti). */
  animata?: boolean;
  colore?: string;
  titolo?: string;
};

/** Planimetria a linea sottile: placeholder per gli immobili senza foto e firma visiva dell'app. */
export function Planimetria({ seme, locali, mq, bagni = 1, className, etichette = true, animata, colore = "var(--color-petrolio)", titolo }: Props) {
  const p = useMemo(() => generaPianta(seme, locali, mq, bagni), [seme, locali, mq, bagni]);
  const pad = 14;
  const arco = (x: number, y: number, r: number, dir: number) => {
    // Porta: anta + quarto di cerchio di apertura.
    const [dx, dy] = [[0, 1], [1, 0], [0, -1], [-1, 0]][dir];
    const [px, py] = dir % 2 === 0 ? [x + r, y] : [x, y + r];
    const ex = x + dx * r;
    const ey = y + dy * r;
    return `M${x} ${y} L${ex} ${ey} M${px} ${py} A ${r} ${r} 0 0 ${dir === 1 || dir === 2 ? 0 : 1} ${ex} ${ey}`;
  };
  return (
    <svg
      viewBox={`${-pad} ${-pad} ${p.w + pad * 2} ${p.h + pad * 2}`}
      className={`${className ?? ""} ${animata ? "disegna" : ""}`}
      role="img"
      aria-label={titolo ?? `Planimetria indicativa: ${locali} locali, ${mq} metri quadri`}
      style={{ ["--lung" as string]: 1400 }}
    >
      <g fill="none" stroke={colore} strokeLinecap="square">
        {p.stanze.map((s, i) => (
          <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} strokeWidth={1.1} />
        ))}
        <rect x={0} y={0} width={p.w} height={p.h} strokeWidth={3.2} />
        {p.finestre.map((f, i) => (
          <g key={`f${i}`}>
            <line x1={f.x1} y1={f.y1} x2={f.x2} y2={f.y2} stroke="var(--color-carta)" strokeWidth={4.4} />
            <line x1={f.x1} y1={f.y1} x2={f.x2} y2={f.y2} strokeWidth={0.9} />
          </g>
        ))}
        {p.porte.map((d, i) => (
          <path key={`p${i}`} d={arco(d.x, d.y, d.r, d.dir)} strokeWidth={0.8} opacity={0.8} />
        ))}
      </g>
      {etichette && (
        <g fill={colore} fontFamily="var(--font-sans)" textAnchor="middle">
          {p.stanze.map((s, i) =>
            s.w > 44 && s.h > 28 ? (
              <text key={i} x={s.x + s.w / 2} y={s.y + s.h / 2} fontSize={Math.min(11, s.w / 7)} fontWeight={600} opacity={0.85}>
                {s.nome}
                <tspan x={s.x + s.w / 2} dy="1.25em" fontSize={Math.min(9.5, s.w / 8)} fontWeight={400} opacity={0.75}>
                  {s.mq} m²
                </tspan>
              </text>
            ) : null,
          )}
        </g>
      )}
    </svg>
  );
}
