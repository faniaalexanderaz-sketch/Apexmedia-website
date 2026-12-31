import { portfolio, type PortfolioItem } from "./portfolio";

/** I lavori in home, in quest'ordine. Prima i clienti veri, poi alcuni progetti demo. Testi e foto: portfolio.ts */
const prendi = (slug: string): PortfolioItem => {
  const p = portfolio.find((x) => x.slug === slug);
  if (!p) throw new Error(`Lavoro non trovato: ${slug}`);
  return p;
};

export const CLIENTI_HOME = ["essenza", "fioreria", "bagnarino", "attounico", "starclean"].map(prendi);
export const DEMO_HOME = ["kinetica", "tondo", "gaia", "diottria", "colata", "barberia"].map(prendi);
