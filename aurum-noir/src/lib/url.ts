export function urlProdotto(p: { categoria: string; slug: string }) {
  return `/boutique/${p.categoria}/${p.slug}`;
}
