/* Tipi del catalogo (prodotti.js resta la fonte unica, usata anche dal server). */
export interface TagliaCatalogo { id: string; nome: string; prezzo?: number; fattore?: number; nota?: string; doppio?: boolean }
export interface ProdottoCatalogo {
  slug: string; nome: string; prezzo: number; foto: string; cat: string[]; desc: string; descLunga?: string;
  taglie?: TagliaCatalogo[]; tagliaUnica?: boolean; tagliaFoto?: string; fragile?: boolean; badge?: string; avail?: string;
  galleria?: string[]; seoNatale?: string; spedizioneFissa?: number; spedizioneTier?: string; sconto?: number;
}
declare const catalogo: {
  AFC_PRODOTTI: ProdottoCatalogo[];
  AFC_TAGLIE: TagliaCatalogo[];
  AFC_EXTRA: Record<string, { nome: string; prezzo: number }>;
  AFC_COUPON: Record<string, number>;
  AFC_SOGLIA_SPEDIZIONE_GRATIS: number;
  AFC_COSTO_CONTRASSEGNO: number;
  afcProdotto(slug: string): ProdottoCatalogo | null;
  afcTaglia(prod: ProdottoCatalogo, tagliaId: string | null): TagliaCatalogo | null;
  afcPrezzoProdotto(prod: ProdottoCatalogo, tagliaId: string | null): number | null;
  afcPrezzoExtra(id: string): number | null;
  afcSpedizioneCosto(prod: ProdottoCatalogo, taglia: TagliaCatalogo | null): number;
};
export default catalogo;
