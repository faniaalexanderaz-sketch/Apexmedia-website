"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SALA } from "@data/sala";
import { Contesto, useAdesso, type Azioni } from "./contesto";
import Insegna from "./sezioni/Insegna";
import Cartellone from "./sezioni/Cartellone";
import Programma from "./sezioni/Programma";
import Rassegne from "./sezioni/Rassegne";
import Cineforum from "./sezioni/Cineforum";
import Biglietti from "./sezioni/Biglietti";
import LaSala from "./sezioni/LaSala";
import Piede from "./sezioni/Piede";
import Menu from "./Menu";
import Prenota from "./prenota/Prenota";

type Aperta = { proiezione?: string; modo: "biglietti" | "dieci"; n: number };

export default function Cinema({ adesso: iniziale }: { adesso: number }) {
  const adesso = useAdesso(iniziale);
  const [menu, setMenu] = useState(false);
  const [aperta, setAperta] = useState<Aperta | null>(null);
  const tornaA = useRef<HTMLElement | null>(null);

  const apriBiglietti = useCallback<Azioni["apriBiglietti"]>((proiezione, modo = "biglietti") => {
    if (document.activeElement instanceof HTMLElement) tornaA.current = document.activeElement;
    setMenu(false);
    setAperta((a) => ({ proiezione, modo, n: (a?.n ?? 0) + 1 }));
  }, []);

  const chiudi = useCallback(() => {
    setAperta(null);
    requestAnimationFrame(() => tornaA.current?.focus({ preventScroll: true }));
  }, []);

  // la pagina sotto resta ferma quando sopra c'è il menu o la biglietteria
  useEffect(() => {
    document.documentElement.classList.toggle("fermo", menu || !!aperta);
  }, [menu, aperta]);

  useEffect(() => {
    const tasti = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.target as HTMLElement).closest?.("input, select, textarea")) return;
      if (aperta) return; // Esc lo gestisce la biglietteria
      const k = e.key.toLowerCase();
      if (k === "escape") setMenu(false);
      else if (k === "m") setMenu((m) => !m);
      else if (k === "b") apriBiglietti();
    };
    addEventListener("keydown", tasti);
    return () => removeEventListener("keydown", tasti);
  }, [aperta, apriBiglietti]);

  const azioni = useMemo<Azioni>(() => ({ apriBiglietti, adesso }), [apriBiglietti, adesso]);

  return (
    <Contesto.Provider value={azioni}>
      <div className="pagina" inert={menu || !!aperta}>
        <header className="testata">
          <a className="marchio" href="#inizio">
            {SALA.nome}
          </a>
          <nav className="testata-voci" aria-label="Sezioni">
            <a href="#cartellone">Film</a>
            <a href="#programma">Programma</a>
            <a href="#cineforum">Cineforum</a>
            <a href="#biglietti">Prezzi</a>
            <a href="#sala">La sala</a>
          </nav>
          <a className="insegna-demo" href="https://infoapex.eu" target="_blank" rel="noopener">
            Demo · Apex Media
          </a>
          <a
            className="apri-menu"
            href="#piede"
            onClick={(e) => {
              e.preventDefault();
              setMenu(true);
            }}
          >
            Menu
          </a>
        </header>
        <main>
          <Insegna />
          <Cartellone />
          <Programma />
          <Rassegne />
          <Cineforum />
          <Biglietti />
          <LaSala />
        </main>
        <Piede />
      </div>
      <Menu aperto={menu} chiudi={() => setMenu(false)} biglietti={() => apriBiglietti()} />
      {aperta && <Prenota key={aperta.n} proiezione={aperta.proiezione} modo={aperta.modo} chiudi={chiudi} />}
    </Contesto.Provider>
  );
}
