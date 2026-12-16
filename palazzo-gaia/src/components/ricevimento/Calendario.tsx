"use client";

import { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { CAMERE } from "@data/camere";
import { aggiungi, aISO, daISO, giornoBreve, nomeMese, type ISO } from "@/lib/date";
import { entra, euro, fieraDi, prezzoNotte, tipoNotte, type Ospiti } from "@/lib/prezzi";
import { notteLibera, type Occupazione } from "@/lib/disponibilita";

type Props = {
  mese: ISO; // primo giorno del primo mese visibile
  setMese: (m: ISO) => void;
  arrivo: ISO | null;
  partenza: ISO | null;
  scegli: (d: ISO) => void;
  ospiti: Ospiti;
  occupate: Occupazione[];
  oggi: ISO;
  limite: ISO;
};

const meseDopo = (m: ISO, n = 1) => {
  const d = daISO(m);
  d.setUTCMonth(d.getUTCMonth() + n, 1);
  return aISO(d);
};

/** Il prezzo più basso di quella notte tra le camere libere che vanno bene per gli ospiti. */
export const minimoDellaNotte = (notte: ISO, ospiti: Ospiti, occupate: Occupazione[]) => {
  let min = Infinity;
  for (const c of CAMERE) {
    if (!entra(c, ospiti) || !notteLibera(c.id, notte, occupate)) continue;
    min = Math.min(min, prezzoNotte(c, notte, ospiti));
  }
  return Number.isFinite(min) ? min : null;
};

function Mese({ mese, ...p }: Omit<Props, "setMese"> & { mese: ISO }) {
  const d = daISO(mese);
  const anno = d.getUTCFullYear();
  const m = d.getUTCMonth();
  const giorni = new Date(Date.UTC(anno, m + 1, 0)).getUTCDate();
  const vuote = (d.getUTCDay() + 6) % 7; // settimana da lunedì
  const griglia = useRef<HTMLDivElement>(null);

  const celle = useMemo(
    () =>
      Array.from({ length: giorni }, (_, i) => {
        const data = aISO(new Date(Date.UTC(anno, m, i + 1)));
        const fuori = data < p.oggi || data > p.limite;
        const prezzo = fuori ? null : minimoDellaNotte(data, p.ospiti, p.occupate);
        return { data, n: i + 1, fuori, prezzo, tipo: tipoNotte(data), fiera: fieraDi(data) };
      }),
    [anno, m, giorni, p.oggi, p.limite, p.ospiti, p.occupate],
  );

  // prezzi che compaiono a cascata quando cambia il mese
  useEffect(() => {
    if (!griglia.current || !document.documentElement.classList.contains("anima")) return;
    const el = griglia.current.querySelectorAll(".cella");
    gsap.fromTo(el, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.55, stagger: 0.012, ease: "expo.out" });
  }, [mese, p.ospiti]);

  return (
    <div>
      <div className="calendario-testa">
        <h3 className="mese">
          {nomeMese(m)}
          <em>{anno}</em>
        </h3>
      </div>
      <div className="griglia" ref={griglia} role="group" aria-label={`${nomeMese(m)} ${anno}`}>
        {[1, 2, 3, 4, 5, 6, 0].map((g) => (
          <span key={g} className="griglia-giorno" aria-hidden>
            {giornoBreve(g)}
          </span>
        ))}
        {Array.from({ length: vuote }, (_, i) => (
          <span key={`v${i}`} className="cella-vuota" aria-hidden />
        ))}
        {celle.map((c) => {
          const estremo = c.data === p.arrivo || c.data === p.partenza;
          const dentro = !!p.arrivo && !!p.partenza && c.data > p.arrivo && c.data < p.partenza;
          // la partenza può cadere anche in una notte piena: conta la notte prima
          const comePartenza = !!p.arrivo && !p.partenza && c.data > p.arrivo && c.data <= aggiungi(p.arrivo, 14);
          const pieno = c.prezzo === null && !c.fuori;
          const disabilitato = c.fuori || (pieno && !comePartenza);
          const etichetta = [
            `${c.n} ${nomeMese(m)}`,
            c.fuori ? "non prenotabile" : pieno ? "tutto esaurito" : `da ${c.prezzo} euro a notte`,
            c.fiera ? `weekend di fiera: ${c.fiera.nome}` : "",
            c.data === p.arrivo ? "arrivo" : c.data === p.partenza ? "partenza" : "",
          ]
            .filter(Boolean)
            .join(", ");
          return (
            <button
              key={c.data}
              type="button"
              className="cella"
              disabled={disabilitato}
              data-tipo={c.tipo}
              data-pieno={pieno}
              data-estremo={estremo}
              data-dentro={dentro}
              aria-pressed={estremo}
              aria-label={etichetta}
              onClick={() => p.scegli(c.data)}
            >
              <span className="cella-n">{c.n}</span>
              <span className="cella-p">{c.fuori ? "" : pieno ? "pieno" : euro(c.prezzo!)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Calendario(p: Props) {
  const primo = p.oggi.slice(0, 8) + "01";
  const ultimo = p.limite.slice(0, 8) + "01";
  return (
    <div>
      <div className="calendario-frecce">
        <button type="button" className="freccia-cal" aria-label="Mese precedente" disabled={p.mese <= primo} onClick={() => p.setMese(meseDopo(p.mese, -1))}>
          ←
        </button>
        <button type="button" className="freccia-cal" aria-label="Mese successivo" disabled={p.mese >= ultimo} onClick={() => p.setMese(meseDopo(p.mese, 1))}>
          →
        </button>
      </div>
      <div className="calendari">
        <Mese {...p} mese={p.mese} />
        <Mese {...p} mese={meseDopo(p.mese)} />
      </div>
      <p className="legenda">
        <span className="l-weekend">Venerdì, sabato e prefestivi costano di più</span>
        <span className="l-fiera">Weekend di fiera: minimo 2 notti</span>
        <span className="l-pieno">Tutto esaurito</span>
      </p>
    </div>
  );
}
