/**
 * La croce della farmacia fatta di puntini, come l'insegna a led sopra la porta.
 * Versione ferma: serve per logo, caricamento, conferme e piede. Quella che lampeggia e dice
 * APERTA o CHIUSA con l'ora vera è `Insegna.tsx`.
 */
type Props = {
  size?: number | string;
  className?: string;
  titolo?: string;
  /** Puntini per lato (dispari) e larghezza del braccio in puntini. */
  lato?: number;
  braccio?: number;
};

export function puntiCroce(lato: number, braccio: number) {
  const da = (lato - braccio) / 2;
  const a = da + braccio;
  const punti: { x: number; y: number; d: number }[] = [];
  const c = (lato - 1) / 2;
  for (let y = 0; y < lato; y++) {
    for (let x = 0; x < lato; x++) {
      if ((x >= da && x < a) || (y >= da && y < a)) {
        punti.push({ x, y, d: Math.max(Math.abs(x - c), Math.abs(y - c)) });
      }
    }
  }
  return punti;
}

export function Croce({ size = 40, className, titolo, lato = 9, braccio = 3 }: Props) {
  return (
    <svg
      viewBox={`0 0 ${lato} ${lato}`}
      width={size}
      height={size}
      className={`croce${className ? ` ${className}` : ""}`}
      role={titolo ? "img" : undefined}
      aria-hidden={titolo ? undefined : true}
      aria-label={titolo}
      fill="currentColor"
    >
      {puntiCroce(lato, braccio).map((p) => (
        <circle key={`${p.x}-${p.y}`} data-modulo={p.d} cx={p.x + 0.5} cy={p.y + 0.5} r={0.4} />
      ))}
    </svg>
  );
}
