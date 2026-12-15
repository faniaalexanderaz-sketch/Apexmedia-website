"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useStato } from "./Stato";

// Il cassetto si scarica solo la prima volta che serve: la pagina parte più leggera.
const Cassetto = dynamic(() => import("./cassetto/Cassetto"), { ssr: false });

export function CassettoPigro() {
  const { cassetto } = useStato();
  const [serve, setServe] = useState(false);
  if (cassetto.aperto && !serve) setServe(true);
  return serve ? <Cassetto /> : null;
}
