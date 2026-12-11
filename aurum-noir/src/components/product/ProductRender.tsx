// Render neutri dei prodotti, disegnati in SVG: latte, tagli, confezioni.
// Restano finché dal pannello non arrivano le foto. Nessun marchio di produttori.
import { useId } from "react";
import Image from "next/image";
import type { ConFoto } from "@/lib/catalog/types";

const LATTA: Record<string, [string, string, string]> = {
  argento: ["#eef0f1", "#a7aeb3", "#4f565b"],
  oro: ["#f6e6b8", "#c9a24b", "#6e5220"],
  ambra: ["#efc183", "#b07a35", "#4b2e10"],
  acciaio: ["#c8d6e1", "#6f8798", "#24333e"],
  grafite: ["#9a9ea3", "#55595e", "#18191b"],
  avorio: ["#fffaf0", "#e2d6bf", "#9c8f77"],
  bronzo: ["#e2a676", "#9c6136", "#3e230f"],
};

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <radialGradient id={`${id}-alone`} cx=".5" cy=".46" r=".5">
        <stop offset="0" stopColor="#c9a24b" stopOpacity=".16" />
        <stop offset=".55" stopColor="#c9a24b" stopOpacity=".04" />
        <stop offset="1" stopColor="#c9a24b" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-ombra`} cx=".5" cy=".5" r=".5">
        <stop offset="0" stopColor="#000" stopOpacity=".85" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}-lacca`} x1="0" x2="1">
        <stop offset="0" stopColor="#040404" />
        <stop offset=".3" stopColor="#2c2925" />
        <stop offset=".46" stopColor="#57524a" />
        <stop offset=".62" stopColor="#1f1d1a" />
        <stop offset="1" stopColor="#050505" />
      </linearGradient>
      <linearGradient id={`${id}-oro`} x1="0" x2="1">
        <stop offset="0" stopColor="#5e4718" />
        <stop offset=".35" stopColor="#c9a24b" />
        <stop offset=".5" stopColor="#f6e6b8" />
        <stop offset=".65" stopColor="#c9a24b" />
        <stop offset="1" stopColor="#5e4718" />
      </linearGradient>
      <linearGradient id={`${id}-vetro`} x1="0" x2="1">
        <stop offset="0" stopColor="#fff" stopOpacity=".05" />
        <stop offset=".18" stopColor="#fff" stopOpacity=".28" />
        <stop offset=".3" stopColor="#fff" stopOpacity=".04" />
        <stop offset=".85" stopColor="#fff" stopOpacity=".02" />
        <stop offset="1" stopColor="#fff" stopOpacity=".14" />
      </linearGradient>
      <linearGradient id={`${id}-carne`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#9b3a2a" />
        <stop offset=".5" stopColor="#6e1f15" />
        <stop offset="1" stopColor="#3a0e09" />
      </linearGradient>
      <linearGradient id={`${id}-cotenna`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#c89a68" />
        <stop offset=".45" stopColor="#8a5a33" />
        <stop offset="1" stopColor="#3b2412" />
      </linearGradient>
    </defs>
  );
}

