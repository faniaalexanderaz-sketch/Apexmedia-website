/**
 * Icone disegnate a mano: tratto 1,6 su griglia 32, linee leggermente irregolari,
 * angoli arrotondati. Tutte decorative (aria-hidden): il testo accanto dice già cosa sono.
 */
import type { IdServizio } from "@/lib/dati";

type P = { size?: number; className?: string };

function Base({ size = 32, className, children }: P & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}

export const IconaPressione = (p: P) => (
  <Base {...p}>
    <path d="M5.5 10.2c3.4-.6 8-.7 11.6-.2.6 2.8.7 7.6.1 11.4-3.6.5-8 .4-11.5-.1-.6-3.6-.7-7.6-.2-11.1Z" />
    <path d="M9 13.4h5.4M9 16.6h3.2" />
    <path d="M17.3 15.6c2.4-.2 4.1.3 5.3 1.9 1.1 1.5 1.2 3.6 2.9 4.6" />
    <circle cx="25.6" cy="23.6" r="2.6" />
  </Base>
);

export const IconaGoccia = (p: P) => (
  <Base {...p}>
    <path d="M16.1 4.8c-2.4 4-6.6 8.6-6.6 13.1 0 3.9 2.9 6.9 6.5 6.9s6.6-3 6.5-6.9c0-4.6-4-9-6.4-13.1Z" />
    <path d="M12.8 18.4c.1 1.8 1.2 3.2 2.9 3.6" />
    <path d="M24.5 8.2l2.6-.1M25.8 6.9l.1 2.6" />
  </Base>
);

export const IconaEcg = (p: P) => (
  <Base {...p}>
    <path d="M3.6 17.1h5.6l1.9-3.4 2.6 8.6 3.4-15.1 2.9 12.3 1.6-2.4h6.9" />
    <path d="M4 26.4c7.9.3 16.2.2 24.3-.2" strokeDasharray="1.2 3" />
  </Base>
);

export const IconaLente = (p: P) => (
  <Base {...p}>
    <path d="M13.6 5.6c4.6-.2 8 3.2 8 7.8 0 4.5-3.4 7.9-7.9 7.9-4.4 0-7.8-3.5-7.8-7.8 0-4.4 3.3-7.8 7.7-7.9Z" />
    <path d="M19.4 19.3l6.9 7.1" />
    <path d="M10.6 11.2c.9-1.6 2.2-2.3 3.9-2.3" />
  </Base>
);

export const IconaOrecchino = (p: P) => (
  <Base {...p}>
    <path d="M11.4 6.3c4.4-2.3 10.3.3 10.6 6.1.2 3.4-2.1 5.1-3.6 7-1.5 1.8-1.4 4.4-3.7 5.6-2.2 1.1-4.8-.3-5.1-2.6" />
    <path d="M13.4 12.6c.6-1.8 2.6-2.6 4.2-1.6" />
    <circle cx="22.9" cy="22.8" r="1.6" />
  </Base>
);

export const IconaOrologio = (p: P) => (
  <Base {...p}>
    <path d="M16.2 5.4c6-.1 10.6 4.6 10.5 10.6-.1 5.9-4.7 10.4-10.6 10.4-5.8 0-10.5-4.6-10.4-10.5.1-5.9 4.6-10.4 10.5-10.5Z" />
    <path d="M16.1 9.6l-.1 6.6 4.2 2.6" />
    <path d="M5.2 9.2l-1-2.6 2.8-.2" />
  </Base>
);

export const ICONE_SERVIZI: Record<IdServizio, (p: P) => React.ReactElement> = {
  pressione: IconaPressione,
  analisi: IconaGoccia,
  ecg: IconaEcg,
  dermo: IconaLente,
  lobi: IconaOrecchino,
  holter: IconaOrologio,
};

