// "Componi il tuo accordo": una materia per gradino, poi il profumo della collezione più vicino e il perché.
import { MATERIE, materiaDaNota, FAMIGLIE, type Gradino } from "@data/materie";
import { PROFUMI, type Profumo } from "@data/profumi";

export type Scelte = Record<Gradino, string | null>;
export type Motivo = { gradino: Gradino; scelta: string; nota: string | null; uguale: boolean; famiglia: string | null };
export type Esito = { profumo: Profumo; punti: number; motivi: Motivo[] };

const GRADINI: Gradino[] = ["testa", "cuore", "fondo"];

export function valuta(scelte: Scelte): Esito[] {
  return PROFUMI.map((p, i) => {
    let punti = 0;
    const motivi: Motivo[] = [];
    for (const g of GRADINI) {
      const id = scelte[g];
      if (!id) continue;
      const m = MATERIE.find((x) => x.id === id)!;
      const note = p.note[g].map((n) => materiaDaNota(n)!).filter(Boolean);
      const uguale = note.find((n) => n.id === m.id);
      const stessa = note.find((n) => n.famiglia === m.famiglia);
      // anche nelle altre posizioni del profumo conta un po'
      const altrove = GRADINI.filter((x) => x !== g).some((x) => p.note[x].some((n) => materiaDaNota(n)?.id === m.id));
      if (uguale) punti += 3;
      else if (stessa) punti += 1.5;
      else if (altrove) punti += 1;
      motivi.push({
        gradino: g,
        scelta: m.nome,
        nota: uguale?.nome ?? stessa?.nome ?? null,
        uguale: Boolean(uguale),
        famiglia: !uguale && stessa ? FAMIGLIE[m.famiglia].nome.toLowerCase() : null,
      });
    }
    // a parità vince l'ordine della collezione (stabile)
    return { profumo: p, punti: punti - i * 0.001, motivi };
  }).sort((a, b) => b.punti - a.punti);
}

export function completo(s: Scelte) {
  return GRADINI.every((g) => s[g]);
}

export function frase(m: Motivo, nome: string) {
  if (m.uguale) return `${m.scelta}: c'è davvero, ${m.gradino === "testa" ? "nella" : "nel"} ${m.gradino} di ${nome}.`;
  if (m.nota && m.famiglia) return `${m.scelta}: stessa famiglia (${m.famiglia}) di ${m.nota}, ${m.gradino === "testa" ? "nella" : "nel"} ${m.gradino} di ${nome}.`;
  return `${m.scelta}: qui ${nome} prende un'altra strada.`;
}