function Latta({ id, tono, etichetta, x = 0, y = 0, s = 1 }: { id: string; tono: string; etichetta?: string; x?: number; y?: number; s?: number }) {
  const [chiaro, medio, scuro] = LATTA[tono] ?? LATTA.oro;
  const g = `${id}-${tono}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id={`${g}-coperchio`} cx=".38" cy=".3" r=".85">
          <stop offset="0" stopColor={chiaro} />
          <stop offset=".45" stopColor={medio} />
          <stop offset="1" stopColor={scuro} />
        </radialGradient>
        <linearGradient id={`${g}-bordo`} x1="0" x2="1">
          <stop offset="0" stopColor={scuro} />
          <stop offset=".42" stopColor={chiaro} />
          <stop offset=".6" stopColor={medio} />
          <stop offset="1" stopColor={scuro} />
        </linearGradient>
      </defs>
      {/* corpo laccato nero */}
      <path d="M70 196v56a130 40 0 0 0 260 0v-56z" fill={`url(#${id}-lacca)`} />
      <path d="M70 214a130 40 0 0 0 260 0" fill="none" stroke={`url(#${id}-oro)`} strokeWidth="1.2" opacity=".9" />
      {etichetta ? (
        <text x="200" y="247" textAnchor="middle" fontSize="11" letterSpacing="5" fill="#e8d3a0" fontFamily="var(--font-inter-tight), sans-serif" opacity=".9">
          {etichetta.toUpperCase()}
        </text>
      ) : null}
      {/* bordo del coperchio */}
      <path d="M66 190v12a134 42 0 0 0 268 0v-12z" fill={`url(#${g}-bordo)`} />
      <ellipse cx="200" cy="190" rx="134" ry="42" fill={`url(#${g}-coperchio)`} />
      <ellipse cx="200" cy="190" rx="112" ry="34" fill="none" stroke={chiaro} strokeOpacity=".45" strokeWidth="1" />
      <ellipse cx="200" cy="190" rx="104" ry="31.5" fill="none" stroke={scuro} strokeOpacity=".55" strokeWidth="1" />
      <ellipse cx="200" cy="190" rx="58" ry="17" fill="none" stroke={chiaro} strokeOpacity=".35" strokeWidth=".8" />
      {/* monogramma inciso in prospettiva */}
      <g transform="translate(200 190) scale(.62 .2) translate(-48 -32)" opacity=".55">
        <path d="M29.6 6h3.2L17.4 56h-2.6zM29.6 6h3.6l15.4 50h-6.9zM47.6 8.2h1.8v47.9h-1.8zM47.6 6h5.8l21.2 50h-5.6zM72.8 6h1.8v50h-1.8z" fill={scuro} />
      </g>
      {/* riflesso */}
      <path d="M100 172c40-18 120-22 170-8" stroke="#fff" strokeOpacity=".35" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Ombra({ id, y = 300, rx = 150 }: { id: string; y?: number; rx?: number }) {
  return <ellipse cx="200" cy={y} rx={rx} ry={rx * 0.16} fill={`url(#${id}-ombra)`} />;
}

function Prosciutto({ id, paleta = false }: { id: string; paleta?: boolean }) {
  const t = paleta ? "translate(40 30) scale(.82)" : undefined;
  return (
    <g transform={t}>
      <Ombra id={id} y={318} rx={170} />
      {/* corda */}
      <path d="M54 92c-14-30 4-56 18-44" stroke="#a88a5a" strokeWidth="2" fill="none" />
      {/* zoccolo */}
      <path d="M44 84c10-12 30-10 38 2l-6 18c-10 6-24 2-30-6z" fill="#0d0b0a" />
      <path d="M46 88c8-6 20-6 28 0" stroke="#3a332c" strokeWidth="1.5" fill="none" />
      {/* coscia */}
      <path
        d="M76 98c14 6 22 18 32 30 40 46 96 50 160 58 58 8 86 52 70 102-16 48-82 66-138 40-36-17-52-52-72-96-15-33-32-62-58-84z"
        fill={`url(#${id}-cotenna)`}
      />
      {/* faccia di taglio con marezzatura */}
      <path d="M238 196c46 0 82 26 82 62 0 30-30 48-66 46-40-2-70-26-70-58 0-30 22-50 54-50z" fill={`url(#${id}-carne)`} />
      <path d="M238 196c46 0 82 26 82 62 0 30-30 48-66 46-40-2-70-26-70-58 0-30 22-50 54-50z" fill="none" stroke="#f1dcc0" strokeWidth="5" strokeOpacity=".75" />
      <g stroke="#f3e3cc" strokeOpacity=".55" strokeWidth="1.4" fill="none" strokeLinecap="round">
        <path d="M206 236c18-6 34 4 50 0s30-8 44 4" />
        <path d="M200 262c22 4 40-6 60 2 14 6 30 4 46-2" />
        <path d="M216 286c16 2 30-4 44 0" />
        <path d="M228 214c12 4 26 0 38 6" />
      </g>
      <path d="M120 138c30 30 70 38 110 44" stroke="#f0d2a6" strokeOpacity=".35" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Fette({ id }: { id: string }) {
  return (
    <g>
      <Ombra id={id} y={296} rx={160} />
      <ellipse cx="200" cy="262" rx="160" ry="48" fill="#141210" stroke="#2c2824" />
      <ellipse cx="200" cy="258" rx="146" ry="42" fill="#1b1815" />
      {[-56, -28, 0, 28, 56].map((r, i) => (
        <g key={r} transform={`translate(${200 + r * 1.6} ${252 - Math.abs(r) * 0.15}) rotate(${r * 0.6})`}>
          <path d="M-46 0c10-22 70-26 92-8 8 8-4 22-22 24-30 4-64 2-70-16z" fill={`url(#${id}-carne)`} opacity={0.96 - i * 0.03} />
          <path d="M-44 4c18 10 54 12 86-2" stroke="#f3e3cc" strokeOpacity=".7" strokeWidth="3" fill="none" />
          <path d="M-30-6c12-4 30-4 44 0" stroke="#f3e3cc" strokeOpacity=".35" strokeWidth="1" fill="none" />
        </g>
      ))}
    </g>
  );
}

function Salume({ id, tono }: { id: string; tono: "lomo" | "chorizo" | "disossato" }) {
  const colore = tono === "chorizo" ? ["#a7321e", "#5d140a"] : tono === "lomo" ? ["#8d2a1d", "#3e0d08"] : ["#7a2418", "#3a0d08"];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sal-${tono}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={colore[0]} />
          <stop offset="1" stopColor={colore[1]} />
        </linearGradient>
      </defs>
      <Ombra id={id} y={292} rx={160} />
      <g transform="rotate(-14 200 220)">
        <rect x="60" y="176" width="270" height="86" rx={tono === "disossato" ? 22 : 43} fill={`url(#${id}-sal-${tono})`} />
        <rect x="60" y="176" width="270" height="86" rx={tono === "disossato" ? 22 : 43} fill={`url(#${id}-vetro)`} opacity={tono === "disossato" ? 1 : 0.4} />
        {tono !== "disossato"
          ? [104, 158, 212, 266].map((x) => <path key={x} d={`M${x} 174v90`} stroke="#d9c39b" strokeWidth="2" opacity=".75" />)
          : null}
        <ellipse cx="330" cy="219" rx="24" ry="43" fill={tono === "chorizo" ? "#b8452b" : "#a0402e"} />
        <g stroke="#f4e2c7" strokeOpacity=".7" strokeWidth="1.4" fill="none">
          <path d="M322 196c6 6 10 4 14 10M318 226c8 2 12 8 20 6M326 244c4-4 8-2 10 2" />
        </g>
      </g>
    </g>
  );
}

function Culatello({ id }: { id: string }) {
  return (
    <g>
      <Ombra id={id} y={318} rx={140} />
      <path d="M200 66c-18 0-26 18-22 34-52 24-96 82-90 144 6 56 56 80 112 80s106-24 112-80c6-62-38-120-90-144 4-16-4-34-22-34z" fill={`url(#${id}-cotenna)`} />
      <g stroke="#e9d6ae" strokeOpacity=".55" strokeWidth="1.6" fill="none">
        <path d="M112 170c50 20 126 20 176 0M96 220c60 22 148 22 208 0M98 270c60 20 144 20 204 0" />
        <path d="M160 108c-20 60-26 140-6 212M240 108c20 60 26 140 6 212M200 100v226" />
      </g>
      <path d="M190 66c4-20 16-20 20 0" stroke="#e9d6ae" strokeWidth="2" fill="none" />
    </g>
  );
}

function Forma({ id, tono }: { id: string; tono: "40" | "60" | "72" }) {
  const pasta = tono === "72" ? ["#e7c681", "#b98d3e"] : tono === "60" ? ["#eed392", "#c49b4f"] : ["#f3e1a8", "#cfaa62"];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-pasta${tono}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={pasta[0]} />
          <stop offset="1" stopColor={pasta[1]} />
        </linearGradient>
      </defs>
      <Ombra id={id} y={304} rx={160} />
      {/* faccia superiore */}
      <path d="M70 196 300 120l40 62-230 82z" fill={`url(#${id}-pasta${tono})`} />
      {/* fianco con crosta */}
      <path d="M110 264l230-82v44L110 310z" fill="#a8742f" />
      <path d="M110 264l230-82v10L110 276z" fill="#7a5220" />
      <g fill="#5d3c15" opacity=".55">
        {Array.from({ length: 22 }, (_, i) => (
          <circle key={i} cx={124 + i * 10} cy={296 - i * 3.6 + (i % 2) * 4} r="1.6" />
        ))}
      </g>
      <path d="M70 196l40 68v46L70 242z" fill="#c29350" />
      {/* cristalli */}
      <g fill="#fff8e6" opacity=".7">
        {[
          [150, 200],
          [190, 190],
          [230, 170],
          [260, 160],
          [210, 214],
          [170, 224],
          [280, 186],
          [130, 222],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={1.6 + (i % 3) * 0.6} />
        ))}
      </g>
    </g>
  );
}

function Bottiglia({ id, tono }: { id: string; tono: "aceto" | "olio" }) {
  if (tono === "olio") {
    return (
      <g>
        <Ombra id={id} y={330} rx={90} />
        <rect x="160" y="110" width="80" height="214" rx="8" fill="#16210f" />
        <rect x="160" y="110" width="80" height="214" rx="8" fill={`url(#${id}-vetro)`} />
        <path d="M178 110c0-20 8-28 8-44h28c0 16 8 24 8 44z" fill="#16210f" />
        <rect x="184" y="40" width="32" height="30" rx="3" fill={`url(#${id}-oro)`} />
        <rect x="166" y="200" width="68" height="76" fill="#0b0b0a" stroke="#c9a24b" strokeOpacity=".7" />
        <text x="200" y="236" textAnchor="middle" fontSize="8" letterSpacing="2.5" fill="#e8d3a0" fontFamily="var(--font-inter-tight), sans-serif">
          CORATINA
        </text>
        <path d="M200 250h-18M200 250h18" stroke="#c9a24b" strokeOpacity=".7" />
      </g>
    );
  }
  return (
    <g>
      <Ombra id={id} y={326} rx={100} />
      <path d="M200 150c-60 0-92 50-84 104 6 40 40 64 84 64s78-24 84-64c8-54-24-104-84-104z" fill="#24120a" />
      <path d="M200 176c-46 0-70 40-64 80 4 30 30 48 64 48s60-18 64-48c6-40-18-80-64-80z" fill="#3e1c0b" opacity=".9" />
      <path d="M200 150c-60 0-92 50-84 104 6 40 40 64 84 64s78-24 84-64c8-54-24-104-84-104z" fill={`url(#${id}-vetro)`} />
      <rect x="188" y="92" width="24" height="62" fill="#24120a" />
      <rect x="182" y="62" width="36" height="34" rx="4" fill={`url(#${id}-oro)`} />
    </g>
  );
}

function Bottarga({ id }: { id: string }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-bott`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e0a052" />
          <stop offset=".5" stopColor="#b26a24" />
          <stop offset="1" stopColor="#5e2f0b" />
        </linearGradient>
      </defs>
      <Ombra id={id} y={286} rx={170} />
      <g transform="rotate(-10 200 220)">
        <path d="M60 210c20-40 120-46 280-24 14 18 14 30 0 40-160 22-260 18-280-16z" fill={`url(#${id}-bott)`} />
        <path d="M70 236c24-26 116-30 262-10 12 14 10 24-4 30-150 16-240 12-258-20z" fill={`url(#${id}-bott)`} opacity=".92" />
        <path d="M90 198c60-14 140-12 220 0" stroke="#ffd9a1" strokeOpacity=".5" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
}

function Zafferano({ id }: { id: string }) {
  return (
    <g>
      <Ombra id={id} y={324} rx={80} />
      <rect x="164" y="140" width="72" height="176" rx="12" fill="#0f0d0c" stroke="#3a342e" />
      <g stroke="#c2311e" strokeWidth="2.4" strokeLinecap="round" opacity=".95">
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d={`M${176 + (i * 37) % 48} ${300 - (i * 13) % 60}l${(i % 3) * 6 - 6} -${22 + (i % 4) * 6}`} />
        ))}
      </g>
      <rect x="164" y="140" width="72" height="176" rx="12" fill={`url(#${id}-vetro)`} />
      <rect x="158" y="104" width="84" height="40" rx="6" fill={`url(#${id}-oro)`} />
    </g>
  );
}

