import "server-only";
import { idPrezzoProdotto, type VoceProdotto } from "@/content/modello";
import type { Contenuti, PrezzoSito } from "@/lib/contenuti";
import { PRODOTTI, type Categoria, type Prodotto } from "./data";

/**
 * I prodotti come li vede il sito: le voci decise dalla titolare nell'app (tre elenchi,
 * uno per categoria) più, solo in locale e nelle anteprime di Vercel, le card segnaposto
 * di data.ts. Senza modifiche dall'app sono esattamente i prodotti di data.ts.
 */
export type ProdottoSito = Prodotto & {
  /** Descrizione della foto */
  alt: string;
  /** "Multifunzione a colori · A3": la riga in piccolo sopra il nome */
  etichetta: string;
  /** null = nessun prezzo deciso: sulla card non compare niente */
  prezzoSito: PrezzoSito | null;
};

const ELENCO = { bn: "prodotti-bn", colori: "prodotti-colori", cassa: "prodotti-cassa" } as const;
const ORDINE: Categoria[] = ["bn", "colori", "cassa"];

export function categorieDa(c: Contenuti) {
  return [
    { id: "bn" as const, filtro: c.t("prodotti.catalogo.bn"), etichetta: c.t("prodotti.catalogo.bn") },
    { id: "colori" as const, filtro: c.t("prodotti.catalogo.colori"), etichetta: c.t("prodotti.catalogo.colori") },
    { id: "cassa" as const, filtro: c.t("prodotti.catalogo.cassa"), etichetta: c.t("prodotti.catalogo.cassa-singolo") },
  ];
}

const righe = (testo: string) =>
  testo
    .split("\n")
    .map((r) => r.trim())
    .filter(Boolean);

export function prodottiDa(c: Contenuti, bozze: boolean): ProdottoSito[] {
  const categorie = categorieDa(c);
  const tutti: ProdottoSito[] = [];
  for (const categoria of ORDINE) {
    const nomeCategoria = categorie.find((x) => x.id === categoria)!.etichetta;
    const etichetta = (formato?: string) => (formato ? `${nomeCategoria} · ${formato}` : nomeCategoria);
    for (const v of c.elenco(ELENCO[categoria]) as VoceProdotto[]) {
      const prezzo = c.prezzo(idPrezzoProdotto(v.id));
      const formato = v.formato === "A3" || v.formato === "A4" ? v.formato : undefined;
      tutti.push({
        slug: v.id,
        nome: v.nome,
        categoria,
        formato,
        perChi: v.perChi,
        puntiChiave: righe(v.punti).slice(0, 3),
        schedaTecnica: righe(v.scheda),
        foto: v.foto.url,
        alt: v.foto.alt || `Olivetti ${v.nome}`,
        inEvidenza: v.evidenza,
        daVerificare: PRODOTTI.find((p) => p.slug === v.id)?.daVerificare,
        etichetta: etichetta(formato),
        prezzoSito: prezzo.prezzo === null ? null : prezzo,
      });
    }
    // Modelli ancora da compilare: mai sul sito pubblico
    if (bozze) {
      for (const p of PRODOTTI.filter((x) => x.categoria === categoria && x.segnaposto)) {
        tutti.push({ ...p, alt: "", etichetta: etichetta(p.formato), prezzoSito: null });
      }
    }
  }
  return tutti;
}

/** Una categoria senza prodotti visibili non ha nemmeno il suo filtro */
export const categorieVisibili = (c: Contenuti, prodotti: ProdottoSito[]) => categorieDa(c).filter((cat) => prodotti.some((p) => p.categoria === cat.id));

export const prodottiInEvidenza = (prodotti: ProdottoSito[]) => prodotti.filter((p) => p.inEvidenza && !p.segnaposto).slice(0, 3);
