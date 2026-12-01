"use client";

import { useActionState } from "react";
import { preparaStripe } from "@/lib/azioni";
import type { Esito } from "@/lib/regole";

export default function PreparaStripe() {
  const [esito, azione, invio] = useActionState<Esito, FormData>(() => preparaStripe(), null);
  return (
    <form action={azione} className="flex flex-col gap-2">
      <button type="submit" className="btn btn-linea !min-h-11 !px-5 !text-[15px]" disabled={invio}>
        {invio ? "Preparo…" : "Prepara prodotti e prezzi su Stripe"}
      </button>
      {esito?.ok ? <p className="text-[14px] text-lime">{esito.ok}</p> : null}
      {esito?.errore ? (
        <p role="alert" className="text-[14px] text-corallo">
          {esito.errore}
        </p>
      ) : null}
    </form>
  );
}