function Tartufo({ id, tono }: { id: string; tono: "nero" | "bianco" }) {
  const c = tono === "nero" ? ["#4a4039", "#1b1613", "#070605"] : ["#efe1c4", "#c7ab7d", "#6e5636"];
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-tart-${tono}`} cx=".36" cy=".32" r=".8">
          <stop offset="0" stopColor={c[0]} />
          <stop offset=".55" stopColor={c[1]} />
          <stop offset="1" stopColor={c[2]} />
        </radialGradient>
      </defs>
      <Ombra id={id} y={300} rx={130} />
      <path d="M200 110c64-6 116 40 112 104-4 62-56 94-114 90-62-4-102-44-98-102 4-56 42-88 100-92z" fill={`url(#${id}-tart-${tono})`} />
      <g fill={tono === "nero" ? "#5b5048" : "#fff4dc"} opacity=".45">
        {Array.from({ length: 70 }, (_, i) => {
          const a = i * 2.399;
          const r = 12 + ((i * 37) % 92);
          return <circle key={i} cx={200 + Math.cos(a) * r} cy={210 + Math.sin(a) * r * 0.86} r={1.4 + (i % 3)} />;
        })}
      </g>
      {/* fetta che mostra la gleba */}
      <ellipse cx="300" cy="290" rx="48" ry="16" fill={tono === "nero" ? "#2a1d1a" : "#d9c19b"} />
      <path d="M262 290c14-6 22 4 36-2s22-2 34 4M270 296c12 2 24-2 40 0" stroke={tono === "nero" ? "#e9dccc" : "#8a6a44"} strokeOpacity=".7" strokeWidth="1.2" fill="none" />
    </g>
  );
}

