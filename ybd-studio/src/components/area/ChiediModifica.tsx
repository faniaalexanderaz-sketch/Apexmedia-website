"use client";

import { useActionState, useState } from "react";
import { chiediModifica } from "@/lib/azioni";
import type { Esito } from "@/lib/regole";

export default function ChiediModifica({ id }: { id: number }) {
  const [aperto, setAperto] = useState(false);
  const [esito, azione, invio] = useActionState<Esito, FormData>(chiediModifica, null);

  if (esito?.ok) return <p className="text-[15px] font-semibold text-lime">{esito.ok}</p>;
  if (!aperto)
    return (
      <button type="button" className="btn btn-linea !min-h-11 !px-4 !text-[15px]" onClick={() => setAperto(true)}>
        Chiedi una modifica
      </button>
    );
  return (
    <form action={azione} className="flex w-full flex-col gap-3">
      <input type="hidden" name="id" value={id} />
      <label htmlFor={`mod-${id}`} className="font-semibold">
        Cosa vuoi cambiare?
      </label>
      <textarea
        id={`mod-${id}`}
        name="modifica"
        rows={3}
        required
        autoFocus
        className="rounded-2xl border border-panna/20 bg-ink px-4 py-3 text-[16px]"
        placeholder="Es. il prezzo più grande, la musica più allegra, togli la seconda scena"
      />
      {esito?.errore ? (
        <p role="alert" className="text-[15px] font-medium text-corallo">
          {esito.errore}
        </p>
      ) : null}
      <div className="flex gap-2">
        <button type="submit" className="btn btn-lime !min-h-11 !px-5 !text-[15px]" disabled={invio}>
          {invio ? "Invio…" : "Manda la modifica"}
        </button>
        <button type="button" className="btn !min-h-11 !px-4 !text-[15px]" onClick={() => setAperto(false)}>
          Annulla
        </button>
      </div>
    </form>
  );
}
