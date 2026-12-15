"use client";

import { useEffect } from "react";
import { idrata } from "@/lib/store";

/** Rilegge carrello, tessera e ordini da localStorage dopo il primo disegno. */
export function Provider() {
  useEffect(() => {
    idrata();
  }, []);
  return null;
}
