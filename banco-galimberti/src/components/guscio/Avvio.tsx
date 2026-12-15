"use client";

import { useEffect } from "react";
import { riprendiInvii } from "@/lib/repo";
import { useBanco } from "@/lib/store";

/** Carica lo store dal localStorage al primo render nel browser. */
export function useAvvio() {
  const pronto = useBanco((s) => s.pronto);
  useEffect(() => {
    useBanco.getState().carica();
    riprendiInvii();
  }, []);
  return pronto;
}
