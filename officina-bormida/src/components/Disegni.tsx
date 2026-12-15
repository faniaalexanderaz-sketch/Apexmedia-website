import type { Zona } from "@/data/listino";

// Disegni tecnici a linea, costruiti nel codice. Convenzioni da tavola:
// spigoli visibili pieni, spigoli nascosti tratteggiati, assi a tratto e punto, quote in blu.
// Ogni pezzo di un esploso è un <g data-parte data-dx data-dy>: (dx, dy) è lo spostamento da "smontato".

const K = 0.32; // schiacciamento delle facce viste di tre quarti

/** Cilindro con l'asse orizzontale: faccia dietro (x1) e davanti (x2). */
function cilO(x1: number, x2: number, cy: number, ry: number, rx = ry * K) {
  return {
    visibile: `M${x1} ${cy - ry} A${rx} ${ry} 0 0 0 ${x1} ${cy + ry} M${x1} ${cy - ry} L${x2} ${cy - ry} M${x1} ${cy + ry} L${x2} ${cy + ry}`,
    nascosto: `M${x1} ${cy - ry} A${rx} ${ry} 0 0 1 ${x1} ${cy + ry}`,
    fronte: { cx: x2, cy, rx, ry },
    sagoma: `M${x1} ${cy - ry} L${x2} ${cy - ry} A${rx} ${ry} 0 0 1 ${x2} ${cy + ry} L${x1} ${cy + ry} A${rx} ${ry} 0 0 1 ${x1} ${cy - ry} Z`,
  };
}

/** Cilindro con l'asse verticale, visto un po' dall'alto. */
function cilV(cx: number, y1: number, y2: number, rx: number, ry = rx * K) {
  return {
    visibile: `M${cx - rx} ${y1} L${cx - rx} ${y2} A${rx} ${ry} 0 0 0 ${cx + rx} ${y2} L${cx + rx} ${y1}`,
    nascosto: `M${cx - rx} ${y2} A${rx} ${ry} 0 0 1 ${cx + rx} ${y2}`,
    cima: { cx, cy: y1, rx, ry },
    sagoma: `M${cx - rx} ${y1} A${rx} ${ry} 0 0 1 ${cx + rx} ${y1} L${cx + rx} ${y2} A${rx} ${ry} 0 0 1 ${cx - rx} ${y2} Z`,
  };
}

function Cil({ c, pieno = "pieno-carta" }: { c: ReturnType<typeof cilO> | ReturnType<typeof cilV>; pieno?: string }) {
  const e = "fronte" in c ? c.fronte : c.cima;
  return (
    <>
      <path d={c.sagoma} className={pieno} />
      <path d={c.nascosto} className="sottile" strokeDasharray="4 3" />
      <path d={c.visibile} className="l" />
      <ellipse {...e} className={`l ${pieno}`} />
    </>
  );
}

/** Pallino numerato con la linea di richiamo. */
function Richiamo({ n, x, y, a }: { n: number; x: number; y: number; a: [number, number] }) {
  return (
    <g>
      <path d={`M${a[0]} ${a[1]} L${x} ${y}`} className="sottile" />
      <circle cx={a[0]} cy={a[1]} r={2} fill="var(--nero)" />
      <circle cx={x} cy={y} r={12} className="l pieno-carta" />
      <text x={x} y={y + 4.5} textAnchor="middle" className="num" style={{ fontSize: 13 }}>
        {n}
      </text>
    </g>
  );
}

function Freccia({ x, y, verso }: { x: number; y: number; verso: "su" | "giu" | "sx" | "dx" }) {
  const p = {
    su: `M${x} ${y} l-3.5 9 h7 z`,
    giu: `M${x} ${y} l-3.5 -9 h7 z`,
    sx: `M${x} ${y} l9 -3.5 v7 z`,
    dx: `M${x} ${y} l-9 -3.5 v7 z`,
  }[verso];
  return <path d={p} fill="var(--blu)" />;
}

