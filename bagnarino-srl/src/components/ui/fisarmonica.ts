import { suona } from "./useSound";

const CURVA = "cubic-bezier(0.2, 0.8, 0.2, 1)";

/**
 * Apre e chiude un <details> vero (funziona anche senza JavaScript) animando l'altezza
 * del contenuto. Da usare come onClick del <summary>; `corpo` è il selettore del blocco
 * che si allunga. Usato dalle domande frequenti e dalla scheda tecnica dei prodotti.
 */
export function apriChiudi(e: React.MouseEvent<HTMLElement>, corpoSel = ".faq-risposta") {
  const voce = e.currentTarget.parentElement as HTMLDetailsElement;
  const corpo = voce.querySelector<HTMLElement>(corpoSel);
  if (!corpo || typeof corpo.animate !== "function") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    if (!voce.open) suona("click");
    return;
  }
  e.preventDefault();
  if (voce.dataset.animazione === "si") return;
  voce.dataset.animazione = "si";
  if (!voce.open) {
    voce.open = true;
    suona("click");
    const h = corpo.scrollHeight;
    corpo.animate(
      [
        { height: "0px", opacity: 0 },
        { height: `${h}px`, opacity: 1 },
      ],
      { duration: 260, easing: CURVA },
    ).onfinish = () => delete voce.dataset.animazione;
  } else {
    const h = corpo.offsetHeight;
    voce.dataset.chiude = "si";
    corpo.animate(
      [
        { height: `${h}px`, opacity: 1 },
        { height: "0px", opacity: 0 },
      ],
      { duration: 190, easing: CURVA },
    ).onfinish = () => {
      voce.open = false;
      delete voce.dataset.animazione;
      delete voce.dataset.chiude;
    };
  }
}
