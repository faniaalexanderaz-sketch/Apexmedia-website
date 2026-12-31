import Link from "next/link";

type Props = {
  className?: string;
  /** Su sfondo scuro il wordmark passa a carta */
  onDark?: boolean;
  href?: string;
};

/**
 * Marchio Apex: la geometria del logo originale (triangolo con tratto destro
 * staccato e piccolo triangolo interno) ridisegnata in un solo colore.
 * L’originale in cristallo è in /public/brand/apex-logo-original.webp.
 */
export function ApexMark({
  className = "",
  size = 26,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size * (26 / 28)}
      viewBox="0 0 28 26"
      aria-hidden="true"
      className={className}
      fill="currentColor"
    >
      <path d="M14 0 L0 26 L7.2 26 L17.6 6.6 Z" />
      <path d="M18.9 9.2 L28 26 L20.9 26 L15.2 15.6 Z" />
      <path d="M13.4 14.2 L17.3 21.4 L9.5 21.4 Z" />
    </svg>
  );
}

/**
 * Simbolo del logo originale (biglietto da visita): la A con la barra tagliata
 * e la gamba destra che diventa una freccia che sale. Ricalcato dall’originale, in un solo colore.
 */
export function ApexLogoMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 124 86"
      aria-hidden="true"
      className={className}
      fill="currentColor"
      fillRule="evenodd"
    >
      <path d="M50 0.5 L87 67 L105.8 47.5 L100.5 44 L123.5 34 L118.5 57.5 L114 53.5 L82.5 85.5 L67 57 L58 69 L25 69 L15.5 85.5 L0 85.5 Z M50 27 L32.5 57 L66.8 57 Z" />
    </svg>
  );
}

export function Logo({ className = "", onDark = false, href = "/" }: Props) {
  return (
    <Link
      href={href}
      aria-label="Apex Media Performance Agency, vai all’inizio"
      className={`inline-flex items-center gap-3 ${onDark ? "text-paper" : "text-ink"} ${className}`}
    >
      <ApexLogoMark className="h-[30px] w-auto sm:h-[34px]" />
      <span className="logo-scritta flex flex-col leading-none">
        <span className="whitespace-nowrap text-[15px] font-semibold tracking-[0.2em] sm:text-[17px]">APEX MEDIA</span>
        <span className="mt-1.5 whitespace-nowrap text-[8.5px] font-semibold tracking-[0.155em] sm:text-[9.5px] sm:tracking-[0.17em]">
          PERFORMANCE AGENCY
        </span>
      </span>
    </Link>
  );
}
