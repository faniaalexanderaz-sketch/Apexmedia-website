import { CAP, TUTTI_I_QUARTIERI, ZONE, type Zona } from "@/data/zone";

export type EsitoZona =
  | { stato: "vuoto" }
  | { stato: "ok"; zona: Zona; quartiere: string }
  | { stato: "serve-quartiere" }
  | { stato: "fuori"; testo: string };

export function normalizza(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function zonaPerId(id: Zona["id"]): Zona {
  return ZONE.find((z) => z.id === id) ?? ZONE[0];
}

/** Riconosce un CAP di Alessandria o il nome di un quartiere/frazione. */
export function trovaZona(input: string): EsitoZona {
  const t = normalizza(input);
  if (!t) return { stato: "vuoto" };
  if (/^\d+$/.test(t)) {
    if (t.length < 5) return { stato: "vuoto" };
    const c = CAP[t];
    if (c === "citta") return { stato: "serve-quartiere" };
    if (c) return { stato: "ok", zona: zonaPerId(c), quartiere: "Frazioni" };
    return { stato: "fuori", testo: "Lì non arriviamo. Puoi passare a ritirarla: in 20 minuti è pronta." };
  }
  if (t.length < 3) return { stato: "vuoto" };
  const esatto = TUTTI_I_QUARTIERI.find((q) => normalizza(q.quartiere) === t);
  const parziale = esatto ?? TUTTI_I_QUARTIERI.find((q) => normalizza(q.quartiere).startsWith(t) || normalizza(q.quartiere).includes(t));
  if (parziale) return { stato: "ok", zona: zonaPerId(parziale.zona), quartiere: parziale.quartiere };
  return { stato: "fuori", testo: "Questo posto non lo conosciamo. Prova con il CAP o con un quartiere di Alessandria." };
}

export function suggerimenti(input: string, max = 5): string[] {
  const t = normalizza(input);
  if (t.length < 2 || /^\d/.test(t)) return [];
  return TUTTI_I_QUARTIERI.filter((q) => normalizza(q.quartiere).includes(t))
    .slice(0, max)
    .map((q) => q.quartiere);
}
