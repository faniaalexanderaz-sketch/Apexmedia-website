// Gli eventi del negozio, dal più recente. Il primo compare in home come locandina,
// gli altri sotto come elenco. Per un evento nuovo: aggiungerlo in cima.

export type Evento = {
  etichetta: string;
  date: string;
  /** tre righe della locandina: maiuscolo, grassetto, maiuscolo */
  titolo: [string, string, string];
  testo: string;
  link: { href: string; label: string };
};

export const EVENTI: Evento[] = [
  {
    etichetta: "L'ultimo evento",
    date: "13 e 14 novembre",
    titolo: ["Vintage", "Barbour", "Days"],
    testo:
      "Due giorni di cerate Barbour di seconda mano, lavate e ricerate a mano, una diversa dall'altra. Le giacche rimaste sono ancora in negozio e qui online.",
    link: { href: "/shop?categoria=vintage", label: "Vedi le giacche rimaste" },
  },
];
