"use client";

import { useEffect, useMemo, useState } from "react";
import { STUDIO } from "@data/studio";
import { giorniAgenda, slotDelGiorno, type Slot } from "@/lib/agenda";
import { hhmm, quando, quandoBreve } from "@/lib/tempo";
import { useStato } from "./Stato";
import { Calendario, Telefono } from "./Icone";

type Posto = Slot & { data: string };

/** I primi tre posti liberi veri per una prima visita, con chiunque dei dentisti. */
export function usePrimiPosti(n = 3) {
  const { ora, prenotazioni } = useStato();
  return useMemo(() => {
    if (!ora) return null;
    const lista: Posto[] = [];
    for (const data of giorniAgenda(ora)) {
      for (const s of slotDelGiorno("prima", "primo", data, prenotazioni, ora)) {
        lista.push({ ...s, data });
        if (lista.length === n) return lista;
      }
    }
    return lista;
  }, [ora, prenotazioni, n]);
}

/** I tre gettoni color burro dell'apertura: si toccano e si è già al passo dei dati. */
export function PostiLiberi() {
  const posti = usePrimiPosti();
  const { ora, apriCassetto } = useStato();
  return (
    <div className="posti" aria-live="polite">
      <p className="posti-titolo" id="posti-titolo">
        Primi posti liberi per una prima visita
      </p>
      {posti && ora ? (
        posti.length ? (
          <ul className="posti-lista" aria-labelledby="posti-titolo">
            {posti.map((p, i) => (
              <li key={`${p.data}-${p.inizio}-${p.persona}`} style={{ "--i": i } as React.CSSProperties}>
                <button
                  className="posto"
                  data-posto={`${p.data}-${p.inizio}`}
                  onClick={() => apriCassetto({ motivo: "prima", persona: p.persona, data: p.data, inizio: p.inizio })}
                  aria-label={`Prenota ${quandoBreve(p.data, p.inizio, ora.data)}`}
                >
                  <span className="posto-giorno">{quando(p.data, ora.data)}</span>
                  <span className="posto-ora">{hhmm(p.inizio)}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="posti-vuoto">Nei prossimi 21 giorni l&apos;agenda online è piena: chiamaci, un posto lo troviamo.</p>
        )
      ) : (
        <ul className="posti-lista" aria-hidden>
          {[0, 1, 2].map((i) => (
            <li key={i}>
              <span className="posto posto--attesa">
                <span className="posto-giorno">agenda</span>
                <span className="posto-ora">…</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Barra fissa in basso sul telefono. Compare solo quando il bottone dell'apertura è uscito
 * dallo schermo: così in ogni schermata c'è una sola azione principale.
 */
export function BarraMobile() {
  const { apriCassetto, prossimo, ora, cassetto } = useStato();
  const [serve, setServe] = useState(false);

  useEffect(() => {
    const el = document.getElementById("azione-apertura");
    if (!el) {
      const id = requestAnimationFrame(() => setServe(true));
      return () => cancelAnimationFrame(id);
    }
    const oss = new IntersectionObserver(([e]) => setServe(!e.isIntersecting && e.boundingClientRect.top < 0));
    oss.observe(el);
    return () => oss.disconnect();
  }, []);

  const testo = prossimo && ora ? `Prenota · ${quandoBreve(prossimo.data, prossimo.inizio, ora.data)}` : "Prenota la prima visita";
  return (
    <nav className="barra" aria-label="Azioni rapide" data-serve={serve && !cassetto.aperto ? "" : undefined} inert={!serve || cassetto.aperto}>
      <button
        className="btn barra-prenota"
        onClick={() => apriCassetto(prossimo ? { motivo: "prima", persona: prossimo.persona, data: prossimo.data, inizio: prossimo.inizio } : { motivo: "prima" })}
      >
        <Calendario size={20} />
        <span data-prossimo>{testo}</span>
      </button>
      <a className="barra-tel" href={`tel:${STUDIO.telefonoLink}`} aria-label={`Chiama lo studio, ${STUDIO.telefono}`}>
        <Telefono size={24} />
      </a>
    </nav>
  );
}

export function BottonePrenota({ className = "btn", testo = "Prenota la prima visita", motivo = "prima", persona: p, nota, icona = true }: { className?: string; testo?: string; motivo?: string; persona?: string; nota?: string; icona?: boolean }) {
  const { apriCassetto } = useStato();
  return (
    <button className={className} onClick={() => apriCassetto({ motivo, persona: p, nota })}>
      {icona && <Calendario size={20} />}
      {testo}
    </button>
  );
}
