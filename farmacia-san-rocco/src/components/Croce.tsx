/**
 * La croce della farmacia rifatta come modulo geometrico: cinque quadrati su una griglia 3×3,
 * staccati tra loro. Ogni quadrato ha data-modulo per farlo comporre da GSAP.
 */
type Props = {
  size?: number | string;
  colori?: [string, string, string, string, string]; // alto, sinistra, centro, destra, basso
  className?: string;
  anima?: "carica" | "scroll";
  titolo?: string;
};

const POS = [
  [1, 0],
  [0, 1],
  [1, 1],
  [2, 1],
  [1, 2],
] as const;

export function Croce({ size = 40, colori, className, anima, titolo }: Props) {
  const c = colori ?? ["currentColor", "currentColor", "currentColor", "currentColor", "currentColor"];
  return (
    <svg
      viewBox="0 0 30 30"
      width={size}
      height={size}
      className={className}
      data-croce={anima}
      role={titolo ? "img" : undefined}
      aria-hidden={titolo ? undefined : true}
      aria-label={titolo}
    >
      {POS.map(([x, y], i) => (
        <rect key={i} data-modulo={i} x={x * 10 + 0.6} y={y * 10 + 0.6} width={8.8} height={8.8} fill={c[i]} />
      ))}
    </svg>
  );
}
