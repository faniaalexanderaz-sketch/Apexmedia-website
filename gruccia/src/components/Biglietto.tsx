/** Il biglietto della confezione regalo, impaginato come quello vero: cartoncino avorio, testo centrato, firma. */
export function Biglietto({ testo, numero }: { testo: string; numero?: string }) {
  return (
    <figure className="biglietto">
      <span className="etichetta biglietto-testa">GRUCCIA</span>
      <blockquote className="biglietto-testo">{testo}</blockquote>
      {numero ? <figcaption className="etichetta secondario">Ordine {numero}</figcaption> : <figcaption className="etichetta secondario">Corso Roma · Alessandria</figcaption>}
    </figure>
  );
}
