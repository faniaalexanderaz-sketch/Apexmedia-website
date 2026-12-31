/* La margherita fedeltà: 8 petali al tratto, uno diverso dall'altro, disegnata per questa demo.
   Coordinate su un quadrato 200 × 236, centro del fiore in (100, 92). Usata dal componente e dal PDF. */
export const CENTRO = { x: 100, y: 92 };
export const PETALI_FORMA: { d: string; r: number }[] = [
  { r: 0, d: "M88 64 C73 47 74 15 96 9 C121 3 131 34 112 63" },
  { r: 45, d: "M89 64 C70 45 76 14 100 11 C124 10 128 42 111 64" },
  { r: 90, d: "M87 64 C73 44 78 8 101 8 C124 9 125 45 112 63" },
  { r: 135, d: "M89 63 C71 47 72 17 97 12 C122 8 128 40 111 64" },
  { r: 180, d: "M88 64 C74 43 79 13 101 12 C124 13 126 44 112 64" },
  { r: 225, d: "M89 64 C70 46 74 12 98 8 C122 6 129 38 111 63" },
  { r: 270, d: "M87 63 C74 45 76 15 99 11 C124 9 126 41 112 64" },
  { r: 315, d: "M88 64 C71 44 77 10 101 9 C125 11 127 43 111 63" },
];
export const CUORE = "M100 63 C119 62 131 75 130 93 C129 111 117 122 99 121 C81 120 69 109 70 91 C71 74 82 64 100 63 Z";
export const GAMBO = "M103 160 C106 184 99 206 108 230";
export const FOGLIA = "M104 207 C116 186 138 183 152 190 C146 207 124 216 104 207 Z";

/** Ruota un tracciato (solo comandi assoluti M, C, Z) attorno al centro del fiore. */
export function ruota(d: string, gradi: number): string {
  const a = (gradi * Math.PI) / 180, s = Math.sin(a), c = Math.cos(a);
  return d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => {
    const dx = Number(x) - CENTRO.x, dy = Number(y) - CENTRO.y;
    return `${(CENTRO.x + dx * c - dy * s).toFixed(2)} ${(CENTRO.y + dx * s + dy * c).toFixed(2)}`;
  });
}
export const PETALI_PRONTI = PETALI_FORMA.map((p) => ruota(p.d, p.r));
