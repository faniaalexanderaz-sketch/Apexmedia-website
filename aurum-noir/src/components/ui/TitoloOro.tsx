/** Titolo con l'ultima parola in corsivo d'oro: "Ibérico de <em>Bellota</em>". */
export function TitoloOro({ testo }: { testo: string }) {
  const i = testo.trimEnd().lastIndexOf(" ");
  if (i < 0) return <em>{testo}</em>;
  return (
    <>
      {testo.slice(0, i + 1)}
      <em>{testo.slice(i + 1)}</em>
    </>
  );
}
