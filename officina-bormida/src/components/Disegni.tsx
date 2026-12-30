import type { Zona } from "@/data/listino";

// Gli unici due disegni rimasti: la pianta dell'auto in /stato (dice dove si lavora) e la mappa per arrivare.

function Freccia({ x, y, verso }: { x: number; y: number; verso: "su" | "giu" | "sx" | "dx" }) {
  const p = {
    su: `M${x} ${y} l-3.5 9 h7 z`,
    giu: `M${x} ${y} l-3.5 -9 h7 z`,
    sx: `M${x} ${y} l9 -3.5 v7 z`,
    dx: `M${x} ${y} l-9 -3.5 v7 z`,
  }[verso];
  return <path d={p} fill="var(--gomma)" />;
}

/* ───────────────────────── Auto in pianta (pagina /stato) ───────────────────────── */

const ZONE_AUTO: Record<Zona, { d: string; etichetta: string; lx: number; ly: number; ax: number; ay: number }> = {
  motore: { d: "M470 92 L548 98 Q566 150 548 202 L470 208 Z", etichetta: "Motore", lx: 560, ly: 36, ax: 506, ay: 120 },
  clima: { d: "M392 110 L440 104 L440 196 L392 190 Z", etichetta: "Clima", lx: 404, ly: 36, ax: 418, ay: 120 },
  freniAnt: { d: "M466 36 h52 v18 h-52 z M466 246 h52 v18 h-52 z", etichetta: "Freni ant.", lx: 590, ly: 276, ax: 518, ay: 255 },
  freniPost: { d: "M146 36 h52 v18 h-52 z M146 246 h52 v18 h-52 z", etichetta: "Freni post.", lx: 52, ly: 276, ax: 146, ay: 255 },
  ruote: { d: "M462 10 h60 v28 h-60 z M462 262 h60 v28 h-60 z M142 10 h60 v28 h-60 z M142 262 h60 v28 h-60 z", etichetta: "Ruote", lx: 330, ly: 290, ax: 202, ay: 276 },
  assetto: { d: "M490 54 h4 v192 h-4 z", etichetta: "Assetto", lx: 600, ly: 150, ax: 494, ay: 150 },
  carrozzeria: { d: "M444 98 L466 94 L466 206 L444 202 Z", etichetta: "Tergicristalli", lx: 470, ly: 16, ax: 455, ay: 104 },
};

export function AutoPianta({ zone }: { zone: Zona[] }) {
  return (
    <svg viewBox="0 0 640 300" className="disegno w-full h-auto" role="img" aria-labelledby="ap-t">
      <title id="ap-t">{`Pianta dell'auto: in rosso le zone del lavoro (${zone.map((z) => ZONE_AUTO[z].etichetta).join(", ") || "nessuna"})`}</title>
      <path d="M20 150 L620 150" className="asse" />
      {/* scocca */}
      <path
        d="M100 70 Q104 58 130 56 L520 56 Q570 60 584 100 Q592 150 584 200 Q570 240 520 244 L130 244 Q104 242 100 230 Q86 150 100 70 Z"
        className="l pieno-bianco"
      />
      {/* zone evidenziate */}
      {(Object.keys(ZONE_AUTO) as Zona[]).map((z) => (
        <path key={z} d={ZONE_AUTO[z].d} className="l" data-zona={z} style={{ fill: zone.includes(z) ? "var(--minio)" : "transparent" }} />
      ))}
      {/* cofano, parabrezza, tetto, lunotto */}
      <path d="M466 64 Q520 66 566 92 M466 236 Q520 234 566 208" className="sottile" />
      <path d="M466 94 L466 206 M440 104 L440 196" className="l" />
      <path d="M440 104 Q420 150 440 196" className="sottile" />
      <path d="M240 96 L440 104 M240 204 L440 196 M240 96 Q226 150 240 204" className="sottile" />
      <path d="M180 92 L240 96 M180 208 L240 204 M180 92 Q168 150 180 208" className="l" />
      <path d="M392 64 L392 236 M300 60 L300 240" className="sottile" strokeDasharray="4 3" />
      {/* ruote esplose verso l'esterno */}
      {[142, 462].map((x) =>
        [10, 262].map((y) => <rect key={`${x}${y}`} x={x} y={y} width={60} height={28} className="l" />),
      )}
      {[172, 492].map((x) => (
        <path key={x} d={`M${x} 38 L${x} 56 M${x} 244 L${x} 262`} className="sottile" strokeDasharray="3 3" />
      ))}
      {/* specchietti */}
      <path d="M424 56 l8 -12 h14 l-4 12 M424 244 l8 12 h14 l-4 -12" className="l" />
      {/* richiami delle zone attive */}
      {zone.map((z) => {
        const a = ZONE_AUTO[z];
        return (
          <g key={z}>
            <path d={`M${a.ax} ${a.ay} L${a.lx} ${a.ly}`} className="quota" />
            <circle cx={a.ax} cy={a.ay} r={2.5} fill="var(--gomma)" />
            <text x={a.lx} y={a.ly - 4} textAnchor="middle" style={{ fontSize: 12 }}>
              {a.etichetta}
            </text>
          </g>
        );
      })}
      <text x={24} y={290} style={{ fontSize: 10 }}>
        Vista dall&apos;alto, il davanti è a destra
      </text>
    </svg>
  );
}

