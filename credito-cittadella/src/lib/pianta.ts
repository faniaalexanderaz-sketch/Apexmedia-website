/**
 * La pianta a stella della Cittadella di Alessandria, ridotta a geometria:
 * un esagono con sei bastioni a punta di freccia (fianchi rientranti) e sei rivellini
 * davanti alle cortine. Tutto centrato in 0,0 con raggio R.
 */
const rad = (g: number) => (g * Math.PI) / 180;
const pt = (r: number, a: number) => [r * Math.cos(rad(a)), r * Math.sin(rad(a))] as const;
const f = (n: number) => Math.round(n * 100) / 100;
const ap = (p: readonly [number, number]) => `${f(p[0])} ${f(p[1])}`;

export type OpzStella = { bastioni?: number; rotazione?: number };

/** Perimetro dei bastioni: un solo tracciato chiuso. */
export function stella(R: number, { bastioni = 6, rotazione = -90 }: OpzStella = {}) {
  const passo = 360 / bastioni;
  const r0 = R * 0.6; // cortina
  const r1 = R * 0.69; // spalla del bastione
  const punti: (readonly [number, number])[] = [];
  for (let i = 0; i < bastioni; i++) {
    const a = rotazione + i * passo;
    punti.push(pt(r0, a - 21), pt(r1, a - 15), pt(R, a), pt(r1, a + 15), pt(r0, a + 21));
  }
  return `M${punti.map(ap).join("L")}Z`;
}

/** Rivellini: triangoli davanti a ogni cortina. */
export function rivellini(R: number, { bastioni = 6, rotazione = -90 }: OpzStella = {}) {
  const passo = 360 / bastioni;
  let d = "";
  for (let i = 0; i < bastioni; i++) {
    const a = rotazione + i * passo + passo / 2;
    d += `M${ap(pt(R * 0.6, a - 11))}L${ap(pt(R * 0.84, a))}L${ap(pt(R * 0.6, a + 11))}`;
  }
  return d;
}

/** Piazza d'armi interna: esagono semplice. */
export function esagono(r: number, rotazione = -90) {
  const p = Array.from({ length: 6 }, (_, i) => pt(r, rotazione + i * 60 + 30));
  return `M${p.map(ap).join("L")}Z`;
}

/** Il monogramma "CC": due archi aperti a destra, intrecciati. */
export function monogramma(r: number) {
  const arco = (cx: number) => {
    const a0 = 48, a1 = 312;
    const [x0, y0] = pt(r, a0);
    const [x1, y1] = pt(r, a1);
    // da basso-destra a alto-destra passando a sinistra
    return `M${f(cx + x0)} ${f(y0)}A${r} ${r} 0 1 1 ${f(cx + x1)} ${f(y1)}`;
  };
  return [arco(-r * 0.36), arco(r * 0.36)];
}
