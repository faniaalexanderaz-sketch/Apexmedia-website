// QR finto: ha l'aspetto di un QR (tre mirini, griglia 25×25) ma il contenuto è solo un disegno ricavato dal codice.

export function matriceQr(seme: string, n = 25): boolean[][] {
  let h = 2166136261;
  for (let i = 0; i < seme.length; i++) {
    h ^= seme.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const caso = () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return (h >>> 0) / 4294967296;
  };
  const m = Array.from({ length: n }, () => Array.from({ length: n }, () => caso() > 0.52));
  const mirino = (r: number, c: number) => {
    for (let y = -1; y <= 7; y++)
      for (let x = -1; x <= 7; x++) {
        const yy = r + y, xx = c + x;
        if (yy < 0 || xx < 0 || yy >= n || xx >= n) continue;
        const bordo = y === 0 || y === 6 || x === 0 || x === 6;
        const centro = y >= 2 && y <= 4 && x >= 2 && x <= 4;
        m[yy][xx] = y >= 0 && y <= 6 && x >= 0 && x <= 6 && (bordo || centro);
      }
  };
  mirino(0, 0);
  mirino(0, n - 7);
  mirino(n - 7, 0);
  for (let i = 8; i < n - 8; i++) m[6][i] = m[i][6] = i % 2 === 0;
  return m;
}