/** Quota verticale con linee di richiamo e frecce. Il tratto si disegna (data-quota). */
function QuotaV({ x, y1, y2, da, testo }: { x: number; y1: number; y2: number; da: number; testo: string }) {
  return (
    <g data-quota-gruppo>
      <path d={`M${da} ${y1} L${x + 8} ${y1} M${da} ${y2} L${x + 8} ${y2}`} className="quota" strokeOpacity={0.55} data-quota pathLength={1} />
      <path d={`M${x} ${y1} L${x} ${y2}`} className="quota" data-quota pathLength={1} />
      <Freccia x={x} y={y1} verso="su" />
      <Freccia x={x} y={y2} verso="giu" />
      <text x={x - 8} y={(y1 + y2) / 2} textAnchor="middle" transform={`rotate(-90 ${x - 8} ${(y1 + y2) / 2})`}>
        {testo}
      </text>
    </g>
  );
}

function QuotaO({ y, x1, x2, da, testo }: { y: number; x1: number; x2: number; da: number; testo: string }) {
  return (
    <g data-quota-gruppo>
      <path d={`M${x1} ${da} L${x1} ${y + 8} M${x2} ${da} L${x2} ${y + 8}`} className="quota" strokeOpacity={0.55} data-quota pathLength={1} />
      <path d={`M${x1} ${y} L${x2} ${y}`} className="quota" data-quota pathLength={1} />
      <Freccia x={x1} y={y} verso="sx" />
      <Freccia x={x2} y={y} verso="dx" />
      <text x={(x1 + x2) / 2} y={y - 6} textAnchor="middle">
        {testo}
      </text>
    </g>
  );
}

/* ───────────────────────── Disco freno ───────────────────────── */

const DF = { cy: 280 };