export const IconaPiedi = (p: P) => (
  <Base {...p}>
    <path d="M9.4 6.2c2.2-.3 3.6 2 3.4 5.1-.2 2.4-1 4.2-3.1 4.3-2.2.1-3.2-1.8-3.2-4.3 0-2.6 1-4.8 2.9-5.1Z" />
    <path d="M7.3 19c1.6-.4 3.9-.3 4.9.2.2 1.9-.6 3.3-2.5 3.3-1.6 0-2.5-1.5-2.4-3.5Z" />
    <path d="M21.6 11.2c2-.3 3.2 1.8 3 4.6-.2 2.2-.9 3.8-2.8 3.9-2 .1-2.9-1.6-2.9-3.9 0-2.4.9-4.3 2.7-4.6Z" />
    <path d="M19.8 22.8c1.5-.4 3.5-.3 4.4.2.2 1.7-.5 3-2.3 3-1.4 0-2.2-1.4-2.1-3.2Z" />
  </Base>
);

export const IconaBus = (p: P) => (
  <Base {...p}>
    <path d="M7.4 5.8c5.6-.8 11.6-.8 17.2.1.5 5.6.6 11.3 0 17-5.7.6-11.5.6-17.2 0-.6-5.7-.6-11.4 0-17.1Z" />
    <path d="M7.6 14.6c5.6.4 11.2.4 16.8 0M12 26.4v-3.2M20.2 26.4v-3.2" />
    <circle cx="11.3" cy="19.1" r=".9" fill="currentColor" />
    <circle cx="20.7" cy="19.1" r=".9" fill="currentColor" />
  </Base>
);

export const IconaParcheggio = (p: P) => (
  <Base {...p}>
    <path d="M6.3 6.1c6.6-.6 13.1-.6 19.6.1.6 6.5.6 13.1-.1 19.6-6.5.6-13 .6-19.5 0-.6-6.6-.6-13.1 0-19.7Z" />
    <path d="M12.7 22.4l-.1-12.6c2.4-.2 4.8-.3 6.2.8 1.4 1.1 1.4 3.6-.1 4.7-1.4 1-3.6 1-6 .9" />
  </Base>
);

export const IconaAccesso = (p: P) => (
  <Base {...p}>
    <path d="M4.5 25.5c7.6.2 15.3.2 23-.1" />
    <path d="M9.1 25.3c5.2-2 10.8-5.8 18.4-11" />
    <path d="M7.6 6.4c4.2-.3 7.6-.2 9.9.1.3 3.2.2 6.1-.1 9.1" />
    <path d="M10.5 10.2l3.6 3.4" />
  </Base>
);

export const IconaTelefono = (p: P) => (
  <Base {...p}>
    <path d="M8.2 5.4l4 .3 1.6 5.2-2.7 2c1.4 3.1 3.6 5.4 6.9 7l2.1-2.6 5.1 1.8.1 4c-.2 1.6-1.5 2.6-3.2 2.5C13.5 25 7.4 18.8 6 9.2c-.2-1.9.6-3.5 2.2-3.8Z" />
  </Base>
);

export const IconaFreccia = (p: P) => (
  <Base {...p}>
    <path d="M6 16.3c6.6-.2 13.1-.3 19.5-.1M19.6 10.2l6.2 6-6.1 5.8" />
  </Base>
);

export const IconaIndietro = (p: P) => (
  <Base {...p}>
    <path d="M26 16.1c-6.6.2-13.1.2-19.5 0M12.4 10.2l-6.1 5.9 6.1 5.9" />
  </Base>
);

export const IconaChiudi = (p: P) => (
  <Base {...p}>
    <path d="M8.4 8.2l15.3 15.6M23.8 8.4L8.2 23.6" />
  </Base>
);

export const IconaSpunta = (p: P) => (
  <Base {...p}>
    <path d="M6.8 16.9l5.6 5.5L25.4 9.3" />
  </Base>
);

export const IconaCalendario = (p: P) => (
  <Base {...p}>
    <path d="M5.6 8.1c7-.5 14-.5 20.9.1.5 6 .5 12 0 18-7 .5-14 .5-20.9 0-.5-6-.5-12 0-18.1Z" />
    <path d="M5.8 13.4c6.8.3 13.6.3 20.5 0M11 5.2v5M21 5.2v5" />
    <path d="M15.9 16.8v5.6M13.1 19.6h5.6" />
  </Base>
);
