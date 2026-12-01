"use client";

import { useEffect } from "react";
import { traccia } from "@/lib/traccia";

/** Segna la visita alla pagina prezzi (solo con il consenso ai cookie). */
export default function VistaPrezzi() {
  useEffect(() => {
    traccia("VisitaPrezzi");
  }, []);
  return null;
}
