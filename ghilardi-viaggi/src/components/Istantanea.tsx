"use client";
/* Una pagina sola, a misura di progetto, su carta piatta: serve a scripts/istantanee.cjs per fotografare
   le pagine che la scena 3D usa come trama mentre i fogli volano. Parametri: p (0–17), f (d|m), v (viaggio), t (1 = timbri). */
import { useEffect, useState } from "react";
import { PAGINE } from "@data/pagine";
import { VIAGGI } from "@data/viaggi";
import { MISURE, posDiPagina, type Formato } from "@/lib/misure";
import { usaLibro } from "@/lib/libro";
import { usaArchivio } from "@/lib/archivio";
import { Foglio } from "./Foglio";
import { CONTENUTI } from "./pagine";

export function Istantanea() {
  const [stato, setStato] = useState<{ p: number; f: Formato } | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const p = Math.max(0, Math.min(PAGINE.length - 1, Number(q.get("p") ?? 0)));
    const f: Formato = q.get("f") === "m" ? "m" : "d";
    const v = q.get("v");
    const sel = { ...usaLibro.getState().sel };
    const scelto = VIAGGI.find((x) => x.slug === v);
    if (scelto) sel[scelto.gruppo] = scelto.slug;
    const modo = f === "d" ? "doppia" : "singola";
    usaLibro.setState({ pronto: true, fase: "aperto", statico: true, treD: false, formato: f, modo, pos: posDiPagina(modo, p), sel });
    usaArchivio.setState({ timbrati: q.get("t") === "1" ? VIAGGI.map((x) => x.slug) : [], audio: false });
    document.documentElement.style.background = "#efebe2";
    // pagina di servizio: legge l'indirizzo una volta e prepara lo stato del libro
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStato({ p, f });
  }, []);
  if (!stato) return null;
  const [w, h] = MISURE[stato.f].px;
  const C = CONTENUTI[PAGINE[stato.p].id];
  return (
    <div className="app aperto piatta istantanea" style={{ position: "fixed", left: 0, top: 0, width: w, height: h }}>
      <div className="pagine" style={{ visibility: "visible" }}>
        <Foglio i={stato.p} rett={{ x: 0, y: 0, w, h }} bordo="dx">
          <C />
        </Foglio>
      </div>
    </div>
  );
}
