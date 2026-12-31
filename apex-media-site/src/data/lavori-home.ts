import { portfolio, type PortfolioItem } from "./portfolio";

/** I lavori in home, da sinistra a destra: cinque siti di clienti, piccoli, dentro computer e telefoni. Tutto il resto sta su /portfolio. */
export type VetrinaHome = { p: PortfolioItem; telefono?: boolean };

const prendi = (slug: string, telefono = false): VetrinaHome => {
  const p = portfolio.find((x) => x.slug === slug);
  if (!p) throw new Error(`Lavoro non trovato: ${slug}`);
  return { p, telefono };
};

export const VETRINA_HOME = [prendi("starclean"), prendi("essenza", true), prendi("fioreria"), prendi("attounico", true), prendi("ybd")];
