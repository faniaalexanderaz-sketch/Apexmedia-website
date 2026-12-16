// Un solo Lenis per tutto il sito; chi deve scorrere passa da qui.
import type Lenis from "lenis";

let istanza: Lenis | null = null;
export const impostaLenis = (l: Lenis | null) => {
  istanza = l;
};
export const lenis = () => istanza;

const altezzaTestata = () => (window.matchMedia("(max-width: 1099px)").matches ? 56 : 0);

/** Scorre fino a un elemento e gli porta il fuoco, così anche chi usa la tastiera arriva lì. */
export function scorriA(id: string) {
  const el = document.getElementById(id);
  if (!el) return false;
  const fuoco = el.querySelector<HTMLElement>("[data-fuoco]") ?? el;
  const fine = () => fuoco.focus({ preventScroll: true });
  if (istanza) {
    istanza.scrollTo(el, { offset: -altezzaTestata(), duration: 1.1, onComplete: fine });
  } else {
    el.scrollIntoView({ behavior: "auto" });
    fine();
  }
  history.replaceState(null, "", `#${id}`);
  return true;
}
