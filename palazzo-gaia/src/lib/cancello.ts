// Disegno del cancello a soffietto su canvas: due ante che si ripiegano verso i lati.
// apertura 0 = chiuso, 1 = tutto ripiegato. Solo linee: leggero anche sul telefono.

export type Tela = { ctx: CanvasRenderingContext2D; w: number; h: number; dpr: number };

export function preparaTela(canvas: HTMLCanvasElement): Tela | null {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const r = canvas.getBoundingClientRect();
  canvas.width = Math.round(r.width * dpr);
  canvas.height = Math.round(r.height * dpr);
  return { ctx, w: r.width, h: r.height, dpr };
}

export function disegnaCancello(t: Tela, apertura: number) {
  const { ctx, w, h, dpr } = t;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const stecche = w < 500 ? 6 : 8; // montanti per anta
  const meta = w / 2;
  const minima = Math.max(14, w * 0.045); // larghezza dell'anta ripiegata
  const larga = meta - (meta - minima) * apertura;
  const passoChiuso = meta / (stecche - 1);
  const righe = Math.max(5, Math.round(h / (passoChiuso * 1.25)));
  const v = h / righe;

  const ferro = "#23211f";
  const lucido = "rgba(216,192,140,0.55)";

  for (const lato of [-1, 1] as const) {
    // x dei montanti, dal bordo esterno verso il centro
    const esterno = lato === -1 ? 0 : w;
    const xs = Array.from({ length: stecche }, (_, i) => esterno - lato * (i * (larga / (stecche - 1))));

    // reticolo a X
    ctx.strokeStyle = ferro;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < stecche - 1; i++) {
      const a = xs[i];
      const b = xs[i + 1];
      for (let r = 0; r < righe; r++) {
        const y = r * v;
        ctx.moveTo(a, y);
        ctx.lineTo(b, y + v);
        ctx.moveTo(b, y);
        ctx.lineTo(a, y + v);
      }
    }
    ctx.stroke();

    // perni (piccoli cerchi d'ottone agli incroci)
    ctx.fillStyle = "rgba(168,138,85,0.9)";
    for (let i = 0; i < stecche - 1; i++) {
      const cx = (xs[i] + xs[i + 1]) / 2;
      for (let r = 0; r < righe; r++) {
        ctx.beginPath();
        ctx.arc(cx, r * v + v / 2, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // montanti piatti
    for (let i = 0; i < stecche; i++) {
      const spessore = i === stecche - 1 ? 7 : 4;
      const x = xs[i] - spessore / 2;
      ctx.fillStyle = ferro;
      ctx.fillRect(x, 0, spessore, h);
      ctx.fillStyle = lucido;
      ctx.fillRect(x + (lato === -1 ? spessore - 1 : 0), 0, 1, h);
    }

    // maniglia d'ottone sul montante di testa
    const testa = xs[stecche - 1];
    ctx.fillStyle = "#a88a55";
    ctx.fillRect(testa - lato * 6 - 2, h * 0.47, 4, h * 0.08);

    // guide in alto e in basso
    ctx.fillStyle = ferro;
    const da = Math.min(esterno, testa);
    ctx.fillRect(da, 0, Math.abs(testa - esterno), 5);
    ctx.fillRect(da, h - 5, Math.abs(testa - esterno), 5);
  }
}

/** Curva "a scatti": avanza a 6 gradini, ognuno morbido. È la cadenza meccanica del soffietto. */
export const scatti = (n = 6) => (t: number) => {
  const k = Math.min(n - 1, Math.floor(t * n));
  const f = t * n - k;
  const morbido = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2;
  return (k + morbido) / n;
};
