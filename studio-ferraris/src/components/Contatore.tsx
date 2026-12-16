/** Numero d'articolo con il nastro di cifre 0…n, che Movimento fa scorrere fino a n. */
export function Contatore({ n, classe = "num" }: { n: number; classe?: string }) {
  const cifre = Array.from({ length: n + 1 }, (_, i) => i);
  return (
    <span className={`contatore ${classe}`} data-contatore={n} aria-hidden="true">
      <span className="contatore__nastro" style={{ transform: `translateY(-${(100 * n) / (n + 1)}%)` }}>
        {cifre.map((c) => (
          <span key={c}>{c}</span>
        ))}
      </span>
    </span>
  );
}
