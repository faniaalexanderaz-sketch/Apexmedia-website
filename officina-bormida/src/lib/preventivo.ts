import { COEFFICIENTE, type Alimentazione, type Classe } from "@/data/auto";
import { PREZZO_DIAGNOSI, SERVIZI, SINTOMI, type Zona } from "@/data/listino";

export type AutoScelta = {
  targa: string;
  marca: string;
  modello: string;
  anno?: number;
  alimentazione: Alimentazione;
  classe: Classe;
  riconosciuta: boolean;
};

export type RigaFoglio = {
  codice: string;
  nome: string;
  nota: string;
  minuti: number;
  da: number;
  a: number;
  unita?: string;
  zone: Zona[];
};

export type Preventivo = {
  auto: AutoScelta;
  servizi: string[];
  sintomi: string[];
};

/** Servizi che non hanno senso su un'auto elettrica (niente olio motore). */
export const NO_ELETTRICA = ["SRV-011", "SRV-012"];

const arrotonda = (n: number) => Math.round(n / 5) * 5;

/** Prezzo "da" per una classe d'auto: per le utilitarie resta quello esatto del listino. */
export function prezzoDa(s: { da: number; fisso?: boolean }, classe: AutoScelta["classe"]) {
  const k = COEFFICIENTE[classe];
  return s.fisso || k === 1 ? s.da : arrotonda(s.da * k);
}

export function righe(p: Preventivo): RigaFoglio[] {
  const k = COEFFICIENTE[p.auto.classe];
  const out: RigaFoglio[] = [];
  for (const s of SERVIZI) {
    if (!p.servizi.includes(s.codice)) continue;
    const da = prezzoDa(s, p.auto.classe);
    const a = s.fisso ? s.a : Math.max(da, arrotonda(s.a * k * 0.92));
    out.push({ codice: s.codice, nome: s.nome, nota: s.descrizione, minuti: s.minuti, da, a, unita: s.unita, zone: s.zone });
  }
  for (const d of SINTOMI) {
    if (!p.sintomi.includes(d.codice)) continue;
    out.push({
      codice: d.codice,
      nome: `Diagnosi: ${d.nome.toLowerCase()}`,
      nota: d.spiegazione,
      minuti: d.minuti,
      da: PREZZO_DIAGNOSI,
      a: PREZZO_DIAGNOSI,
      zone: d.zone,
    });
  }
  return out;
}

export function totali(r: RigaFoglio[]) {
  const da = r.reduce((s, x) => s + x.da, 0);
  const a = r.reduce((s, x) => s + x.a, 0);
  const min = r.reduce((s, x) => s + x.minuti, 0);
  return { da, a, minuti: min, sosta: sosta(min) };
}

/** Quanto resta l'auto in officina, detto come lo direbbe chi sta al banco. */
export function sosta(min: number) {
  if (min <= 0) return "Nessuna sosta";
  if (min <= 60) return "La aspetti in sala, circa un'ora";
  if (min <= 180) return "Mezza giornata";
  return "Una giornata";
}

export function numeroPreventivo(p: Preventivo, d = new Date()) {
  const s = `${p.auto.targa}|${p.servizi.join()}|${p.sintomi.join()}`;
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) >>> 0;
  const yy = String(d.getFullYear()).slice(2);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `PV-${yy}${mm}-${String(h % 10000).padStart(4, "0")}`;
}