const BARATTOLO: Record<string, [string, string]> = {
  miele: ["#e7b24a", "#9a6614"],
  burro: ["#efe1a8", "#c9b16b"],
  salsa: ["#4b3a2a", "#20170f"],
  carpaccio: ["#3a2c24", "#120c09"],
  ventresca: ["#d7a58f", "#8f5a3e"],
  manuka: ["#b9701f", "#4e2806"],
};

function Barattolo({ id, tono }: { id: string; tono: string }) {
  const [a, b] = BARATTOLO[tono] ?? BARATTOLO.miele;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-cont-${tono}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <Ombra id={id} y={318} rx={110} />
      <rect x="128" y="160" width="144" height="150" rx="18" fill={`url(#${id}-cont-${tono})`} />
      <rect x="128" y="160" width="144" height="150" rx="18" fill={`url(#${id}-vetro)`} />
      <rect x="128" y="206" width="144" height="58" fill="#0b0a09" />
      <path d="M140 214h120M140 256h120" stroke="#c9a24b" strokeOpacity=".7" />
      <circle cx="200" cy="235" r="7" fill="#c9a24b" opacity=".8" />
      <rect x="122" y="128" width="156" height="36" rx="6" fill={`url(#${id}-oro)`} />
      <path d="M126 140h148" stroke="#5e4718" strokeOpacity=".5" />
    </g>
  );
}

