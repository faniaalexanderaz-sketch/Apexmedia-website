/* Il catalogo come lo usa il sito. La fonte resta catalogo/prodotti.js (nomi, prezzi e
   identificativi non si toccano qui): questo file aggiunge indirizzi puliti, immagini e categorie. */
import C from "@catalogo/prodotti.js";
import indirizzi from "@catalogo/indirizzi.json";
import ritagli from "@catalogo/ritagli.json";
import foto from "@catalogo/foto.json";
import { tipo } from "./testo";

export interface Taglia { id: string; nome: string; prezzo: number; nota: string; spedizione: number }
export interface Immagine {
  /** "ritaglio": oggetto su fondo trasparente. "foto": scatto originale in riquadro (ritaglio da rifare). */
  tipo: "ritaglio" | "foto";
  base: string; l: number; a: number; larghezze: number[];
  baseC: number; baseL: number; oggettoL: number;
}
export interface Prodotto {
  id: string; slug: string; nome: string; breve: string; lunga: string; categorie: string[];
  taglie: Taglia[]; tagliaUnica: boolean; tagliaFoto: string | null; tagliaIniziale: string;
  /** false quando le varianti non sono S, M, L, XL ma formati con un nome (1 pezzo, coppia) */
  taglieClassiche: boolean;
  prezzoDa: number; prezzoA: number; fragile: boolean; immagine: Immagine; copertina: string;
}

/** Ritagli con un difetto che non si può correggere senza una foto nuova: nel sito va la foto originale. */
export const RITAGLI_DA_RIFARE = ["provenza", "cappello-fiorito", "autunno-in-tavola", "mezzanotte-in-fiore", "nautilus-ambra", "bonsai-premium", "regina-capo"];
/** Ritagli usabili, ma con un bordo che tocca il limite della foto. */
export const RITAGLI_CON_RISERVA = ["pettirosso-in-fiore", "trittico-di-rose", "dame-fiorite", "trionfo-agrumi", "casetta-welcome", "orto"];

type Misure = { l: number; a: number; larghezze?: number[]; baseC?: number; baseL?: number; oggettoL?: number };
const R = ritagli as Record<string, Misure>;
const F = foto as Record<string, Misure>;
const U = indirizzi as Record<string, string>;

function immagine(id: string): Immagine {
  if (RITAGLI_DA_RIFARE.includes(id) || !R[id]) {
    const f = F[id];
    return { tipo: "foto", base: `/foto/${id}`, l: f.l, a: f.a, larghezze: f.larghezze ?? [], baseC: 50, baseL: 50, oggettoL: 100 };
  }
  const r = R[id];
  return { tipo: "ritaglio", base: `/ritagli/${id}`, l: r.l, a: r.a, larghezze: r.larghezze ?? [], baseC: r.baseC ?? 50, baseL: r.baseL ?? 42, oggettoL: r.oggettoL ?? 84 };
}

function tagliaInFoto(p: (typeof C.AFC_PRODOTTI)[number], taglie: Taglia[]): string | null {
  if (p.tagliaUnica) return null;
  if (p.tagliaFoto) return p.tagliaFoto;
  if (taglie.length === 1) return taglie[0].id;
  return null; // [DA CONFERMARE]: nel sito compare scritto così
}

export const PRODOTTI: Prodotto[] = C.AFC_PRODOTTI.map((p) => {
  const taglie: Taglia[] = p.tagliaUnica
    ? [{ id: "U", nome: "Taglia unica", prezzo: C.afcPrezzoProdotto(p, "U") ?? p.prezzo, nota: "", spedizione: C.afcSpedizioneCosto(p, null) }]
    : (p.taglie ?? C.AFC_TAGLIE).map((t) => ({
        id: t.id, nome: t.nome, prezzo: C.afcPrezzoProdotto(p, t.id) ?? p.prezzo, nota: tipo(t.nota ?? ""), spedizione: C.afcSpedizioneCosto(p, t),
      }));
  const inFoto = tagliaInFoto(p, taglie);
  const prezzi = taglie.map((t) => t.prezzo);
  return {
    id: p.slug, slug: U[p.slug], nome: tipo(p.nome), breve: tipo(p.desc), lunga: tipo(p.descLunga ?? p.desc),
    categorie: p.cat, taglie, tagliaUnica: !!p.tagliaUnica, tagliaFoto: inFoto,
    taglieClassiche: taglie.every((t) => ["S", "M", "L", "XL", "U"].includes(t.id)),
    tagliaIniziale: inFoto && taglie.some((t) => t.id === inFoto) ? inFoto : (taglie.find((t) => t.id === "M") ?? taglie[0]).id,
    prezzoDa: Math.min(...prezzi), prezzoA: Math.max(...prezzi), fragile: !!p.fragile, immagine: immagine(p.slug), copertina: "/" + p.foto,
  };
});