export function DiscoFreno() {
  const cy = DF.cy;
  const mozzo = cilO(150, 196, cy, 48);
  const flangia = cilO(196, 206, cy, 72);
  const disco = cilO(212, 236, cy, 150);
  const campana = cilO(206, 224, cy, 64);
  const prigionieri = [0, 72, 144, 216, 288].map((g) => {
    const r = ((g - 90) * Math.PI) / 180;
    return { x: 206 + 46 * K * Math.cos(r), y: cy + 46 * Math.sin(r) };
  });
  const fori = Array.from({ length: 10 }, (_, i) => {
    const r = ((i * 36 - 80) * Math.PI) / 180;
    return { x: 236 + 118 * K * Math.cos(r), y: cy + 118 * Math.sin(r), rx: 3.4 * (0.4 + 0.6 * Math.abs(Math.sin(r))), ry: 3.4 };
  });

  return (
    <svg viewBox="0 0 640 520" className="disegno w-full h-auto" role="img" aria-labelledby="df-t">
      <title id="df-t">Esploso del gruppo freno anteriore: mozzo, disco ventilato, pastiglie, pinza e bulloni ruota</title>
      <path d={`M40 ${cy} L620 ${cy}`} className="asse" />

      <g data-parte data-dx={-95} data-dy={0} transform="translate(-95 0)">
        <Cil c={mozzo} />
        <Cil c={flangia} />
        <ellipse cx={206} cy={cy} rx={7} ry={20} className="l" />
        {prigionieri.map((p, i) => (
          <path key={i} d={`M${p.x} ${p.y} L${p.x + 30} ${p.y}`} className="l" strokeWidth={2.2} />
        ))}
        <Richiamo n={1} x={110} y={cy - 110} a={[160, cy - 40]} />
      </g>

      <g data-parte data-dx={0} data-dy={0} transform="translate(0 0)">
        <Cil c={disco} />
        <ellipse cx={236} cy={cy} rx={100 * K} ry={100} className="sottile" />
        <Cil c={campana} />
        <ellipse cx={224} cy={cy} rx={22 * K} ry={22} className="l" />
        {fori.map((f, i) => (
          <ellipse key={i} cx={f.x} cy={f.y} rx={f.rx} ry={f.ry} className="sottile" />
        ))}
        <QuotaV x={318} y1={cy - 150} y2={cy + 150} da={248} testo="Ø 284" />
        <QuotaO y={cy + 196} x1={212 - 48} x2={236 + 48} da={cy + 160} testo="sp. 22 · min 20" />
        <Richiamo n={2} x={300} y={cy - 172} a={[236, cy - 132]} />
      </g>

      <g data-parte data-dx={-44} data-dy={-58} transform="translate(-44 -58)">
        <path d={`M200 ${cy - 150} L210 ${cy - 150} L210 ${cy - 102} L200 ${cy - 106} Z`} className="l pieno-carta" />
        <path d={`M204 ${cy - 148} L204 ${cy - 104}`} className="sottile" />
        <Richiamo n={3} x={170} y={cy - 178} a={[204, cy - 140]} />
      </g>

      <g data-parte data-dx={70} data-dy={-58} transform="translate(70 -58)">
        <path d={`M240 ${cy - 150} L250 ${cy - 150} L250 ${cy - 106} L240 ${cy - 102} Z`} className="l pieno-carta" />
        <path d={`M246 ${cy - 148} L246 ${cy - 104}`} className="sottile" />
      </g>

      <g data-parte data-dx={40} data-dy={-80} transform="translate(40 -80)">
        <path
          d={`M186 ${cy - 166} Q186 ${cy - 186} 206 ${cy - 186} L246 ${cy - 186} Q266 ${cy - 186} 266 ${cy - 166} L266 ${cy - 120} L254 ${cy - 112} L254 ${cy - 150} L198 ${cy - 150} L198 ${cy - 112} L186 ${cy - 120} Z`}
          className="l pieno-giallo"
        />
        <path d={`M206 ${cy - 186} L206 ${cy - 150} M246 ${cy - 186} L246 ${cy - 150}`} className="sottile" />
        <circle cx={226} cy={cy - 170} r={5} className="l pieno-carta" />
        <path d={`M262 ${cy - 176} l14 -6`} className="l" />
        <Richiamo n={4} x={330} y={cy - 170} a={[266, cy - 160]} />
      </g>

      <g data-parte data-dx={170} data-dy={0} transform="translate(170 0)">
        {prigionieri.map((p, i) => (
          <g key={i}>
            <path d={`M${p.x + 40} ${p.y} L${p.x + 58} ${p.y}`} className="l" strokeWidth={2.4} />
            <path d={`M${p.x + 58} ${p.y - 6} L${p.x + 66} ${p.y - 6} L${p.x + 66} ${p.y + 6} L${p.x + 58} ${p.y + 6} Z`} className="l pieno-carta" />
          </g>
        ))}
        <Richiamo n={5} x={300} y={cy + 112} a={[268, cy + 46]} />
      </g>
    </svg>
  );
}

export const LEGENDA_DISCO = [
  ["1", "Mozzo ruota"],
  ["2", "Disco ventilato forato"],
  ["3", "Pastiglie, coppia"],
  ["4", "Pinza flottante"],
  ["5", "Bulloni ruota, 120 Nm"],
];

/* ───────────────────────── Filtro olio ───────────────────────── */