function Salmone({ id }: { id: string }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-salm`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff8a5c" />
          <stop offset=".6" stopColor="#d4472a" />
          <stop offset="1" stopColor="#7a1f10" />
        </linearGradient>
      </defs>
      <Ombra id={id} y={296} rx={170} />
      <rect x="40" y="226" width="320" height="56" rx="6" fill="#1c1916" stroke="#3a342e" />
      <path d="M58 228c40-70 220-84 290-46 10 18 4 34-12 42-90 18-200 20-278 4z" fill={`url(#${id}-salm)`} />
      <g stroke="#ffe0cc" strokeOpacity=".55" strokeWidth="1.6" fill="none">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <path key={i} d={`M${90 + i * 36} 226c6-22 18-40 34-52`} />
        ))}
      </g>
    </g>
  );
}

function Granchio({ id }: { id: string }) {
  const zampa = (x: number, y: number, r: number, k: number) => (
    <g key={k} transform={`translate(${x} ${y}) rotate(${r})`}>
      <rect x="0" y="-11" width="120" height="22" rx="11" fill="#c2402a" />
      <rect x="0" y="-11" width="120" height="8" rx="4" fill="#e4744f" opacity=".7" />
      <circle cx="120" cy="0" r="12" fill="#9e2f1d" />
      <rect x="128" y="-8" width="80" height="16" rx="8" fill="#c94a30" />
      <g fill="#f4b08f" opacity=".7">
        <circle cx="30" cy="-2" r="2" />
        <circle cx="60" cy="3" r="2" />
        <circle cx="160" cy="-1" r="1.8" />
      </g>
    </g>
  );
  return (
    <g>
      <Ombra id={id} y={300} rx={170} />
      {zampa(50, 250, -18, 1)}
      {zampa(64, 278, -8, 2)}
      {zampa(80, 226, -28, 3)}
      <path d="M268 160c30-10 54 6 56 28-18 4-34 0-44-8 12 18 6 36-14 40-14-20-14-46 2-60z" fill="#d24a2f" />
    </g>
  );
}

