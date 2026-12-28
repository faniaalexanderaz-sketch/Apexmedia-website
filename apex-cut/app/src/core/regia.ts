// La regia di un reel: che cosa si dice in ogni scena, quale modello la disegna, quali clip si vedono.
// La scrive l'agente come semplici dati. Qui si corregge tutto quello che non torna, cosi' il video non si blocca mai:
// un campo sbagliato prende il valore normale, una clip che non esiste viene sostituita con una vera dello stesso tipo.
// Mai una forma o un'icona al posto di una clip: se le clip non ci sono proprio, ci si ferma e lo si dice.

export const MODELLI_REGIA = [
  "cerchio_testo_dietro", "primo_piano_testo_dietro", "luogo_testo_in_mezzo", "parola_luminosa", "oggetto_gigante", "clip_piena",
  "telefono", "confronto", "griglia", "lista_che_cresce", "numero",
] as const;
export type ModelloRegia = (typeof MODELLI_REGIA)[number];
export type TipoClip = "persona" | "oggetto" | "luogo";
export type Fondo = "carta" | "accento" | "inchiostro";
export type Transizione = "" | "frusta" | "zoom" | "sale";

/** Una clip che esiste gia' in archivio. */
export interface ClipNota { id: string; tipo: TipoClip; descrizione: string }
/** Una clip che l'agente chiede di generare: non esiste ancora, costa crediti e parte solo dopo il si' di Alex. */
export interface ClipNuova { id: string; tipo: TipoClip; descrizione: string; richiesta: string }

export interface ScenaRegia {
  /** Le parole dette in questa scena. Tutte le scene di fila sono il testo della voce. */
  voce: string;
  modello: ModelloRegia;
  /** La clip protagonista (per `clip_piena` e' il luogo). */
  clip: string;
  clip2?: string;
  luogo?: string;
  clips?: string[];
  grande: string;
  testo: [string, 0 | 1][];
  fondo: Fondo;
  esci: Transizione;
  /** La parola piu' forte del video: bagliore e colpo basso. Al massimo due. */
  forte: boolean;
  /** Mezzo secondo di silenzio prima di questa scena (la frase piu' importante). Al massimo una. */
  silenzio: boolean;
}
export interface Regia { scene: ScenaRegia[]; chiusura: string; nuove: ClipNuova[]; musica: string | null; volumeMusica: number; avvisi: string[] }

export class ErroreRegia extends Error {
  constructor(messaggio: string, readonly cosaFare: string) { super(messaggio); this.name = "ErroreRegia"; }
}

// quali fondi sa disegnare ogni modello (dove il fondo e' un luogo, non conta)
const FONDI: Record<ModelloRegia, Fondo[]> = {
  cerchio_testo_dietro: ["carta"], primo_piano_testo_dietro: ["accento", "inchiostro"], luogo_testo_in_mezzo: ["inchiostro"], parola_luminosa: ["inchiostro"],
  oggetto_gigante: ["inchiostro"], clip_piena: ["inchiostro"], telefono: ["carta", "accento", "inchiostro"], confronto: ["inchiostro"],
  griglia: ["carta", "accento", "inchiostro"], lista_che_cresce: ["carta", "accento", "inchiostro"], numero: ["accento", "inchiostro"],
};
const SUL_LUOGO: ModelloRegia[] = ["luogo_testo_in_mezzo", "clip_piena", "confronto"];
// che tipo di clip serve come protagonista, in ordine di preferenza
const PROTAGONISTA: Record<ModelloRegia, TipoClip[]> = {
  cerchio_testo_dietro: ["persona", "oggetto"], primo_piano_testo_dietro: ["persona"], luogo_testo_in_mezzo: ["persona", "oggetto"], parola_luminosa: ["persona", "oggetto"],
  oggetto_gigante: ["oggetto", "persona"], clip_piena: ["luogo"], telefono: ["luogo", "persona", "oggetto"], confronto: ["luogo", "persona", "oggetto"],
  griglia: ["persona", "oggetto"], lista_che_cresce: ["persona"], numero: ["oggetto", "persona"],
};
const TRANSIZIONI: Transizione[] = ["frusta", "", "zoom", "frusta", "sale", ""];

