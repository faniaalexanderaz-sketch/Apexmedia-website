// Trama a puntini della mappa: un canvas 2D sopra l'SVG. I punti vivono in coordinate mappa
// (0..1000 × 0..700) e si disegnano con la stessa camera dell'SVG. Cambiando parcella ogni punto
// parte con un piccolo ritardo e fa un arco: la trama si scompone e si ricompone nella nuova forma.

export type Camera = { tx: number; ty: number; k: number };
type P = [number, number];

export class Puntini {
  private ctx: CanvasRenderingContext2D;
  private x: Float32Array;
  private y: Float32Array;
  private da: Float32Array;
  private a: Float32Array;
  private ritardo: Float32Array;
  private curva: Float32Array;
  private n: number;
  private dpr = 1;
  private w = 0;
  private h = 0;
  progresso = 1;
  alfa = 1;
  colore = "28,23,20";

  constructor(private canvas: HTMLCanvasElement, iniziali: P[]) {
    this.ctx = canvas.getContext("2d")!;
    this.n = iniziali.length;
    this.x = new Float32Array(this.n);
    this.y = new Float32Array(this.n);
    this.da = new Float32Array(this.n * 2);
    this.a = new Float32Array(this.n * 2);
    this.ritardo = new Float32Array(this.n);
    this.curva = new Float32Array(this.n);
    let s = 11;
    const caso = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    iniziali.forEach(([px, py], i) => {
      this.x[i] = px;
      this.y[i] = py;
      this.a[i * 2] = px;
      this.a[i * 2 + 1] = py;
      this.ritardo[i] = caso() * 0.45;
      this.curva[i] = (caso() - 0.5) * 140;
    });
  }

  dimensiona() {
    const r = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = r.width;
    this.h = r.height;
    this.canvas.width = Math.round(r.width * this.dpr);
    this.canvas.height = Math.round(r.height * this.dpr);
  }

  /** Nuove destinazioni: i punti partono da dove sono ora. */
  verso(destinazioni: P[]) {
    for (let i = 0; i < this.n; i++) {
      this.da[i * 2] = this.x[i];
      this.da[i * 2 + 1] = this.y[i];
      const d = destinazioni[i % destinazioni.length];
      this.a[i * 2] = d[0];
      this.a[i * 2 + 1] = d[1];
    }
    this.progresso = 0;
  }

  /** Avanza il passaggio (t da 0 a 1) e calcola le posizioni. */
  avanza(t: number) {
    this.progresso = t;
    for (let i = 0; i < this.n; i++) {
      let p = (t - this.ritardo[i]) / (1 - 0.45);
      p = p < 0 ? 0 : p > 1 ? 1 : p;
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const x0 = this.da[i * 2], y0 = this.da[i * 2 + 1];
      const x1 = this.a[i * 2], y1 = this.a[i * 2 + 1];
      const dx = x1 - x0, dy = y1 - y0;
      const l = Math.hypot(dx, dy) || 1;
      const arco = Math.sin(Math.PI * e) * this.curva[i] * Math.min(1, l / 300);
      this.x[i] = x0 + dx * e + (-dy / l) * arco;
      this.y[i] = y0 + dy * e + (dx / l) * arco;
    }
  }

  disegna(cam: Camera, raggio = 1.25) {
    const c = this.ctx;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.clearRect(0, 0, this.w, this.h);
    if (this.alfa <= 0) return;
    c.fillStyle = `rgba(${this.colore},${0.82 * this.alfa})`;
    c.beginPath();
    for (let i = 0; i < this.n; i++) {
      const sx = cam.tx + this.x[i] * cam.k;
      const sy = cam.ty + this.y[i] * cam.k;
      if (sx < -4 || sy < -4 || sx > this.w + 4 || sy > this.h + 4) continue;
      c.moveTo(sx + raggio, sy);
      c.arc(sx, sy, raggio, 0, Math.PI * 2);
    }
    c.fill();
  }
}
