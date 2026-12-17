/**
 * Fascia "Attività che seguiamo" sotto l'hero (components/sections/LoghiClienti.tsx).
 * SOLO clienti veri: niente demo del portfolio, niente nomi inventati.
 * I marchi sono scritte grigie disegnate nel codice (nessun file di logo ricolorato).
 */
export type Cliente = {
  nome: string;
  /** Riga grande del marchio */
  marchio: string;
  /** Riga piccola sotto (facoltativa) */
  sotto?: string;
  stile:
    | "iqos"
    | "bagnarino"
    | "essenza"
    | "fioreria"
    | "attounico"
    | "starclean"
    | "ybd"
    | "aurum";
};

export const CLIENTI: Cliente[] = [
  { nome: "IQOS", marchio: "IQOS", stile: "iqos" },
  {
    nome: "Bagnarino Coworking",
    marchio: "Bagnarino",
    sotto: "Coworking · dal 1983",
    stile: "bagnarino",
  },
  {
    nome: "Essenza d'Oriente",
    marchio: "Essenza d'Oriente",
    sotto: "Centro olistico",
    stile: "essenza",
  },
  {
    nome: "Antica Fioreria del Centro",
    marchio: "Antica Fioreria",
    sotto: "del centro",
    stile: "fioreria",
  },
  {
    nome: "Compagnia Teatrale Atto Unico",
    marchio: "Atto Unico",
    sotto: "Compagnia teatrale",
    stile: "attounico",
  },
  {
    nome: "Star Clean",
    marchio: "Star Clean",
    sotto: "Impresa di pulizie",
    stile: "starclean",
  },
  { nome: "YBD Studio", marchio: "YBD", sotto: "Studio", stile: "ybd" },
  { nome: "Aurum Noir", marchio: "Aurum Noir", stile: "aurum" },
];
