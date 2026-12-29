/**
 * Fascia "Attività che seguiamo" sotto l'hero (components/sections/LoghiClienti.tsx).
 * SOLO clienti veri: niente demo del portfolio, niente nomi inventati.
 * I loghi sono quelli veri, a un colore solo, in public/clients/mono/ (da dove vengono: ORIGINE.md lì dentro).
 * Chi non ha il file resta una scritta: mai ridisegnare a mano il marchio di qualcun altro.
 */
export type Cliente = {
  nome: string;
  /** Logo a un colore: file, misure del disegno e altezza a schermo in px (ogni logo ha la sua, per pesare uguale) */
  logo?: { file: string; w: number; h: number; alto: number };
};

const mono = (nome: string, w: number, h: number, alto: number) => ({
  file: `/clients/mono/${nome}.svg`,
  w,
  h,
  alto,
});

export const CLIENTI: Cliente[] = [
  { nome: "IQOS" },
  { nome: "Bagnarino Coworking", logo: mono("bagnarino", 1442, 402, 44) },
  { nome: "Essenza d'Oriente", logo: mono("essenza", 535, 106, 37) },
  { nome: "Antica Fioreria del Centro", logo: mono("fioreria", 1416, 385, 54) },
  { nome: "Compagnia Teatrale Atto Unico", logo: mono("attounico", 1058, 223, 36) },
  { nome: "Star Clean", logo: mono("starclean", 834, 223, 46) },
  { nome: "YBD Studio", logo: mono("ybd", 561, 104, 28) },
  { nome: "Aurum Noir", logo: mono("aurum", 479, 58, 25) },
];
