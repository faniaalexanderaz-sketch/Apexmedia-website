// Codice "a quadretti" finto: sembra un QR (tre mirini, griglia 25×25) ma non contiene dati.
export function matriceFinta(seme: string, n = 25): boolean[][] {
  let h = 0;
  for (const c of seme) h = (Math.imul(h ^ c.charCodeAt(0), 2654435761) >>> 0) || 1;
  const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0), (h >>> 8) / 16777216);
  const m = Array.from({ length: n }, () => Array.from({ length: n }, () => rnd() > 0.52));
  const mirino = (x: number, y: number) => {
    for (let i = -1; i < 8; i++)
      for (let j = -1; j < 8; j++) {
        const X = x + i, Y = y + j;
        if (X < 0 || Y < 0 || X >= n || Y >= n) continue;
        const bordo = i === 0 || i === 6 || j === 0 || j === 6;
        const cuore = i >= 2 && i <= 4 && j >= 2 && j <= 4;
        m[Y][X] = i >= 0 && i <= 6 && j >= 0 && j <= 6 && (bordo || cuore);
      }
  };
  mirino(0, 0);
  mirino(n - 7, 0);
  mirino(0, n - 7);
  return m;
}
