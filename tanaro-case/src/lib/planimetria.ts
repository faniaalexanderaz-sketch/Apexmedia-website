// Planimetria stilizzata generata dai locali: sempre la stessa per lo stesso immobile.
// Divide il perimetro in stanze con tagli successivi (come un architetto che schizza),
// dando a ogni stanza una superficie proporzionata al suo uso.

export type Stanza = { nome: string; x: number; y: number; w: number; h: number; mq: number };
export type Pianta = { w: number; h: number; stanze: Stanza[]; porte: { x: number; y: number; r: number; dir: number }[]; finestre: { x1: number; y1: number; x2: number; y2: number }[] };

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
function rnd(seme: number) {
  let a = seme;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Voce = { nome: string; peso: number };

export function stanzeDaLocali(locali: number, bagni: number): Voce[] {
  const v: Voce[] = [{ nome: "Soggiorno", peso: locali === 1 ? 4 : 3.2 }];
  if (locali >= 3) v.push({ nome: "Cucina", peso: 1.7 });
  const camere = locali === 1 ? 0 : locali >= 3 ? locali - 2 : 1;
  for (let i = 0; i < camere; i++) v.push({ nome: i === 0 ? "Camera" : "Cameretta", peso: i === 0 ? 1.9 : 1.4 });
  for (let i = 0; i < Math.max(1, bagni); i++) v.push({ nome: "Bagno", peso: 0.8 });
  if (locali >= 2) v.push({ nome: "Ingresso", peso: 0.6 });
  return v;
}

export function generaPianta(seme: string, locali: number, mqTot: number, bagni = 1): Pianta {
  const r = rnd(hash(seme));
  const W = 300;
  const H = Math.round(W / (1.25 + r() * 0.35));
  const voci = stanzeDaLocali(locali, bagni);
  const totPeso = voci.reduce((s, v) => s + v.peso, 0);
  const stanze: Stanza[] = [];

  function dividi(lista: Voce[], x: number, y: number, w: number, h: number) {
    if (lista.length === 1) {
      stanze.push({ nome: lista[0].nome, x, y, w, h, mq: Math.round((lista[0].peso / totPeso) * mqTot) });
      return;
    }
    // Gruppi bilanciati: le stanze grandi da una parte, il resto dall'altra.
    const tot = lista.reduce((s, v) => s + v.peso, 0);
    let acc = 0;
    let k = 0;
    const obiettivo = tot * (0.42 + r() * 0.16);
    while (k < lista.length - 1 && acc + lista[k].peso <= obiettivo + 0.3) acc += lista[k++].peso;
    if (k === 0) acc += lista[k++].peso;
    const a = lista.slice(0, k);
    const b = lista.slice(k);
    const quota = acc / tot;
    if (w >= h) {
      const wa = Math.round(w * quota);
      dividi(a, x, y, wa, h);
      dividi(b, x + wa, y, w - wa, h);
    } else {
      const ha = Math.round(h * quota);
      dividi(a, x, y, w, ha);
      dividi(b, x, y + ha, w, h - ha);
    }
  }
  // Mescola leggermente l'ordine (tranne il soggiorno, che resta la stanza principale).
  // Fisher-Yates: stesso risultato su server e browser (sort con comparatore casuale no).
  const resto = voci.slice(1);
  for (let k = resto.length - 1; k > 0; k--) {
    const j = Math.floor(r() * (k + 1));
    [resto[k], resto[j]] = [resto[j], resto[k]];
  }
  dividi([voci[0], ...resto], 0, 0, W, H);

  const porte = stanze
    .filter((s) => s.nome !== "Soggiorno")
    .map((s, i) => {
      const r0 = Math.min(16, Math.min(s.w, s.h) * 0.35);
      const lato = (i + Math.floor(r() * 4)) % 4;
      if (lato === 0 && s.y > 0) return { x: s.x + s.w * 0.25, y: s.y, r: r0, dir: 0 };
      if (lato === 1 && s.x > 0) return { x: s.x, y: s.y + s.h * 0.3, r: r0, dir: 1 };
      if (lato === 2 && s.y + s.h < H) return { x: s.x + s.w * 0.6, y: s.y + s.h, r: r0, dir: 2 };
      if (s.x + s.w < W) return { x: s.x + s.w, y: s.y + s.h * 0.55, r: r0, dir: 3 };
      return { x: s.x + s.w * 0.3, y: s.y, r: r0, dir: 0 };
    });

  const finestre = stanze
    .filter((s) => s.nome !== "Ingresso")
    .flatMap((s) => {
      const f = [];
      const m = Math.min(s.w, 60) * 0.5;
      if (s.y === 0) f.push({ x1: s.x + s.w / 2 - m / 2, y1: 0, x2: s.x + s.w / 2 + m / 2, y2: 0 });
      else if (s.y + s.h >= H) f.push({ x1: s.x + s.w / 2 - m / 2, y1: H, x2: s.x + s.w / 2 + m / 2, y2: H });
      else if (s.x === 0) f.push({ x1: 0, y1: s.y + s.h / 2 - m / 2, x2: 0, y2: s.y + s.h / 2 + m / 2 });
      else if (s.x + s.w >= W) f.push({ x1: W, y1: s.y + s.h / 2 - m / 2, x2: W, y2: s.y + s.h / 2 + m / 2 });
      return f;
    });

  return { w: W, h: H, stanze, porte, finestre };
}
