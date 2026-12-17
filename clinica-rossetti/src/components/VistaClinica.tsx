"use client";

import { useEffect, useRef, useState } from "react";
import { CLINICA, ORARI, SALE } from "@data/clinica";
import { gsap, motoRidotto } from "@/lib/moto";
import { Foto } from "./Foto";
import { useEntrata } from "./useEntrata";

export function VistaClinica() {
  const [attiva, setAttiva] = useState(0);
  const [viste, setViste] = useState<number[]>([0]);
  const cornice = useRef<HTMLDivElement>(null);
  const radice = useEntrata<HTMLElement>();

  const scegli = (i: number) => {
    if (i === attiva) return;
    setViste((v) => (v.includes(i) ? v : [...v, i]));
    setAttiva(i);
  };

  // La nuova fotografia scende come una tenda sopra la precedente.
  useEffect(() => {
    const nuova = cornice.current?.querySelector<HTMLElement>(`[data-foto="${attiva}"]`);
    if (!nuova || motoRidotto()) return;
    const t = gsap.fromTo(nuova, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.8, ease: "tenda", clearProps: "clipPath" });
    return () => {
      t.kill();
    };
  }, [attiva]);

  return (
    <section className="vista clinica" id="clinica" ref={radice} aria-labelledby="titolo-clinica">
      <div className="clinica-testo">
        <p className="occhiello">La clinica</p>
        <h2 className="t-h2" id="titolo-clinica" tabIndex={-1} data-entra="righe">
          Sei ambienti su 420 m², tutti al piano terra.
        </h2>
        <div className="sale" role="tablist" aria-label="Ambienti della clinica" aria-orientation="vertical">
          {SALE.map((s, i) => (
            <div className="sala" key={s.id} data-attiva={attiva === i}>
              <button type="button" role="tab" id={`sala-${s.id}`} aria-selected={attiva === i} aria-controls={`pannello-${s.id}`} onClick={() => scegli(i)} onMouseEnter={() => scegli(i)} onFocus={() => scegli(i)}>
                {s.nome}
              </button>
              <div className="sala-corpo" role="tabpanel" id={`pannello-${s.id}`} aria-labelledby={`sala-${s.id}`} hidden={attiva !== i}>
                <p>{s.fatto}</p>
                <ul>
                  {s.dettagli.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="clinica-lato">
        <div className="clinica-cornice" ref={cornice} data-entra="tenda">
          {SALE.map((s, i) =>
            viste.includes(i) ? (
              <div key={s.id} className="clinica-foto" data-foto={i} style={{ zIndex: attiva === i ? 2 : viste.indexOf(i) === viste.length - 1 ? 1 : 0 }} aria-hidden={attiva !== i}>
                <Foto nome={s.foto} alt={`${s.nome} della clinica.`} sizes="(max-width: 820px) 100vw, 55vw" />
              </div>
            ) : null,
          )}
        </div>
        <div className="clinica-dati">
          <div>
            <h3 className="gruppo-titolo">Orari</h3>
            <dl className="orari">
              {ORARI.map((o) => (
                <div key={o.giorni}>
                  <dt>{o.giorni}</dt>
                  <dd>{o.orari}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h3 className="gruppo-titolo">Indirizzo e contatti</h3>
            <address>
              {CLINICA.via}, {CLINICA.cap} {CLINICA.citta}
              <br />
              Accettazione <a href={`tel:${CLINICA.telefonoLink}`}>{CLINICA.telefono}</a>
              <br />
              Pronto soccorso <a href={`tel:${CLINICA.prontoSoccorsoLink}`}>{CLINICA.prontoSoccorso}</a>
            </address>
            <p className="t-micro">{CLINICA.parcheggio} I numeri di telefono sono dimostrativi.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
