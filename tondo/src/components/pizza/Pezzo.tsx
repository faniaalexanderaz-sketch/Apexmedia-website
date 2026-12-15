import { memo } from "react";
import type { Forma } from "@/data/tipi";
import { cerchioMorbido, chiusa, rng } from "./geometria";

/** Ombra piatta "da stampa": stesso disegno, scuro, spostato di poco. */
const OMBRA = "rgba(26,26,26,0.22)";

interface Props {
  forma: Forma;
  colore: string;
  dettaglio: string;
  m: number;
  variante?: number;
  chiave: string;
}

/** Un pezzo di ingrediente, centrato in 0,0, largo circa `m`. Stile piatto, due colori più l'ombra. */
function PezzoBase({ forma, colore, dettaglio, m, variante = 0, chiave }: Props) {
  const h = m / 2;
  switch (forma) {
    case "blob": {
      const d = cerchioMorbido(h, `${chiave}:b${variante}`, 8, 0.18);
      return (
        <g>
          <path d={d} fill={OMBRA} transform="translate(1.6 2.2)" />
          <path d={d} fill={colore} />
          <path d={cerchioMorbido(h * 0.42, `${chiave}:c${variante}`, 6, 0.25, -h * 0.18, -h * 0.2)} fill={dettaglio} opacity={0.55} />
        </g>
      );
    }
    case "burrata": {
      const d = cerchioMorbido(h, `${chiave}:bu`, 11, 0.12);
      return (
        <g>
          <path d={d} fill={OMBRA} transform="translate(2 3)" />
          <path d={d} fill={colore} />
          <path d={cerchioMorbido(h * 0.62, `${chiave}:bu2`, 9, 0.22, h * 0.05, h * 0.06)} fill={dettaglio} />
          <path d={cerchioMorbido(h * 0.4, `${chiave}:bu3`, 8, 0.3, h * 0.1, h * 0.1)} fill="#FFFFFF" />
          <path d={`M${-h * 0.15},${-h * 0.95} q${h * 0.15},${-h * 0.25} ${h * 0.3},0`} stroke={dettaglio} strokeWidth={m * 0.05} fill="none" strokeLinecap="round" />
        </g>
      );
    }
    case "scaglia": {
      const rand = rng(`${chiave}:s${variante}`);
      const pts: [number, number][] = [];
      const n = 5;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rand() * 0.5;
        const r = h * (0.55 + rand() * 0.5);
        pts.push([Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.8]);
      }
      const d = "M" + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("L") + "Z";
      return (
        <g>
          <path d={d} fill={OMBRA} transform="translate(1.4 2)" />
          <path d={d} fill={colore} stroke={dettaglio} strokeWidth={m * 0.06} strokeLinejoin="round" />
        </g>
      );
    }
    case "briciola": {
      const rand = rng(`${chiave}:br${variante}`);
      const pezzi = Array.from({ length: 3 }, (_, i) => ({
        x: (rand() - 0.5) * h,
        y: (rand() - 0.5) * h,
        r: h * (0.38 + rand() * 0.22),
        k: i,
      }));
      return (
        <g>
          {pezzi.map((p) => (
            <path key={`o${p.k}`} d={cerchioMorbido(p.r, `${chiave}:${variante}:${p.k}`, 7, 0.22, p.x + 1.4, p.y + 2)} fill={OMBRA} />
          ))}
          {pezzi.map((p) => (
            <path key={p.k} d={cerchioMorbido(p.r, `${chiave}:${variante}:${p.k}`, 7, 0.22, p.x, p.y)} fill={colore} />
          ))}
          {pezzi.map((p) => (
            <circle key={`d${p.k}`} cx={p.x + p.r * 0.2} cy={p.y - p.r * 0.15} r={p.r * 0.28} fill={dettaglio} />
          ))}
        </g>
      );
    }
    case "goccia": {
      const d = cerchioMorbido(h * 0.75, `${chiave}:g${variante}`, 7, 0.25);
      return (
        <g>
          <path d={cerchioMorbido(h, `${chiave}:go${variante}`, 9, 0.2)} fill={dettaglio} opacity={0.55} />
          <path d={d} fill={colore} />
          <circle cx={-h * 0.2} cy={-h * 0.2} r={h * 0.14} fill="#FFFFFF" opacity={0.35} />
        </g>
      );
    }
    case "fetta": {
      const d = cerchioMorbido(h, `${chiave}:f${variante}`, 12, 0.05);
      const rand = rng(`${chiave}:fd${variante}`);
      const punti = Array.from({ length: 7 }, () => ({ x: (rand() - 0.5) * h * 1.3, y: (rand() - 0.5) * h * 1.3, r: m * (0.035 + rand() * 0.04) }));
      return (
        <g>
          <path d={d} fill={OMBRA} transform="translate(1.6 2.2)" />
          <path d={d} fill={colore} />
          {punti.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={dettaglio} />
          ))}
          <path d={cerchioMorbido(h * 0.9, `${chiave}:fr${variante}`, 12, 0.03)} fill="none" stroke={dettaglio} strokeOpacity={0.4} strokeWidth={m * 0.03} />
        </g>
      );
    }
    case "nastro": {
      // fetta sottile piegata: un'onda larga
      const w = m * 0.5;
      const top: [number, number][] = [
        [-w, -h * 0.25],
        [-w * 0.4, -h * 0.5],
        [w * 0.2, -h * 0.15],
        [w, -h * 0.4],
      ];
      const bot: [number, number][] = [
        [w * 0.95, h * 0.15],
        [w * 0.25, h * 0.4],
        [-w * 0.35, h * 0.05],
        [-w * 0.95, h * 0.3],
      ];
      const d = chiusa([...top, ...bot]);
      return (
        <g>
          <path d={d} fill={OMBRA} transform="translate(1.6 2.4)" />
          <path d={d} fill={colore} />
          <path
            d={`M${-w * 0.9},${h * 0.2} C${-w * 0.4},${-h * 0.02} ${w * 0.1},${h * 0.32} ${w * 0.9},${h * 0.08}`}
            fill="none"
            stroke={dettaglio}
            strokeWidth={m * 0.07}
            strokeLinecap="round"
          />
        </g>
      );
    }
    case "anello": {
      const sw = m * (m < 20 ? 0.24 : 0.14);
      const d = cerchioMorbido(h - sw / 2, `${chiave}:a${variante}`, 9, 0.08);
      return (
        <g>
          <path d={d} fill="none" stroke={OMBRA} strokeWidth={sw} transform="translate(1.2 1.8)" />
          <path d={d} fill={m < 20 ? "none" : "none"} stroke={colore} strokeWidth={sw} />
          {m < 20 ? (
            <circle r={h * 0.25} fill={dettaglio} opacity={0.9} />
          ) : (
            <path d={cerchioMorbido(h - sw * 1.3, `${chiave}:ai${variante}`, 9, 0.08)} fill="none" stroke={dettaglio} strokeWidth={sw * 0.35} />
          )}
        </g>
      );
    }
    case "foglia":
    case "fogliolina": {
      const l = h;
      const w = forma === "foglia" ? m * 0.32 : m * 0.26;
      const d = `M${-l},0 C${-l * 0.5},${-w * 1.2} ${l * 0.5},${-w * 1.1} ${l},0 C${l * 0.5},${w * 1.1} ${-l * 0.5},${w * 1.2} ${-l},0Z`;
      return (
        <g>
          <path d={d} fill={OMBRA} transform="translate(1.4 2)" />
          <path d={d} fill={colore} />
          <path d={`M${-l * 0.9},0 Q0,${-w * 0.15} ${l * 0.85},0`} stroke={dettaglio} strokeWidth={m * 0.04} fill="none" strokeLinecap="round" />
          {forma === "foglia" && (
            <path
              d={`M${-l * 0.3},${-w * 0.05} l${l * 0.18},${-w * 0.55} M${l * 0.15},${-w * 0.05} l${l * 0.18},${-w * 0.5} M${-l * 0.3},${w * 0.02} l${l * 0.18},${w * 0.5} M${l * 0.15},${w * 0.02} l${l * 0.18},${w * 0.45}`}
              stroke={dettaglio}
              strokeWidth={m * 0.025}
              strokeLinecap="round"
            />
          )}
        </g>
      );
    }
    case "fungo": {
      const d = `M${-h},${-h * 0.05} C${-h},${-h * 0.95} ${h},${-h * 0.95} ${h},${-h * 0.05} C${h * 0.7},${h * 0.1} ${h * 0.35},${h * 0.05} ${h * 0.3},${h * 0.1} L${h * 0.35},${h * 0.8} C${h * 0.2},${h} ${-h * 0.2},${h} ${-h * 0.35},${h * 0.8} L${-h * 0.3},${h * 0.1} C${-h * 0.35},${h * 0.05} ${-h * 0.7},${h * 0.1} ${-h},${-h * 0.05}Z`;
      return (
        <g>
          <path d={d} fill={OMBRA} transform="translate(1.4 2)" />
          <path d={d} fill={colore} stroke={dettaglio} strokeWidth={m * 0.05} strokeLinejoin="round" />
          <path d={`M${-h * 0.7},${-h * 0.1} Q0,${-h * 0.35} ${h * 0.7},${-h * 0.1}`} stroke={dettaglio} strokeWidth={m * 0.035} fill="none" />
        </g>
      );
    }
    case "spicchio": {
      const d = `M${-h},${h * 0.35} C${-h * 0.85},${-h * 0.75} ${h * 0.85},${-h * 0.75} ${h},${h * 0.35} C${h * 0.4},${h * 0.5} ${-h * 0.4},${h * 0.5} ${-h},${h * 0.35}Z`;
      return (
        <g>
          <path d={d} fill={OMBRA} transform="translate(1.4 2)" />
          <path d={d} fill={colore} />
          <path d={`M${-h * 0.82},${h * 0.18} C${-h * 0.6},${-h * 0.55} ${h * 0.6},${-h * 0.55} ${h * 0.82},${h * 0.18}`} stroke={dettaglio} strokeWidth={m * 0.08} fill="none" strokeLinecap="round" />
        </g>
      );
    }
    case "acciuga": {
      const l = h;
      const w = m * 0.1;
      const d = `M${-l},0 C${-l * 0.5},${-w * 1.4} ${l * 0.6},${-w * 1.2} ${l},${-w * 0.2} L${l * 1.05},${w * 0.5} C${l * 0.6},${w * 1.2} ${-l * 0.5},${w * 1.3} ${-l},0Z`;
      return (
        <g>
          <path d={d} fill={OMBRA} transform="translate(1.2 1.8)" />
          <path d={d} fill={colore} />
          <path d={`M${-l * 0.85},0 L${l * 0.85},0`} stroke={dettaglio} strokeWidth={m * 0.04} strokeLinecap="round" />
        </g>
      );
    }
    case "chicco": {
      const d = cerchioMorbido(h, `${chiave}:ch${variante}`, 7, 0.18);
      return (
        <g>
          <path d={d} fill={OMBRA} transform="translate(1 1.5)" />
          <path d={d} fill={colore} />
          <ellipse cx={-h * 0.25} cy={-h * 0.25} rx={h * 0.35} ry={h * 0.22} fill={dettaglio} />
        </g>
      );
    }
    case "filo": {
      // un filo che attraversa la pizza a zig-zag morbido
      const rand = rng(`${chiave}:fi${variante}`);
      const l = h;
      const pts: string[] = [];
      for (let i = 0; i <= 6; i++) {
        const x = -l + (i / 6) * l * 2;
        const y = (i % 2 === 0 ? -1 : 1) * (5 + rand() * 7);
        pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      }
      const d = `M${pts[0]} S${pts.slice(1).join(" ")}`;
      return (
        <g>
          <path d={d} fill="none" stroke={colore} strokeWidth={4} strokeLinecap="round" opacity={0.75} />
          <path d={d} fill="none" stroke={dettaglio} strokeWidth={1.3} strokeLinecap="round" opacity={0.8} transform="translate(-0.8 -1)" />
        </g>
      );
    }
    case "bastoncino": {
      const l = h;
      const w = m * 0.16;
      return (
        <g>
          <rect x={-l + 1.4} y={-w + 2} width={l * 2} height={w * 2} rx={w} fill={OMBRA} />
          <rect x={-l} y={-w} width={l * 2} height={w * 2} rx={w} fill={colore} />
          <path d={`M${-l * 0.8},${-w * 0.35} H${l * 0.8} M${-l * 0.8},${w * 0.35} H${l * 0.8}`} stroke={dettaglio} strokeWidth={m * 0.035} strokeLinecap="round" />
        </g>
      );
    }
    case "uovo": {
      const d = cerchioMorbido(h, `${chiave}:u`, 10, 0.16);
      return (
        <g>
          <path d={d} fill={OMBRA} transform="translate(2 3)" />
          <path d={d} fill={colore} />
          <circle cx={h * 0.08} cy={h * 0.05} r={h * 0.36} fill={dettaglio} />
          <circle cx={-h * 0.04} cy={-h * 0.08} r={h * 0.1} fill="#FFFFFF" opacity={0.6} />
        </g>
      );
    }
    case "ricciolo": {
      return (
        <path
          d={`M${-h},${h * 0.2} C${-h * 0.4},${-h * 0.7} ${h * 0.2},${h * 0.6} ${h},${-h * 0.3}`}
          stroke={colore}
          strokeWidth={m * 0.22}
          fill="none"
          strokeLinecap="round"
        />
      );
    }
    case "puntini": {
      const rand = rng(`${chiave}:pepe`);
      const r = h * 0.85;
      const dots = Array.from({ length: 70 }, () => {
        const a = rand() * Math.PI * 2;
        const d = r * Math.sqrt(rand());
        return { x: Math.cos(a) * d, y: Math.sin(a) * d, s: 0.9 + rand() * 1.4, c: rand() > 0.5 };
      });
      return (
        <g>
          {dots.map((p, i) => (
            <circle key={i} cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r={p.s.toFixed(2)} fill={p.c ? colore : dettaglio} />
          ))}
        </g>
      );
    }
    default:
      return <circle r={h} fill={colore} />;
  }
}

export const Pezzo = memo(PezzoBase);

/** Icona di un ingrediente (un pezzo, centrato) per bottoni e liste. */
export function IconaIngrediente({ forma, colore, dettaglio, id, size = 40 }: { forma: Forma; colore: string; dettaglio: string; id: string; size?: number }) {
  const lunghi: Forma[] = ["filo", "acciuga", "nastro", "bastoncino", "foglia"];
  const m = forma === "puntini" ? 40 : lunghi.includes(forma) ? 34 : 26;
  return (
    <svg width={size} height={size} viewBox="-20 -20 40 40" aria-hidden="true" focusable="false">
      <circle r={19} fill="var(--icona-fondo, #F6E7CF)" />
      <g transform={forma === "filo" ? "rotate(-20)" : forma === "puntini" ? "scale(0.5)" : "rotate(-25)"}>
        <Pezzo forma={forma} colore={colore} dettaglio={dettaglio} m={forma === "filo" ? 30 : m} chiave={`icona:${id}`} />
      </g>
    </svg>
  );
}
