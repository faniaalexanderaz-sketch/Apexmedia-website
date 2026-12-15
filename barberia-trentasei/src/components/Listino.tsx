"use client";

import { PRODOTTI, REGOLE } from "@data/locale";
import { SERVIZI } from "@data/servizi";
import { caricaGsap, movimentoRidotto } from "@/lib/gsap";
import { Freccia, Titolo } from "./Grafica";
import { useStato } from "./Stato";

export function Listino() {
  const { apri } = useStato();

  // Micro-interazione: il cartellino del prezzo "dondola" come appeso a un chiodo.
  const dondola = (e: React.PointerEvent<HTMLButtonElement> | React.FocusEvent<HTMLButtonElement>) => {
    if (movimentoRidotto()) return;
    const prezzo = e.currentTarget.querySelector(".voce-prezzo");
    if (!prezzo) return;
    caricaGsap().then(({ gsap }) => {
      gsap.fromTo(prezzo, { rotation: -9, transformOrigin: "50% 0%" }, { rotation: 0, duration: 1.1, ease: "elastic.out(1.2, 0.3)", overwrite: true });
    });
  };

  return (
    <section className="listino sezione" id="servizi" aria-labelledby="listino-titolo">
      <div className="listino-testa">
        <p className="occhiello">Servizi e prezzi</p>
        <Titolo id="listino-titolo" righe={["Sei voci,", "nessun", "asterisco."]} />
        <p className="listino-intro">Tocca una voce e la prenotazione parte con quel servizio già scelto. Puoi aggiungerne un altro dopo.</p>
      </div>

      <div className="cartello">
        <span className="vite vite-1" aria-hidden="true" />
        <span className="vite vite-2" aria-hidden="true" />
        <span className="vite vite-3" aria-hidden="true" />
        <span className="vite vite-4" aria-hidden="true" />
        <p className="cartello-insegna" aria-hidden="true">
          Listino
        </p>
        <ul className="voci">
          {SERVIZI.map((s) => (
            <li key={s.id}>
              <button type="button" className="voce" onClick={() => apri({ servizio: s.id })} onPointerEnter={dondola} onFocus={dondola}>
                <span className="voce-nome">
                  {s.nome}
                  <span className="voce-dettaglio">{s.dettaglio}</span>
                </span>
                <span className="voce-puntini" aria-hidden="true" />
                <span className="voce-durata">{s.durata} min</span>
                <span className="voce-prezzo">{s.prezzo} €</span>
                <span className="voce-prenota" aria-hidden="true">
                  <Freccia />
                </span>
                <span className="sr-only">, prenota</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="cartello-piede">Prezzi finali, si paga anche con la carta.</p>
      </div>

      <div className="listino-regole">
        <div>
          <h3 className="mini-titolo">Regole di bottega</h3>
          <ul className="regole">
            {REGOLE.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mini-titolo">Cosa usiamo</h3>
          <ul className="prodotti">
            {PRODOTTI.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
