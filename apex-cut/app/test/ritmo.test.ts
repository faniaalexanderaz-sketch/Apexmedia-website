import { describe, expect, it } from "vitest";
import { abbassamenti, analizza, tagliSulRitmo } from "../src/audio/ritmo";

const HZ = 11025;

/** Brano finto: cassa su ogni battuta, un colpo piu' debole a meta', un basso continuo e un po' di fruscio (con seme). */
function brano(bpm: number, primo: number, secondi: number): Float32Array {
  const pcm = new Float32Array(Math.floor(secondi * HZ));
  let seme = 12345;
  const caso = (): number => { seme = (seme * 1664525 + 1013904223) >>> 0; return seme / 2 ** 32 - 0.5; };
  for (let i = 0; i < pcm.length; i++) pcm[i] = 0.05 * Math.sin((2 * Math.PI * 55 * i) / HZ) + 0.02 * caso();
  const battuta = 60 / bpm;
  for (let t = primo, k = 0; t < secondi; t += battuta, k++) {
    for (const [quando, forza, nota] of [[t, 0.9, 60], [t + battuta / 2, 0.35, 900]] as const) {
      const da = Math.floor(quando * HZ);
      for (let i = 0; i < HZ * 0.12 && da + i < pcm.length; i++) pcm[da + i]! += forza * Math.exp(-i / (HZ * 0.03)) * Math.sin((2 * Math.PI * nota * i) / HZ);
    }
  }
  return pcm;
}

describe("ritmo di un brano", () => {
  for (const [bpm, primo] of [[128, 0.37], [96, 0.1], [140, 0.25], [110, 0.02]] as const) {
    it(`trova ${bpm} battute al minuto e la prima battuta`, () => {
      const r = analizza(brano(bpm, primo, 40), HZ)!;
      expect(r.sicuro).toBe(true);
      expect(Math.abs(r.bpm - bpm)).toBeLessThan(0.3);
      // la griglia trovata cade sulle battute vere (a meno di 35 millesimi), anche dopo 30 secondi
      const battuta = 60 / r.bpm;
      for (const t of [0, 30]) {
        const vera = primo + Math.round((t - primo) / (60 / bpm)) * (60 / bpm);
        const trovata = r.primo + Math.round((vera - r.primo) / battuta) * battuta;
        expect(Math.abs(trovata - vera)).toBeLessThan(0.035);
      }
    });
  }
  it("lo stesso brano da' sempre lo stesso risultato", () => {
    expect(analizza(brano(128, 0.37, 20), HZ)).toEqual(analizza(brano(128, 0.37, 20), HZ));
  });
  it("un suono senza battito non viene dato per sicuro", () => {
    const pcm = new Float32Array(HZ * 20);
    let seme = 7;
    for (let i = 0; i < pcm.length; i++) { seme = (seme * 1664525 + 1013904223) >>> 0; pcm[i] = 0.3 * (seme / 2 ** 32 - 0.5); }
    expect(analizza(pcm, HZ)!.sicuro).toBe(false);
    expect(analizza(new Float32Array(HZ * 20), HZ)!.sicuro).toBe(false);
    expect(analizza(new Float32Array(HZ * 2), HZ)).toBeNull();
  });
});

describe("tagli sul ritmo", () => {
  it("porta i tagli sulla battuta vicina e lascia stare quelli lontani", () => {
    // 120 battute al minuto a 30 fps: una battuta ogni 15 fotogrammi, la prima al fotogramma 6
    // battute ai fotogrammi 6, 21, ... 81, 96, ... 306; tolleranza 5, distanza minima tra due tagli 24
    expect(tagliSulRitmo([84, 100, 303], 900, 30, 120, 0.2, 5)).toEqual([81, 100, 306]); // 100 andrebbe a 96, ma finirebbe a 15 dal taglio prima
    expect(tagliSulRitmo([88, 300], 900, 30, 120, 0.2, 5)).toEqual([88, 300]); // battute a 7 e a 6 fotogrammi: troppo lontane
    expect(tagliSulRitmo([885], 900, 30, 120, 0.2, 5)).toEqual([885]); // troppo vicino alla fine
  });
  it("i tagli restano in ordine e dentro il video", () => {
    const tagli = [112, 225, 337, 450, 562, 675, 787];
    const fuori = tagliSulRitmo(tagli, 900, 30, 128, 0.37);
    expect(fuori).toHaveLength(tagli.length);
    for (let i = 0; i < fuori.length; i++) {
      expect(fuori[i]!).toBeGreaterThan(i ? fuori[i - 1]! : 0);
      expect(fuori[i]!).toBeLessThan(900);
      expect(Math.abs(fuori[i]! - tagli[i]!)).toBeLessThanOrEqual(12);
    }
    // con 128 bpm ogni taglio ha una battuta entro 7 fotogrammi: finiscono tutti sulla griglia
    const periodo = (60 / 128) * 30;
    for (const f of fuori) { const k = (f - 0.37 * 30) / periodo; expect(Math.abs(k - Math.round(k)) * periodo).toBeLessThanOrEqual(0.5); }
  });
});

describe("la musica si abbassa quando si parla", () => {
  it("scende prima della voce, resta bassa, risale dopo", () => {
    const p = abbassamenti([[2, 5]], 10, 0.6, 0.18);
    expect(p).toEqual([{ t: 0, v: 0.6 }, { t: 1.75, v: 0.6 }, { t: 2, v: 0.18 }, { t: 5, v: 0.18 }, { t: 5.45, v: 0.6 }]);
  });
  it("frasi vicine contano come un parlato solo; senza voce nessun punto", () => {
    expect(abbassamenti([[2, 3], [3.4, 5]], 10, 0.6, 0.18).filter((x) => x.v === 0.18).map((x) => x.t)).toEqual([2, 5]);
    expect(abbassamenti([], 10, 0.6, 0.18)).toEqual([]);
  });
  it("voce dall'inizio e fino alla fine: parte bassa e non risale", () => {
    expect(abbassamenti([[0, 10]], 10, 0.6, 0.18)).toEqual([{ t: 0, v: 0.18 }, { t: 10, v: 0.18 }]);
    const p = abbassamenti([[-3, 4], [9, 30]], 10, 0.5, 0.1);
    expect(p[0]).toEqual({ t: 0, v: 0.1 });
    expect(p.at(-1)).toEqual({ t: 10, v: 0.1 });
    for (let i = 1; i < p.length; i++) expect(p[i]!.t).toBeGreaterThan(p[i - 1]!.t);
  });
});