function Wagyu({ id }: { id: string }) {
  return (
    <g>
      <Ombra id={id} y={304} rx={160} />
      <path d="M70 200l210-50 60 40-200 70z" fill="#c9605a" />
      <path d="M140 260l200-70v40l-200 76z" fill="#8f2f2a" />
      <path d="M70 200l70 60v46l-70-60z" fill="#a3403a" />
      <g stroke="#fbeee6" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity=".85">
        <path d="M100 206c30-14 60 4 90-10s50-12 80-24" />
        <path d="M120 222c26-6 50 10 84-4s54-10 86-20" />
        <path d="M150 240c22-10 44 2 70-8s40-12 70-18" />
        <path d="M110 194c22-4 40-12 66-16" />
        <path d="M240 176c14 6 30 8 44 4" />
        <path d="M160 228c10-2 16 6 26 2M210 214c10 4 20 2 28-4" />
      </g>
      <g stroke="#fbeee6" strokeWidth="1.4" fill="none" opacity=".55">
        <path d="M150 276c40-14 100-34 180-62M150 292c40-14 100-36 180-64" />
      </g>
    </g>
  );
}

const SCATOLA: Record<string, string> = {
  rito: "#c9a24b",
  dehesa: "#8c3a2c",
  italia: "#6e7a45",
  absolu: "#e8d3a0",
  misura: "#c9a24b",
};

function Scatola({ id, tono }: { id: string; tono: string }) {
  const nastro = SCATOLA[tono] ?? "#c9a24b";
  return (
    <g>
      <Ombra id={id} y={318} rx={170} />
      {/* fianco */}
      <path d="M60 196l140 52 140-52v80l-140 52-140-52z" fill="#0f0e0d" />
      <path d="M200 248l140-52v80l-140 52z" fill="#191715" />
      {/* coperchio */}
      <path d="M60 196l140-52 140 52-140 52z" fill="#23201c" />
      <path d="M60 196l140-52 140 52-140 52z" fill={`url(#${id}-vetro)`} opacity=".5" />
      {/* nastro */}
      <path d="M118 174l140 52M142 166l140 52" stroke={nastro} strokeWidth="9" opacity=".9" />
      <path d="M258 226v80M282 218v80" stroke={nastro} strokeWidth="9" opacity=".75" />
      <circle cx="200" cy="196" r="12" fill={`url(#${id}-oro)`} />
      <circle cx="200" cy="196" r="5" fill="#0a0a0b" opacity=".7" />
      <path d="M200 248v80" stroke="#c9a24b" strokeOpacity=".35" />
    </g>
  );
}