export function FiltroOlio() {
  const cx = 150;
  const guarnizione = { cx, rx: 46, ry: 46 * K };
  const piastra = cilV(cx, 120, 136, 60);
  const elemento = cilV(cx, 150, 330, 50);
  const cartuccia = cilV(cx, 140, 350, 60);
  const pieghe = Array.from({ length: 13 }, (_, i) => cx - 46 + i * (92 / 12));

  return (
    <svg viewBox="0 0 300 700" className="disegno w-full h-auto" role="img" aria-labelledby="fo-t">
      <title id="fo-t">Esploso del filtro olio: guarnizione, piastra filettata, elemento filtrante e cartuccia</title>
      <path d={`M${cx} 10 L${cx} 690`} className="asse" />

      <g data-parte data-dx={0} data-dy={30} transform="translate(0 30)">
        <Cil c={elemento} />
        {pieghe.map((x, i) => (
          <path key={i} d={`M${x} ${150 + 16 * Math.sqrt(1 - ((x - cx) / 50) ** 2)} L${x} 330`} className="sottile" />
        ))}
        <ellipse cx={cx} cy={150} rx={18} ry={18 * K} className="l" />
        <Richiamo n={3} x={262} y={230} a={[cx + 50, 260]} />
      </g>

      <g data-parte data-dx={0} data-dy={250} transform="translate(0 250)">
        <Cil c={cartuccia} />
        {Array.from({ length: 16 }, (_, i) => cx - 56 + i * 7.4).map((x, i) => (
          <path key={i} d={`M${x} 312 L${x} ${350 + 19 * Math.sqrt(Math.max(0, 1 - ((x - cx) / 60) ** 2))}`} className="sottile" />
        ))}
        <QuotaO y={420} x1={cx - 60} x2={cx + 60} da={366} testo="Ø 76" />
        <QuotaV x={34} y1={140} y2={350} da={cx - 66} testo="h 96" />
        <Richiamo n={4} x={262} y={290} a={[cx + 60, 250]} />
      </g>

      <g data-parte data-dx={0} data-dy={0} transform="translate(0 0)">
        <Cil c={piastra} />
        <ellipse cx={cx} cy={120} rx={14} ry={14 * K} className="l pieno-giallo" />
        {[0, 60, 120, 180, 240, 300].map((g) => {
          const r = (g * Math.PI) / 180;
          return <ellipse key={g} cx={cx + 36 * Math.cos(r)} cy={120 + 36 * K * Math.sin(r)} rx={5} ry={2} className="sottile" />;
        })}
        <Richiamo n={2} x={262} y={86} a={[cx + 58, 124]} />
      </g>

      <g data-parte data-dx={0} data-dy={-64} transform="translate(0 -64)">
        <ellipse {...guarnizione} cy={112} className="l" />
        <ellipse cx={cx} cy={112} rx={40} ry={40 * K} className="l" />
        <Richiamo n={1} x={262} y={60} a={[cx + 44, 108]} />
      </g>
    </svg>
  );
}

export const LEGENDA_FILTRO = [
  ["1", "Guarnizione, da oliare prima del montaggio"],
  ["2", "Piastra filettata ¾″-16 UNF"],
  ["3", "Elemento in carta pieghettata"],
  ["4", "Cartuccia con valvola antisvuotamento"],
];

/* ───────────────────────── Pneumatico ───────────────────────── */

