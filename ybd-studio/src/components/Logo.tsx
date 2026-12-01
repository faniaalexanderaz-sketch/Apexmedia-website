// Logo YBD Studio (proposta 3): lettere disegnate a mano in SVG, la D lascia una scia lime.
// "animato" lo fa entrare a scatto in 1 secondo (apertura del sito).

type Props = {
  className?: string;
  animato?: boolean;
  /** "riga": YBD e Studio affiancati (header); "blocco": Studio sotto (apertura, footer) */
  forma?: "riga" | "blocco";
  titolo?: string;
};

export const LETTERE = {
  Y: "M0 0H27L46 37L65 0H92L59.5 58V100H32.5V58Z",
  B: "M100 0H158C178 0 191 11 191 27C191 37 186 44 177 48C189 52 197 61 197 74C197 90 184 100 163 100H100ZM127 22V40H155C161 40 165 37 165 31C165 25 161 22 155 22ZM127 60V78H158C165 78 170 75 170 69C170 63 165 60 158 60Z",
  D: "M207 0H247C283 0 306 20 306 50C306 80 283 100 247 100H207ZM234 23V77H245C266 77 279 67 279 50C279 33 266 23 245 23Z",
};

export function Marchio({ animato = false, className }: { animato?: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 336 100"
      className={`${className ?? ""} ${animato ? "logo-anim" : ""}`}
      aria-hidden="true"
      focusable="false"
    >
      <path className="l-y" d={LETTERE.Y} fill="currentColor" />
      <path className="l-b" d={LETTERE.B} fill="currentColor" />
      <g className="l-d">
        <path d={LETTERE.D} fill="currentColor" fillRule="evenodd" />
        <path
          className="l-scia1"
          d="M296 8C318 22 326 78 296 92"
          fill="none"
          stroke="#D4FF3A"
          strokeWidth="6"
          strokeLinecap="round"
          pathLength={1}
        />
        <path
          className="l-scia2"
          d="M312 20C326 36 326 64 312 80"
          fill="none"
          stroke="#D4FF3A"
          strokeWidth="4"
          strokeLinecap="round"
          pathLength={1}
        />
        <path className="l-tacca" d="M247 62L256 38" stroke="#D4FF3A" strokeWidth="7" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export default function Logo({ className, animato, forma = "riga", titolo = "YBD Studio" }: Props) {
  if (forma === "blocco") {
    return (
      <span className={`inline-flex flex-col items-start ${className ?? ""}`} role="img" aria-label={titolo}>
        <Marchio animato={animato} className="h-[1em] w-auto" />
        <span
          className={`font-display font-semibold tracking-[-0.02em] leading-none mt-[0.14em] text-[0.46em] ${animato ? "logo-anim-studio" : ""}`}
        >
          Studio
        </span>
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center gap-[0.32em] ${className ?? ""}`} role="img" aria-label={titolo}>
      <Marchio animato={animato} className="h-[1em] w-auto" />
      <span className="font-display font-semibold tracking-[-0.02em] leading-none text-[0.62em] translate-y-[0.06em]">
        Studio
      </span>
    </span>
  );
}