function Cucchiaino({ id }: { id: string }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-madre`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fdf7ee" />
          <stop offset=".3" stopColor="#e6dcef" />
          <stop offset=".55" stopColor="#d6ecea" />
          <stop offset=".8" stopColor="#f2e2cf" />
          <stop offset="1" stopColor="#bfb3a6" />
        </linearGradient>
      </defs>
      <Ombra id={id} y={286} rx={160} />
      {[0, 1].map((k) => (
        <g key={k} transform={`translate(${k * 26} ${k * 22}) rotate(-18 200 220)`}>
          <ellipse cx="110" cy="224" rx="52" ry="34" fill={`url(#${id}-madre)`} />
          <ellipse cx="114" cy="226" rx="38" ry="22" fill="#fff" opacity=".25" />
          <path d="M158 218h190c8 0 8 12 0 12H158z" fill={`url(#${id}-madre)`} />
        </g>
      ))}
    </g>
  );
}

function Coppa({ id }: { id: string }) {
  return (
    <g>
      <Ombra id={id} y={324} rx={150} />
      <path d="M180 270h40l14 46h-68z" fill={`url(#${id}-oro)`} />
      <ellipse cx="200" cy="316" rx="70" ry="12" fill={`url(#${id}-oro)`} />
      <path d="M62 170c0 64 62 104 138 104s138-40 138-104z" fill="#d6e4ea" opacity=".16" />
      <path d="M62 170c0 64 62 104 138 104s138-40 138-104z" fill={`url(#${id}-vetro)`} />
      <g fill="#f3f7fa" opacity=".55">
        {Array.from({ length: 26 }, (_, i) => (
          <path key={i} d={`M${86 + ((i * 47) % 230)} ${178 + ((i * 29) % 50)}l10-6 8 8-10 6z`} />
        ))}
      </g>
      <ellipse cx="200" cy="170" rx="138" ry="30" fill="none" stroke="#e8f1f5" strokeOpacity=".5" />
      <Latta id={id} tono="oro" x={100} y={36} s={0.5} />
    </g>
  );
}

function Coltello({ id }: { id: string }) {
  return (
    <g transform="rotate(-24 200 210)">
      <Ombra id={id} y={262} rx={170} />
      <path d="M40 210h236v14H52c-8 0-12-4-12-14z" fill="#cfd4d6" />
      <path d="M40 210h236v4H40z" fill="#fff" opacity=".7" />
      <rect x="276" y="204" width="92" height="26" rx="10" fill="#6b4a2a" />
      <path d="M284 210h76M284 224h76" stroke="#3b2814" strokeOpacity=".6" />
      <circle cx="300" cy="217" r="2.6" fill="#c9a24b" />
      <circle cx="344" cy="217" r="2.6" fill="#c9a24b" />
    </g>
  );
}

function Jamonero({ id }: { id: string }) {
  return (
    <g>
      <Ombra id={id} y={314} rx={170} />
      <path d="M50 268l150-40 150 40-150 40z" fill="#5a3a22" />
      <path d="M50 268v18l150 40v-18zM350 268v18l-150 40v-18z" fill="#3b2614" />
      <rect x="92" y="150" width="18" height="120" fill="#cfd4d6" />
      <path d="M80 150h42v20H80z" fill="#9aa1a4" />
      <path d="M84 132c10-16 30-16 34 0" stroke="#cfd4d6" strokeWidth="6" fill="none" />
      <path d="M286 232l-10-60h22l8 60z" fill="#cfd4d6" />
    </g>
  );
}