/* ───────────────────────── Mappa ───────────────────────── */

export function Mappa() {
  return (
    <svg viewBox="0 0 600 420" className="disegno w-full h-auto" role="img" aria-labelledby="mp-t">
      <title id="mp-t">
        Pianta della zona: l&apos;officina è in Via dei Carradori 14, seconda traversa a destra dopo l&apos;uscita Alessandria Sud della
        tangenziale, vicino al fiume Bormida
      </title>
      {/* fiume Bormida: tratteggio a 45° */}
      <defs>
        <pattern id="tratteggio" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0 L0 8" stroke="var(--grafite)" strokeWidth="1" />
        </pattern>
      </defs>
      <path d="M0 330 Q150 300 300 340 T600 320 L600 380 Q450 400 300 392 T0 384 Z" fill="url(#tratteggio)" />
      <path d="M0 330 Q150 300 300 340 T600 320 M0 384 Q150 410 300 392 T600 380" className="quota" />
      <text x={440} y={366} style={{ fontSize: 12 }}>
        Fiume Bormida
      </text>

      {/* tangenziale */}
      <path d="M0 60 L600 90 M0 84 L600 114" className="l" />
      <path d="M0 72 L600 102" className="sottile" strokeDasharray="10 8" />
      <text x={20} y={50} style={{ fontSize: 12 }}>
        Tangenziale, uscita Alessandria Sud
      </text>
      {/* rampa e rotonda */}
      <path d="M150 90 Q170 140 172 180 M178 94 Q196 140 196 180" className="l" />
      <circle cx={184} cy={206} r={30} className="l" />
      <circle cx={184} cy={206} r={12} className="sottile" />
      {/* Via del Ferro (orizzontale) e Via dei Carradori */}
      <path d="M0 196 L154 196 M0 218 L156 218 M214 196 L600 196 M214 218 L600 218" className="l" />
      <text x={470} y={190} style={{ fontSize: 11 }}>
        Via del Ferro
      </text>
      <path d="M360 218 L360 310 M382 218 L382 310" className="l" />
      <text x={350} y={300} transform="rotate(-90 350 300)" style={{ fontSize: 11 }}>
        Via dei Carradori
      </text>
      <path d="M520 218 L520 300 M542 218 L542 300" className="l" />
      {/* lotti vicini */}
      {[
        [230, 236, 110, 60],
        [400, 236, 100, 54],
        [40, 236, 90, 70],
        [250, 124, 90, 54],
        [420, 130, 120, 48],
      ].map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} className="sottile" fill="var(--fumo)" />
      ))}
      {/* officina */}
      <rect x={396} y={232} width={108} height={70} className="l pieno-minio" />
      <path d="M396 232 L504 302 M504 232 L396 302" className="sottile" />
      <rect x={414} y={246} width={72} height={42} className="l pieno-minio" />
      <text x={450} y={272} textAnchor="middle" className="num" style={{ fontSize: 16 }}>
        N. 14
      </text>
      {/* ingresso */}
      <path d="M382 262 L396 262" className="l" strokeWidth={3} />
      <Freccia x={396} y={262} verso="dx" />
      {/* percorso consigliato */}
      <path d="M164 96 Q182 150 184 176 M214 207 L371 207 L371 262" fill="none" stroke="var(--gomma)" strokeWidth={2.5} strokeDasharray="1 6" strokeLinecap="round" />
      {/* nord e scala */}
      <g transform="translate(560 30)">
        <circle r={16} className="l pieno-bianco" />
        <path d="M0 -12 L6 8 L0 3 L-6 8 Z" fill="var(--gomma)" />
        <text y={-20} textAnchor="middle" className="num" style={{ fontSize: 12 }}>
          N
        </text>
      </g>
      <g transform="translate(24 404)">
        <path d="M0 0 h50 M50 0 h50" stroke="var(--gomma)" strokeWidth="5" strokeDasharray="50 50" />
        <path d="M0 -6 v12 M50 -6 v12 M100 -6 v12" className="sottile" />
        <text x={108} y={4} style={{ fontSize: 10 }}>
          100 m
        </text>
      </g>
    </svg>
  );
}
