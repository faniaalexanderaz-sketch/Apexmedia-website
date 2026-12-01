"use client";

import { useEffect } from "react";
import { traccia } from "@/lib/traccia";
import { PROVA } from "@/lib/offerta";

/** Segna l'acquisto una volta sola per pagamento (stesso ID dell'evento server di Meta). */
export default function ConversioneGrazie({ tipo, sessione }: { tipo: "prova" | "abbonamento"; sessione?: string }) {
  useEffect(() => {
    const chiave = `ybd-conv-${sessione ?? tipo}`;
    try {
      if (sessionStorage.getItem(chiave)) return;
      sessionStorage.setItem(chiave, "1");
    } catch {}
    if (tipo === "prova") traccia("AcquistoProva", { valore: PROVA.prezzo, id: sessione });
    else traccia("Abbonamento", { id: sessione });
  }, [tipo, sessione]);
  return null;
}