const pulita = (w: string): string => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
export const paroleDi = (t: string): string[] => t.trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
const numeriDi = (t: string): string[] => (t.match(/\d[\d.,]*\d|\d/g) ?? []).map((n) => n.replace(/[.,]$/, ""));
const stringa = (v: unknown, max: number): string => (typeof v === "string" ? v.replace(/[\u0000-\u001f]+/g, " ").trim().slice(0, max) : "");
const oggetto = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const lista = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

/** Cerca il JSON dentro la risposta dell'agente, anche se intorno c'e' altro testo o un riquadro di codice. */
export function leggiRegia(testo: string): unknown | null {
  const t = testo.replace(/^\uFEFF/, "");
  const prove = [t, /```(?:json)?\s*([\s\S]*?)```/.exec(t)?.[1] ?? "", t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)];
  for (const p of prove) {
    if (!p.trim()) continue;
    try { const o: unknown = JSON.parse(p); if (o && typeof o === "object") return o; } catch { /* provo il prossimo */ }
  }
  return null;
}

/** Il sottotitolo di una scena dalle sue parole: riga leggera con l'inizio, riga forte con la parola che conta. */
export function righeDa(parole: string[], modello: ModelloRegia): [string, 0 | 1][] {
  const p = parole.map((w) => w.replace(/^["'«(]+|["'»),;:.]+$/g, "")).filter(Boolean);
  if (p.length === 0) return [];
  if (modello === "confronto") {
    // due etichette, una per meta' dello schermo: si divide dove finisce la prima frase, o a meta'
    const fine = parole.findIndex((w, i) => i < parole.length - 1 && /[.?!,;:]$/.test(w));
    const k = fine >= 0 ? fine + 1 : Math.ceil(p.length / 2);
    return p.length < 2 ? [[p[0]!, 1]] : [[p.slice(0, k).join(" ").slice(0, 22), 1], [p.slice(k).join(" ").slice(0, 22), 1]];
  }
  if (modello === "lista_che_cresce" && p.length >= 3) {
    // la frase si costruisce riga per riga: righe corte, l'ultima forte
    const forte = p[p.length - 1]!, prima = p.slice(0, -1), righe: string[] = [];
    for (const w of prima) { const u = righe[righe.length - 1]; if (u !== undefined && (u + " " + w).length <= 15 && righe.length <= 3) righe[righe.length - 1] = u + " " + w; else righe.push(w); }
    while (righe.length > 3) { const b = righe.pop()!; righe[righe.length - 1] += " " + b; }
    return [...righe.map((r): [string, 0 | 1] => [r, 0]), [forte, 1]];
  }
  const n = p.length > 2 && pulita(p[p.length - 1]!).length < 4 ? 2 : 1;
  let prima = p.slice(0, -n).join(" ");
  while (prima.length > 24 && prima.includes(" ")) prima = prima.slice(prima.indexOf(" ") + 1);
  const forte = p.slice(-n).join(" ");
  return prima ? [[prima, 0], [forte, 1]] : [[forte, 1]];
}

export interface OpzioniRegia {
  /** L'idea scritta da Alex: serve a sapere quali numeri sono suoi e quali inventati. */
  idea: string;
  /** Quante clip nuove si possono chiedere a Higgsfield (0 = solo archivio). */
  maxNuove: number;
  /** I brani della libreria di Alex (id). */
  brani?: string[];
}

/** Dalla risposta dell'agente a una regia che il motore sa sempre disegnare. */
export function sistemaRegia(grezzo: unknown, archivio: ClipNota[], op: OpzioniRegia): Regia {
  const o = oggetto(grezzo), avvisi: string[] = [];
  // ---- clip: quelle vere piu' quelle nuove che l'agente chiede
  const proposte: ClipNuova[] = [];
  for (const x of lista(o["nuove"]).slice(0, 12)) {
    const c = oggetto(x), tipo = c["tipo"], richiesta = stringa(c["richiesta"], 700), id = stringa(c["id"], 12).toLowerCase();
    if ((tipo !== "persona" && tipo !== "oggetto" && tipo !== "luogo") || richiesta.length < 12 || !/^n\d{1,2}$/.test(id) || proposte.some((p) => p.id === id) || archivio.some((a) => a.id === id)) continue;
    proposte.push({ id, tipo, descrizione: stringa(c["descrizione"], 140) || richiesta.slice(0, 140), richiesta });
  }
  const grezze = lista(o["scene"]).map(oggetto).filter((s) => paroleDi(stringa(s["voce"], 200)).length > 0).slice(0, 44);
  if (grezze.length === 0) throw new ErroreRegia("L'agente non ha scritto nessuna scena.", "Riprova: di solito al secondo tentativo va.");
  // le clip nuove tenute: le piu' usate, fino al numero che ci si puo' permettere
  const usi = new Map<string, number>();
  for (const s of grezze) for (const id of [s["clip"], s["clip2"], s["luogo"], ...lista(s["clips"])]) if (typeof id === "string") usi.set(id, (usi.get(id) ?? 0) + 1);
  const nuove = proposte.filter((p) => (usi.get(p.id) ?? 0) > 0).sort((a, b) => (usi.get(b.id) ?? 0) - (usi.get(a.id) ?? 0)).slice(0, Math.max(0, op.maxNuove));
  const clip: ClipNota[] = [...archivio, ...nuove];
  if (clip.length === 0) throw new ErroreRegia("Mancano le clip.", "Aggiungi le tue clip con «Le mie clip», oppure collega Higgsfield per generarle. Non metto forme o icone al loro posto.");
  const tipoDi = new Map(clip.map((c) => [c.id, c.tipo]));
  const ce = (t: TipoClip): boolean => clip.some((c) => c.tipo === t);
  const contati = new Map<string, number>();
  /** La clip meno usata di uno dei tipi chiesti, diversa da quelle da evitare quando si puo'. */
  const prendi = (tipi: TipoClip[], evita: (string | undefined)[] = []): string | null => {
    for (const t of tipi) {
      const adatte = clip.filter((c) => c.tipo === t);
      if (adatte.length === 0) continue;
      const libere = adatte.filter((c) => !evita.includes(c.id));
      const scelta = (libere.length ? libere : adatte).reduce((a, b) => ((contati.get(b.id) ?? 0) < (contati.get(a.id) ?? 0) ? b : a));
      return scelta.id;
    }
    return null;
  };
  const usa = (id: string): string => { contati.set(id, (contati.get(id) ?? 0) + 1); return id; };
  const vera = (v: unknown, tipi?: TipoClip[]): string | null => (typeof v === "string" && tipoDi.has(v) && (!tipi || tipi.includes(tipoDi.get(v)!)) ? v : null);
  /** Un modello si puo' fare con le clip che ci sono? */
  const fattibile = (m: ModelloRegia): boolean => {
    if (m === "clip_piena") return ce("luogo");
    if (m === "luogo_testo_in_mezzo") return ce("luogo") && (ce("persona") || ce("oggetto"));
    if (m === "primo_piano_testo_dietro" || m === "lista_che_cresce") return ce("persona");
    if (m === "confronto") return clip.length >= 2;
    if (m === "griglia") return clip.filter((c) => c.tipo !== "luogo").length >= 2;
    if (m === "telefono") return true;
    return ce("persona") || ce("oggetto");
  };
  const numeriIdea = new Set(numeriDi(op.idea));

  const scene: ScenaRegia[] = [];
  grezze.forEach((s, i) => {
    const voce = stringa(s["voce"], 200).replace(/\*/g, ""), parole = paroleDi(voce), dette = parole.map(pulita);
    const prima = scene[scene.length - 1];
    const numeri = numeriDi(voce);
    for (const n of numeri) if (!numeriIdea.has(n)) avvisi.push(`Nel testo c'è il numero «${n}» che non era nella tua idea: controlla che sia vero.`);
    // ---- modello: quello chiesto se si puo' fare, mai uguale a quello prima
    const chiesto = MODELLI_REGIA.includes(s["modello"] as ModelloRegia) ? (s["modello"] as ModelloRegia) : null;
    const tipoChiesto = vera(s["clip"]) ? tipoDi.get(s["clip"] as string)! : null;
    const va = (m: ModelloRegia): boolean => fattibile(m) && m !== prima?.modello && (m !== "numero" || numeri.some((n) => numeriIdea.has(n)));
    let modello = chiesto && va(chiesto) ? chiesto : null;
    if (!modello) {
      // il primo modello adatto al tipo di clip che l'agente aveva scelto, a rotazione per non ripetersi
      const ordine = [...MODELLI_REGIA.slice(i % MODELLI_REGIA.length), ...MODELLI_REGIA.slice(0, i % MODELLI_REGIA.length)].filter((m) => m !== "numero" && m !== "griglia" && m !== "confronto");
      modello = ordine.find((m) => va(m) && (!tipoChiesto || PROTAGONISTA[m][0] === tipoChiesto)) ?? ordine.find((m) => va(m) && (!tipoChiesto || PROTAGONISTA[m].includes(tipoChiesto))) ?? ordine.find(va) ?? ordine.find(fattibile) ?? "telefono";
    }
    // ---- clip: quelle indicate se esistono e sono del tipo giusto, altrimenti una vera dello stesso tipo
    const evita = [prima?.clip];
    const sc: ScenaRegia = { voce, modello, clip: "", grande: "", testo: [], fondo: "carta", esci: "", forte: false, silenzio: false };
    if (modello === "luogo_testo_in_mezzo") {
      sc.luogo = usa(vera(s["luogo"], ["luogo"]) ?? vera(s["clip"], ["luogo"]) ?? prendi(["luogo"], [prima?.luogo])!);
      sc.clip = usa(vera(s["clip"], ["persona", "oggetto"]) ?? prendi(["persona", "oggetto"], evita)!);
    } else if (modello === "confronto") {
      const a = vera(s["clip"]) ?? prendi(PROTAGONISTA.confronto, evita)!;
      const stesso = clip.filter((c) => c.tipo === tipoDi.get(a) && c.id !== a);
      const b = vera(s["clip2"]) && s["clip2"] !== a ? (s["clip2"] as string) : (stesso.length ? prendi([tipoDi.get(a)!], [a]) : clip.find((c) => c.id !== a)?.id) ?? a;
      sc.clip = usa(a); sc.clip2 = usa(b);
    } else if (modello === "griglia") {
      const date = [...new Set(lista(s["clips"]).map((x) => vera(x, ["persona", "oggetto"])).filter((x): x is string => x !== null))];
      const altre = clip.filter((c) => c.tipo !== "luogo" && !date.includes(c.id)).map((c) => c.id);
      sc.clips = [...date, ...altre].slice(0, 4).map(usa); sc.clip = sc.clips[0]!;
    } else {
      sc.clip = usa(vera(s["clip"], PROTAGONISTA[modello]) ?? prendi(PROTAGONISTA[modello], evita) ?? clip[0]!.id);
    }
    // ---- fondo: uno che il modello sa disegnare, mai uguale a quello prima
    const ammessi = FONDI[modello], sulLuogo = SUL_LUOGO.includes(modello);
    const fondoPrima = prima && !SUL_LUOGO.includes(prima.modello) ? prima.fondo : null;
    const voluto = ammessi.includes(s["fondo"] as Fondo) ? (s["fondo"] as Fondo) : ammessi[i % ammessi.length]!;
    sc.fondo = sulLuogo ? "inchiostro" : voluto !== fondoPrima ? voluto : ammessi.find((f) => f !== fondoPrima) ?? voluto;
    // ---- parola grande: una parola detta in questa scena
    const g = pulita(stringa(s["grande"], 30).split(/\s+/)[0] ?? "");
    if (modello === "numero") sc.grande = numeri.find((n) => numeriIdea.has(n)) ?? numeri[0] ?? "";
    else if (modello === "confronto" || modello === "griglia") sc.grande = "";
    else {
      const i0 = dette.indexOf(g), piuLunga = [...parole].sort((a, b) => pulita(b).length - pulita(a).length)[0] ?? "";
      sc.grande = (i0 >= 0 ? parole[i0]! : piuLunga).toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "").slice(0, 14);
    }
    // ---- sottotitolo: solo parole dette, nello stesso ordine in cui si sentono
    const date: [string, 0 | 1][] = [];
    for (const r of lista(s["testo"]).slice(0, modello === "lista_che_cresce" ? 4 : 2)) {
      const t = Array.isArray(r) ? stringa(r[0], 40) : stringa(oggetto(r)["testo"], 40), forte = Array.isArray(r) ? r[1] : oggetto(r)["forte"];
      if (t) date.push([t, forte === 1 || forte === true ? 1 : 0]);
    }
    const scritte = date.flatMap(([t]) => paroleDi(t).map(pulita));
    let k = 0; const inOrdine = scritte.every((w) => { const j = dette.indexOf(w, k); if (j < 0) return false; k = j + 1; return true; });
    const pesanti = date.filter(([, f]) => f === 1);
    const buono = date.length > 0 && inOrdine && pesanti.length >= 1 && pesanti.every(([t]) => paroleDi(t).length <= 3) && date.every(([t, f]) => t.length <= (f ? 16 : 26))
      && (modello !== "confronto" || date.length === 2);
    sc.testo = buono ? (modello === "confronto" ? date.map(([t]): [string, 0 | 1] => [t, 1]) : date) : righeDa(parole, modello);
    const esci = s["esci"];
    sc.esci = esci === "" || esci === "frusta" || esci === "zoom" || esci === "sale" ? esci : TRANSIZIONI[i % TRANSIZIONI.length]!;
    sc.forte = s["forte"] === true; sc.silenzio = s["silenzio"] === true && i > 0;
    scene.push(sc);
  });

  // ---- regole di tutto il video
  // parola forte: al massimo due; silenzio: una volta sola
  let forti = 0, zitti = 0;
  for (const s of scene) { if (s.forte && ++forti > 2) s.forte = false; if (s.silenzio && ++zitti > 1) s.silenzio = false; }
  // troppi tagli netti o nessuno: circa uno su tre
  if (scene.length >= 6) {
    const netti = scene.filter((s) => s.esci === "").length;
    if (netti === 0 || netti > scene.length * .6) scene.forEach((s, i) => { s.esci = TRANSIZIONI[i % TRANSIZIONI.length]!; });
  }
  // un primissimo piano almeno ogni 5 scene, se ci sono persone
  if (ce("persona")) {
    for (let a = 0; a + 5 <= scene.length; a += 5) {
      const pezzo = scene.slice(a, a + 5);
      if (pezzo.some((s) => s.modello === "primo_piano_testo_dietro")) continue;
      const j = pezzo.findIndex((s, i) => (s.modello === "cerchio_testo_dietro" || s.modello === "parola_luminosa" || s.modello === "oggetto_gigante") && tipoDi.get(s.clip) === "persona"
        && scene[a + i - 1]?.modello !== "primo_piano_testo_dietro" && scene[a + i + 1]?.modello !== "primo_piano_testo_dietro");
      if (j < 0) continue;
      const s = pezzo[j]!, prima = scene[a + j - 1], primaFondo = prima && !SUL_LUOGO.includes(prima.modello) ? prima.fondo : null;
      s.modello = "primo_piano_testo_dietro"; s.fondo = primaFondo === "accento" ? "inchiostro" : "accento";
    }
  }
  // dopo i ritocchi: di nuovo mai due fondi uguali di fila (cosi' rifare la stessa regia da' sempre lo stesso risultato)
  scene.forEach((s, i) => {
    const prima = scene[i - 1], fondoPrima = prima && !SUL_LUOGO.includes(prima.modello) ? prima.fondo : null;
    if (i === 0 || SUL_LUOGO.includes(s.modello) || s.fondo !== fondoPrima) return;
    s.fondo = FONDI[s.modello].find((f) => f !== fondoPrima) ?? s.fondo;
  });
  // clip nuove rimaste senza scene: non si pagano
  const usate = new Set(scene.flatMap((s) => [s.clip, s.clip2, s.luogo, ...(s.clips ?? [])]));
  const tenute = nuove.filter((n) => usate.has(n.id));
  const brani = op.brani ?? [], musica = typeof o["musica"] === "string" && brani.includes(o["musica"]) ? o["musica"] : brani[0] ?? null;
  const vol = typeof o["volumeMusica"] === "number" && Number.isFinite(o["volumeMusica"]) ? Math.max(-12, Math.min(9, o["volumeMusica"])) : 0;
  return { scene, chiusura: stringa(o["chiusura"], 28).replace(/[*"«»]/g, ""), nuove: tenute, musica, volumeMusica: vol, avvisi: [...new Set(avvisi)].slice(0, 4) };
}

/**
 * «Cambia qualcosa»: l'agente risponde solo con quello che cambia ({"cambi":[{"n":3,…}],"togli":[5],"aggiungi":[{"dopo":2,…}]}).
 * Qui si rimette insieme la regia intera, da ripassare a `sistemaRegia`. Le scene non toccate restano identiche: non si ridisegnano.
 */
export function applicaCambi(regia: Regia, risposta: unknown): unknown {
  const p = oggetto(risposta);
  if (Array.isArray(p["scene"]) && !Array.isArray(p["cambi"])) return { nuove: [], musica: regia.musica, volumeMusica: regia.volumeMusica, chiusura: regia.chiusura, ...p };   // ha risposto con la regia intera: va bene lo stesso
  const scene: (Record<string, unknown> | null)[] = regia.scene.map((s) => ({ ...s }));
  for (const c of lista(p["cambi"]).slice(0, 44)) {
    const o = oggetto(c), n = Number(o["n"]);
    if (!Number.isInteger(n) || n < 1 || n > scene.length || !scene[n - 1]) continue;
    const { n: _n, ...campi } = o;
    scene[n - 1] = { ...scene[n - 1], ...campi };
  }
  const dopo = new Map<number, Record<string, unknown>[]>();
  for (const c of lista(p["aggiungi"]).slice(0, 12)) {
    const { dopo: d, ...campi } = oggetto(c), n = Math.max(0, Math.min(scene.length, Number.isInteger(Number(d)) ? Number(d) : scene.length));
    dopo.set(n, [...(dopo.get(n) ?? []), campi]);
  }
  for (const n of lista(p["togli"])) if (Number.isInteger(n) && (n as number) >= 1 && (n as number) <= scene.length) scene[(n as number) - 1] = null;
  const tutte = [...(dopo.get(0) ?? []), ...scene.flatMap((s, i) => [...(s ? [s] : []), ...(dopo.get(i + 1) ?? [])])];
  return {
    scene: tutte, nuove: p["nuove"] ?? [], chiusura: typeof p["chiusura"] === "string" ? p["chiusura"] : regia.chiusura,
    musica: "musica" in p ? p["musica"] : regia.musica, volumeMusica: typeof p["volumeMusica"] === "number" ? p["volumeMusica"] : regia.volumeMusica,
  };
}

/** Il testo da far dire alla voce: le scene di fila. */
export function testoVoce(r: Regia): string {
  const t = r.scene.map((s) => s.voce.trim()).join(" ").replace(/\s+/g, " ").trim();
  return /[.?!…]$/.test(t) ? t : t + ".";
}

/** Quanti modelli diversi usa la regia (il motore aggiunge poi la chiusura). */
export const modelliUsati = (r: Regia): number => new Set(r.scene.map((s) => s.modello)).size;

/** Quante parole servono per una durata: la voce, tolte le pause, ne dice poco piu' di due e mezza al secondo. */
export function parolePer(secondi: number): { parole: number; scene: [number, number] } {
  const parlato = Math.max(6, secondi - 1.7);
  return { parole: Math.round(parlato * 2.55), scene: [Math.round(parlato / 1.12), Math.round(parlato / .82)] };
}
