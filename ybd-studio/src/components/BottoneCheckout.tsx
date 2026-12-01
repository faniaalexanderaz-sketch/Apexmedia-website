"use client";

import { useState } from "react";

/**
 * Manda a Stripe Checkout. È un modulo vero (funziona anche senza JavaScript):
 * il server crea la sessione e reindirizza alla pagina di pagamento.
 */
export default function BottoneCheckout({
  piano,
  periodo = "mensile",
  stile,
  className,
  children,
  onInvio,
}: {
  piano: "prova" | "start" | "growth" | "scale" | "youtube";
  periodo?: "mensile" | "annuale";
  stile?: string;
  className?: string;
  children: React.ReactNode;
  onInvio?: () => void;
}) {
  const [invio, setInvio] = useState(false);
  return (
    <form
      action="/api/checkout"
      method="post"
      onSubmit={() => {
        setInvio(true);
        onInvio?.();
        // se l'utente torna indietro dalla pagina di Stripe il pulsante si riattiva
        setTimeout(() => setInvio(false), 8000);
      }}
    >
      <input type="hidden" name="piano" value={piano} />
      <input type="hidden" name="periodo" value={periodo} />
      {stile ? <input type="hidden" name="stile" value={stile} /> : null}
      <button type="submit" className={className} aria-busy={invio} disabled={invio}>
        {invio ? "Ti porto al pagamento…" : children}
      </button>
    </form>
  );
}
