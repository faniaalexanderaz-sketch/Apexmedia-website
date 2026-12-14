"use client";

import { useEffect, useRef, useState } from "react";
import { useSito } from "@/components/Sito";
import { traccia } from "@/lib/traccia";
import { Cornetta } from "./Icone";

/**
 * Numero di telefono scritto per intero e cliccabile.
 * - Su telefono: è un normale link tel:, con l'etichetta "Tocca per chiamare".
 * - Su computer (mouse): l'etichetta dice "Copia" e il clic copia il numero ("Copiato").
 *   Se la copia non riesce, il link apre comunque l'app del telefono.
 */
export function PhoneLink({
  numero: numeroScelto,
  className,
  icona = false,
  origine,
  etichetta = true,
}: {
  numero?: { visibile: string; e164: string };
  className?: string;
  icona?: boolean;
  /** Da dove parte il clic (header, hero, form, footer…) per le statistiche */
  origine: string;
  etichetta?: boolean;
}) {
  const { t, telefono, linkTel } = useSito();
  const numero = numeroScelto ?? telefono;
  const [conMouse, setConMouse] = useState(false);
  const [copiato, setCopiato] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const aggiorna = () => setConMouse(mq.matches);
    aggiorna();
    mq.addEventListener("change", aggiorna);
    return () => {
      mq.removeEventListener("change", aggiorna);
      clearTimeout(timer.current);
    };
  }, []);

  const alClic = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!conMouse) {
      traccia("click_tel", { origine, modo: "chiamata" });
      return;
    }
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(numero.visibile);
      setCopiato(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopiato(false), 1800);
      traccia("click_tel", { origine, modo: "copia" });
    } catch {
      traccia("click_tel", { origine, modo: "chiamata" });
      window.location.href = linkTel(numero);
    }
  };

  const testoEtichetta = copiato ? t("tutte.telefono.copiato") : conMouse ? t("tutte.telefono.copia") : t("tutte.telefono.tocca");

  return (
    <a
      href={linkTel(numero)}
      className={`tel ${className ?? ""}`}
      onClick={alClic}
      data-copiato={copiato ? "true" : undefined}
      aria-label={`${conMouse ? "Copia il numero" : "Chiama il"} ${numero.visibile}`}
    >
      {icona && <Cornetta className="h-[1em] w-[1em] flex-none" />}
      <span>{numero.visibile}</span>
      {etichetta && (
        <span className="tel-etichetta" aria-hidden="true">
          {testoEtichetta}
        </span>
      )}
      <span className="sr-only" aria-live="polite">
        {copiato ? "Numero copiato" : ""}
      </span>
    </a>
  );
}