export function Pneumatico() {
  const cy = 210;
  const cerchio = cilO(250, 290, cy, 104);
  const raggi = Array.from({ length: 10 }, (_, i) => (i * 36 * Math.PI) / 180);
  const fori = [0, 72, 144, 216, 288].map((g) => ((g - 90) * Math.PI) / 180);
  const xs = 236;
  const xd = 304;

  return (
    <svg viewBox="0 0 620 430" className="disegno w-full h-auto" role="img" aria-labelledby="pn-t">
      <title id="pn-t">Esploso della ruota: pneumatico, cerchio, valvola e bulloni</title>
      <path d={`M20 ${cy} L600 ${cy}`} className="asse" />

      <g data-parte data-dx={60} data-dy={0} transform="translate(60 0)">
        <Cil c={cerchio} />
        <ellipse cx={290} cy={cy} rx={92 * K} ry={92} className="l" />
        <ellipse cx={290} cy={cy} rx={30 * K} ry={30} className="l pieno-carta" />
        {raggi.map((r, i) => (
          <path
            key={i}
            d={`M${290 + 30 * K * Math.cos(r)} ${cy + 30 * Math.sin(r)} L${290 + 90 * K * Math.cos(r)} ${cy + 90 * Math.sin(r)}`}
            className="l"
          />
        ))}
        {fori.map((r, i) => (
          <circle key={i} cx={290 + 20 * K * Math.cos(r)} cy={cy + 20 * Math.sin(r)} r={2} className="sottile" />
        ))}
        <Richiamo n={2} x={420} y={70} a={[300, cy - 80]} />
      </g>

      <g data-parte data-dx={-140} data-dy={0} transform="translate(-140 0)">
        <path
          d={`M${xs} ${cy - 160} L${xd} ${cy - 160} A${160 * K} 160 0 0 1 ${xd} ${cy + 160} L${xs} ${cy + 160} A${160 * K} 160 0 0 1 ${xs} ${cy - 160} Z`}
          className="pieno-carta"
        />
        <path d={`M${xs} ${cy - 160} A${160 * K} 160 0 0 1 ${xs} ${cy + 160}`} className="sottile" strokeDasharray="4 3" />
        <path d={`M${xs} ${cy - 160} A${160 * K} 160 0 0 0 ${xs} ${cy + 160} M${xs} ${cy - 160} L${xd} ${cy - 160} M${xs} ${cy + 160} L${xd} ${cy + 160}`} className="l" />
        {[-1, 1].flatMap((s) =>
          [0.25, 0.5, 0.75].map((t) => (
            <path key={`${s}${t}`} d={`M${xs + (xd - xs) * t} ${cy + s * 160} l-6 ${-s * 10}`} className="sottile" />
          )),
        )}
        <path
          fillRule="evenodd"
          d={`M${xd} ${cy - 160} A${160 * K} 160 0 1 1 ${xd} ${cy + 160} A${160 * K} 160 0 1 1 ${xd} ${cy - 160} Z M${xd} ${cy - 104} A${104 * K} 104 0 1 0 ${xd} ${cy + 104} A${104 * K} 104 0 1 0 ${xd} ${cy - 104} Z`}
          className="l pieno-carta"
        />
        <ellipse cx={xd} cy={cy} rx={132 * K} ry={132} className="sottile" strokeDasharray="2 3" />
        <text x={xd + 34} y={cy + 4} transform={`rotate(-78 ${xd + 34} ${cy + 4})`} style={{ fontSize: 9 }}>
          205/55 R16 91V · DOT 3824
        </text>
        <QuotaV x={170} y1={cy - 160} y2={cy + 160} da={xs} testo="Ø 632" />
        <QuotaO y={cy + 196} x1={xs} x2={xd} da={cy + 168} testo="205" />
        <Richiamo n={1} x={200} y={26} a={[xs - 20, cy - 110]} />
      </g>

      <g data-parte data-dx={60} data-dy={-60} transform="translate(60 -60)">
        <path d={`M${290 + 98 * K} ${cy - 98} l10 -16`} className="l" strokeWidth={2.6} />
        <rect x={290 + 98 * K + 7} y={cy - 122} width={8} height={7} className="l pieno-giallo" />
        <Richiamo n={3} x={420} y={cy - 110} a={[290 + 98 * K + 14, cy - 118]} />
      </g>

      <g data-parte data-dx={200} data-dy={0} transform="translate(200 0)">
        {fori.map((r, i) => {
          const x = 300 + 20 * K * Math.cos(r);
          const y = cy + 20 * Math.sin(r);
          return (
            <g key={i}>
              <path d={`M${x} ${y} L${x + 18} ${y}`} className="l" strokeWidth={2.2} />
              <path d={`M${x + 18} ${y - 5} h7 v10 h-7 z`} className="l pieno-carta" />
            </g>
          );
        })}
        <Richiamo n={4} x={360} y={cy + 110} a={[330, cy + 20]} />
      </g>
    </svg>
  );
}

export const LEGENDA_GOMMA = [
  ["1", "Pneumatico: misura e settimana di produzione sul fianco"],
  ["2", "Cerchio, equilibrato con contrappesi adesivi"],
  ["3", "Valvola, sostituita a ogni cambio"],
  ["4", "Bulloni, serrati a mano a coppia"],
];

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
      <title id="ap-t">{`Pianta dell'auto: in giallo le zone del lavoro (${zone.map((z) => ZONE_AUTO[z].etichetta).join(", ") || "nessuna"})`}</title>
      <path d="M20 150 L620 150" className="asse" />
      {/* scocca */}
      <path
        d="M100 70 Q104 58 130 56 L520 56 Q570 60 584 100 Q592 150 584 200 Q570 240 520 244 L130 244 Q104 242 100 230 Q86 150 100 70 Z"
        className="l pieno-carta"
      />
      {/* zone evidenziate */}
      {(Object.keys(ZONE_AUTO) as Zona[]).map((z) => (
        <path key={z} d={ZONE_AUTO[z].d} className="l" data-zona={z} style={{ fill: zone.includes(z) ? "var(--giallo)" : "transparent" }} />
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
            <circle cx={a.ax} cy={a.ay} r={2.5} fill="var(--blu)" />
            <text x={a.lx} y={a.ly - 4} textAnchor="middle" style={{ fontSize: 12 }}>
              {a.etichetta}
            </text>
          </g>
        );
      })}
      <text x={24} y={290} style={{ fontSize: 10 }}>
        VISTA DALL&apos;ALTO · ANTERIORE A DESTRA
      </text>
    </svg>
  );
}

