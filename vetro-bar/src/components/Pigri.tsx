"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { quandoLibero } from "@/lib/gsap";
import { useStato } from "./Stato";

// Il cassetto si scarica solo la prima volta che serve: la pagina parte più leggera.
const Cassetto = dynamic(() => import("./cassetto/Cassetto"), { ssr: false });
// GSAP e Lenis arrivano quando il browser è libero: l'apertura non li aspetta.
const Movimento = dynamic(() => import("./Movimento"), { ssr: false });

export function CassettoPigro() {
  const { cassetto } = useStato();
  const [serve, setServe] = useState(false);
  if (cassetto.aperto && !serve) setServe(true);
  return serve ? <Cassetto /> : null;
}

export function MovimentoPigro() {
  const [pronto, setPronto] = useState(false);
  useEffect(() => {
    quandoLibero(() => setPronto(true));
  }, []);
  return pronto ? <Movimento /> : null;
}