function Servizio({ id }: { id: string }) {
  return (
    <g>
      <Fette id={id} />
      <g transform="translate(20 -70) scale(.9)">
        <Coltello id={id} />
      </g>
    </g>
  );
}

/** Foto del prodotto se c'è, altrimenti il render disegnato. */
export function ProductRender({
  visual,
  etichetta,
  className,
  titolo,
  sizes = "(min-width:1024px) 25vw, 50vw",
  prima = false,
}: {
  visual: ConFoto;
  etichetta?: string;
  className?: string;
  titolo?: string;
  sizes?: string;
  /** true per la foto principale della pagina (LCP) */
  prima?: boolean;
}) {
  if (visual.foto) {
    return (
      <span className={`relative block overflow-hidden ${className ?? ""}`}>
        <Image
          src={visual.foto}
          alt={titolo ?? ""}
          fill
          sizes={sizes}
          className="object-cover"
          {...(prima ? { fetchPriority: "high" as const, loading: "eager" as const } : {})}
        />
      </span>
    );
  }
  return <RenderDisegnato visual={visual} etichetta={etichetta} className={className} titolo={titolo} />;
}

function RenderDisegnato({
  visual,
  etichetta,
  className,
  titolo,
}: {
  visual: ConFoto;
  etichetta?: string;
  className?: string;
  titolo?: string;
}) {
  // id unici per istanza: un render nascosto (display:none) non deve rompere i gradienti degli altri
  const id = `an${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  let corpo: React.ReactNode;
  switch (visual.kind) {
    case "tin":
      corpo = (
        <>
          <Ombra id={id} y={300} rx={170} />
          <Latta id={id} tono={visual.tone} etichetta={etichetta} y={6} />
        </>
      );
      break;
    case "tris":
      corpo = (
        <>
          <Ombra id={id} y={300} rx={180} />
          <Latta id={id} tono="oro" x={-6} y={92} s={0.62} />
          <Latta id={id} tono="ambra" x={150} y={92} s={0.62} />
          <Latta id={id} tono="acciaio" x={72} y={150} s={0.62} />
        </>
      );
      break;
    case "ham":
      corpo = <Prosciutto id={id} />;
      break;
    case "paleta":
      corpo = <Prosciutto id={id} paleta />;
      break;
    case "slices":
      corpo = <Fette id={id} />;
      break;
    case "boned":
      corpo = <Salume id={id} tono="disossato" />;
      break;
    case "cured":
      corpo = <Salume id={id} tono={visual.tone} />;
      break;
    case "culatello":
      corpo = <Culatello id={id} />;
      break;
    case "wedge":
      corpo = <Forma id={id} tono={visual.tone} />;
      break;
    case "bottle":
      corpo = <Bottiglia id={id} tono={visual.tone} />;
      break;
    case "bottarga":
      corpo = <Bottarga id={id} />;
      break;
    case "saffron":
      corpo = <Zafferano id={id} />;
      break;
    case "truffle":
      corpo = <Tartufo id={id} tono={visual.tone} />;
      break;
    case "jar":
      corpo = <Barattolo id={id} tono={visual.tone} />;
      break;
    case "salmon":
      corpo = <Salmone id={id} />;
      break;
    case "crab":
      corpo = <Granchio id={id} />;
      break;
    case "wagyu":
      corpo = <Wagyu id={id} />;
      break;
    case "box":
      corpo = <Scatola id={id} tono={visual.tone} />;
      break;
    case "spoon":
      corpo = <Cucchiaino id={id} />;
      break;
    case "icebowl":
      corpo = <Coppa id={id} />;
      break;
    case "knife":
      corpo = <Coltello id={id} />;
      break;
    case "stand":
      corpo = <Jamonero id={id} />;
      break;
    case "service":
      corpo = <Servizio id={id} />;
      break;
  }
  return (
    <svg viewBox="0 0 400 400" className={className} {...(titolo ? { role: "img", "aria-label": titolo } : { "aria-hidden": true })}>
      <Defs id={id} />
      <rect width="400" height="400" fill={`url(#${id}-alone)`} />
      {corpo}
    </svg>
  );
}