/* ───────────────────────── Mappa come pianta tecnica ───────────────────────── */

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
          <path d="M0 0 L0 8" stroke="var(--blu)" strokeWidth="1" />
        </pattern>
      </defs>
      <path d="M0 330 Q150 300 300 340 T600 320 L600 380 Q450 400 300 392 T0 384 Z" fill="url(#tratteggio)" />
      <path d="M0 330 Q150 300 300 340 T600 320 M0 384 Q150 410 300 392 T600 380" className="quota" />
      <text x={440} y={366} style={{ fontSize: 12 }}>
        FIUME BORMIDA
      </text>

      {/* tangenziale */}
      <path d="M0 60 L600 90 M0 84 L600 114" className="l" />
      <path d="M0 72 L600 102" className="sottile" strokeDasharray="10 8" />
      <text x={20} y={50} style={{ fontSize: 12 }}>
        TANGENZIALE · USCITA ALESSANDRIA SUD
      </text>
      {/* rampa e rotonda */}
      <path d="M150 90 Q170 140 172 180 M178 94 Q196 140 196 180" className="l" />
      <circle cx={184} cy={206} r={30} className="l" />
      <circle cx={184} cy={206} r={12} className="sottile" />
      {/* Via del Ferro (orizzontale) e Via dei Carradori */}
      <path d="M0 196 L154 196 M0 218 L156 218 M214 196 L600 196 M214 218 L600 218" className="l" />
      <text x={470} y={190} style={{ fontSize: 11 }}>
        VIA DEL FERRO
      </text>
      <path d="M360 218 L360 310 M382 218 L382 310" className="l" />
      <text x={350} y={300} transform="rotate(-90 350 300)" style={{ fontSize: 11 }}>
        VIA DEI CARRADORI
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
        <rect key={i} x={x} y={y} width={w} height={h} className="sottile" fill="var(--cemento)" />
      ))}
      {/* officina */}
      <rect x={396} y={232} width={108} height={70} className="l pieno-giallo" />
      <path d="M396 232 L504 302 M504 232 L396 302" className="sottile" />
      <rect x={414} y={246} width={72} height={42} className="l pieno-giallo" />
      <text x={450} y={272} textAnchor="middle" className="num" style={{ fontSize: 16 }}>
        OB · 14
      </text>
      {/* ingresso */}
      <path d="M382 262 L396 262" className="l" strokeWidth={3} />
      <Freccia x={396} y={262} verso="dx" />
      {/* percorso consigliato */}
      <path d="M164 96 Q182 150 184 176 M214 207 L371 207 L371 262" fill="none" stroke="var(--nero)" strokeWidth={2.5} strokeDasharray="1 6" strokeLinecap="round" />
      {/* nord e scala */}
      <g transform="translate(560 30)">
        <circle r={16} className="l pieno-carta" />
        <path d="M0 -12 L6 8 L0 3 L-6 8 Z" fill="var(--nero)" />
        <text y={-20} textAnchor="middle" className="num" style={{ fontSize: 12 }}>
          N
        </text>
      </g>
      <g transform="translate(24 404)">
        <path d="M0 0 h50 M50 0 h50" stroke="var(--nero)" strokeWidth="5" strokeDasharray="50 50" />
        <path d="M0 -6 v12 M50 -6 v12 M100 -6 v12" className="sottile" />
        <text x={108} y={4} style={{ fontSize: 10 }}>
          100 m
        </text>
      </g>
    </svg>
  );
}
