"use client";

import type { ReactNode } from "react";
import { traccia, type Evento } from "@/lib/traccia";

/** Link esterno (WhatsApp, coworking…) che registra l'evento al clic */
export function LinkTracciato({
  href,
  evento,
  origine,
  className,
  children,
  nuovaScheda = true,
  ariaLabel,
}: {
  href: string;
  evento: Evento;
  origine: string;
  className?: string;
  children: ReactNode;
  nuovaScheda?: boolean;
  ariaLabel?: string;
}) {
  return (
    <a
      href={href}
      className={className}
      aria-label={ariaLabel}
      onClick={() => traccia(evento, { origine })}
      {...(nuovaScheda ? { target: "_blank", rel: "noopener" } : {})}
    >
      {children}
    </a>
  );
}
