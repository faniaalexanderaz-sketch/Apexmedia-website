/**
 * Logo NOLO: lettere larghe e pesantissime disegnate a mano in SVG (stile Archivo 900, larghezza 125).
 * Ogni lettera è un path separato: l'apertura le fa salire una alla volta (data-lettera).
 * viewBox 482 × 100.
 */
export const LETTERE = {
  N: "M0 0H31L85 60V0H116V100H85L31 40V100H0Z",
  O1: "M174 0H197C230 0 248 18 248 50C248 82 230 100 197 100H174C141 100 123 82 123 50C123 18 141 0 174 0ZM178 29C161 29 154 36 154 50C154 64 161 71 178 71H193C210 71 217 64 217 50C217 36 210 29 193 29Z",
  L: "M256 0H287V71H352V100H256Z",
  O2: "M408 0H431C464 0 482 18 482 50C482 82 464 100 431 100H408C375 100 357 82 357 50C357 18 375 0 408 0ZM412 29C395 29 388 36 388 50C388 64 395 71 412 71H427C444 71 451 64 451 50C451 36 444 29 427 29Z",
};

export default function Logo({
  className = "",
  argento = true,
  id = "argento",
  titolo = "Nolo Studio",
}: {
  className?: string;
  argento?: boolean;
  id?: string;
  titolo?: string;
}) {
  const fill = argento ? `url(#${id})` : "currentColor";
  return (
    <svg viewBox="0 0 482 100" className={className} role="img" aria-label={titolo}>
      {argento && (
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.55" stopColor="#f1eded" />
            <stop offset="0.78" stopColor="#c9c2c2" />
            <stop offset="1" stopColor="#ffffff" />
          </linearGradient>
        </defs>
      )}
      <path data-lettera d={LETTERE.N} fill={fill} />
      <path data-lettera d={LETTERE.O1} fill={fill} fillRule="evenodd" />
      <path data-lettera d={LETTERE.L} fill={fill} />
      <path data-lettera d={LETTERE.O2} fill={fill} fillRule="evenodd" />
    </svg>
  );
}

/** Marchio piccolo (favicon, bottoni): la N bianca su rosso. */
export function Marchio({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#E23B33" />
      <path d="M12 16H25L39 33V16H52V48H39L25 31V48H12Z" fill="#fff" />
    </svg>
  );
}
