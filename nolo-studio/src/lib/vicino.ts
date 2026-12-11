/** Chiama fai() una volta sola quando el arriva a circa uno schermo e mezzo di distanza. Restituisce l'annullamento. */
export function quandoVicino(el: Element, fai: () => void, margine = "150% 0px") {
  const o = new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting) {
        o.disconnect();
        fai();
      }
    },
    { rootMargin: margine },
  );
  o.observe(el);
  return () => o.disconnect();
}
