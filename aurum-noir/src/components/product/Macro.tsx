// Macro della grana (caviale) o del taglio (salumi, formaggi): segnaposto finché non arrivano le foto macro.
import Image from "next/image";
import type { ConFoto } from "@/lib/catalog/types";
import { ProductRender } from "./ProductRender";

const PERLE: Record<string, [string, string]> = {
  argento: ["#9aa0a3", "#2f3336"],
  oro: ["#c89b4c", "#3b2a10"],
  ambra: ["#b98345", "#30200c"],
  acciaio: ["#4d5256", "#0c0e10"],
  grafite: ["#55595c", "#101213"],
  avorio: ["#fff4d6", "#b9a67a"],
  bronzo: ["#a27c5a", "#2e2218"],
};

export function Macro({ visual }: { visual: ConFoto }) {
  if (visual.foto) {
    // "da vicino": la stessa foto ingrandita sul soggetto
    return (
      <div className="absolute inset-0 overflow-hidden">
        <Image src={visual.foto} alt="" fill sizes="100vw" className="scale-[2.1] object-cover object-[50%_62%]" />
      </div>
    );
  }
  if (visual.kind === "tin" || visual.kind === "tris") {
    const [chiaro, scuro] = PERLE[visual.kind === "tin" ? visual.tone : "ambra"];
    const perle = Array.from({ length: 64 }, (_, i) => {
      const r = 6 + (i % 4);
      const x = (i % 8) * 50 + (Math.floor(i / 8) % 2) * 25 + 20;
      const y = Math.floor(i / 8) * 46 + 26;
      return { x, y, r: 21 + (r - 7) };
    });
    return (
      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full" role="img" aria-label="Macro della grana del caviale">
        <defs>
          <radialGradient id="macro-perla" cx=".35" cy=".3" r=".8">
            <stop offset="0" stopColor="#fff" stopOpacity=".9" />
            <stop offset=".12" stopColor={chiaro} />
            <stop offset="1" stopColor={scuro} />
          </radialGradient>
        </defs>
        <rect width="400" height="400" fill={scuro} />
        {perle.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="url(#macro-perla)" />
        ))}
      </svg>
    );
  }
  if (["ham", "paleta", "slices", "boned", "cured", "culatello", "wagyu"].includes(visual.kind)) {
    return (
      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full" role="img" aria-label="Macro del taglio: marezzatura">
        <defs>
          <linearGradient id="macro-carne" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={visual.kind === "wagyu" ? "#c9605a" : "#9b3a2a"} />
            <stop offset="1" stopColor={visual.kind === "wagyu" ? "#8f2f2a" : "#4a120b"} />
          </linearGradient>
        </defs>
        <rect width="400" height="400" fill="url(#macro-carne)" />
        <g stroke="#f6e7d2" strokeLinecap="round" fill="none" opacity=".75">
          {Array.from({ length: visual.kind === "wagyu" ? 40 : 22 }, (_, i) => (
            <path key={i} d={`M${-20 + ((i * 53) % 400)} ${(i * 37) % 400}c40 ${10 + (i % 5) * 6} 70 -${20 + (i % 3) * 8} 120 ${i % 2 ? 14 : -10}s60 ${8 + (i % 4) * 5} 90 -6`} strokeWidth={0.8 + (i % 4) * 0.9} />
          ))}
        </g>
        <path d="M0 330c80 20 160-10 240 8s120 10 160-4v66H0z" fill="#f4e3c9" opacity=".85" />
      </svg>
    );
  }
  if (visual.kind === "wedge") {
    return (
      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full" role="img" aria-label="Macro della pasta: cristalli di tirosina">
        <rect width="400" height="400" fill="#e2c27e" />
        <g fill="#fff8e6">
          {Array.from({ length: 90 }, (_, i) => (
            <circle key={i} cx={(i * 97) % 400} cy={(i * 61) % 400} r={1.5 + (i % 5) * 1.2} opacity={0.5 + (i % 3) * 0.2} />
          ))}
        </g>
        <g fill="#c49b4f" opacity=".5">
          {Array.from({ length: 40 }, (_, i) => (
            <ellipse key={i} cx={(i * 131) % 400} cy={(i * 89) % 400} rx={6 + (i % 4) * 3} ry={3 + (i % 3)} />
          ))}
        </g>
      </svg>
    );
  }
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-[-45%]">
        <ProductRender visual={visual} className="h-full w-full" />
      </div>
    </div>
  );
}