export function prodottoDaSlug(slug: string): Prodotto | undefined {
  return PRODOTTI.find((p) => p.slug === slug);
}
export function prodottoDaId(id: string): Prodotto | undefined {
  return PRODOTTI.find((p) => p.id === id);
}

/* Categorie: quelle del catalogo che hanno almeno due composizioni. Le altre rimandano all'elenco completo. */
export interface Categoria { id: string; nome: string; titolo: string; testo: string }
export const CATEGORIE: Categoria[] = [
  { id: "natale", nome: "Natale", titolo: "Composizioni e regali di Natale", testo: "Centrotavola, composizioni e piccoli oggetti per la casa delle feste e per i regali. Restano belli anche a gennaio." },
  { id: "novita", nome: "Novità", titolo: "Le ultime composizioni uscite dalla bottega", testo: "I pezzi più recenti: quelli che abbiamo finito da poco e messo in vetrina." },
  { id: "anniversario", nome: "Anniversario", titolo: "Composizioni per un anniversario", testo: "Rose, peonie e toni caldi per una ricorrenza che torna ogni anno, con un regalo che non appassisce." },
  { id: "mamma", nome: "Per la mamma", titolo: "Composizioni per la mamma", testo: "Colori chiari e forme raccolte, da tenere in vista tutto l’anno." },
  { id: "decorazioni", nome: "Decorazioni", titolo: "Decorazioni e oggetti per la casa", testo: "Pezzi in ceramica, vetro e legno con i loro fiori: per una mensola, un ingresso, una tavola." },
  { id: "bouquet", nome: "Bouquet", titolo: "Bouquet e ceste", testo: "Composizioni da portare in mano o da appoggiare, pronte da regalare." },
  { id: "primavera", nome: "Primavera", titolo: "Composizioni di primavera", testo: "Tulipani, lavanda, fiori di campo: i colori dei primi mesi caldi." },
  { id: "estate", nome: "Estate", titolo: "Composizioni d’estate", testo: "Girasoli, agrumi e colori pieni, per una casa luminosa." },
  { id: "autunno", nome: "Autunno", titolo: "Composizioni d’autunno", testo: "Toni caldi, bacche e spighe: per la tavola e per l’ingresso." },
  { id: "premium", nome: "Grandi formati", titolo: "Le composizioni più importanti", testo: "I pezzi più ricchi della bottega, per un regalo che si ricorda." },
];
export const CATEGORIE_SENZA_PAGINA = ["tutti", "regali", "stagione", "matrimonio", "inverno"];

export function prodottiDi(categoria: string): Prodotto[] {
  return PRODOTTI.filter((p) => p.categorie.includes(categoria));
}
export function categoria(id: string): Categoria | undefined {
  return CATEGORIE.find((c) => c.id === id);
}

/* Regole del negozio lette dal catalogo: mai riscritte a mano altrove. */
export const NEGOZIO = {
  sogliaSpedizioneGratis: C.AFC_SOGLIA_SPEDIZIONE_GRATIS,
  contrassegno: C.AFC_COSTO_CONTRASSEGNO,
  spedizione: { piccola: 12, grande: 15 },
  extra: Object.entries(C.AFC_EXTRA)
    .filter(([id]) => id !== "biglietto")
    .map(([id, e]) => ({ id, nome: tipo(e.nome), prezzo: C.afcPrezzoExtra(id) ?? e.prezzo })),
};

/** Tabella minima per il carrello: nome, indirizzo, miniatura e prezzi aggiornati di ogni composizione. */
export type Listino = Record<string, { n: string; u: string; i: string; r: boolean; t: Record<string, [number, number, string]> }>;
export function listino(): Listino {
  const out: Listino = {};
  for (const p of PRODOTTI) {
    const piccola = p.immagine.larghezze[0];
    out[p.id] = {
      n: p.nome, u: `/composizioni/${p.slug}`, i: `${p.immagine.base}-${piccola}.webp`, r: p.immagine.tipo === "ritaglio",
      t: Object.fromEntries(p.taglie.map((t) => [t.id, [t.prezzo, t.spedizione, t.nome]])),
    };
  }
  return out;
}
