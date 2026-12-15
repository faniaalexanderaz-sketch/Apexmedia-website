"use client";

import { useEffect, useRef, useState } from "react";
import { DEFAULT_GIORNO, DEFAULT_NOTTE, MENU } from "@data/menu";
import { TESTI } from "@data/testi";
import { useModo } from "@/lib/modo";
import { D } from "./Doppio";

const euro = (n: number) => n.toLocaleString("it-IT", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " €";

export function Menu() {
  const modo = useModo();
  // null = la scheda giusta per la modalità (Colazione di giorno, Cocktail di notte)
  const [scelta, setScelta] = useState<string | null>(null);
  const attiva = scelta ?? (modo === "notte" ? DEFAULT_NOTTE : DEFAULT_GIORNO);
  const schede = useRef<(HTMLButtonElement | null)[]>([]);

  // cambiando modalità il menu torna su quello "in evidenza"
  useEffect(() => {
    const f = () => setScelta(null);
    window.addEventListener("vetro:modo", f);
    return () => window.removeEventListener("vetro:modo", f);
  }, []);

  // sul telefono le schede scorrono di lato: quella attiva deve stare in vista
  useEffect(() => {
    const el = schede.current[MENU.findIndex((x) => x.id === attiva)];
    const fila = el?.parentElement;
    if (el && fila && fila.scrollWidth > fila.clientWidth) fila.scrollTo({ left: el.offsetLeft - fila.offsetLeft - 16 });
  }, [attiva]);

  const scheda = MENU.find((m) => m.id === attiva)!;

  const tasti = (e: React.KeyboardEvent, i: number) => {
    let j = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % MENU.length;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i - 1 + MENU.length) % MENU.length;
    if (e.key === "Home") j = 0;
    if (e.key === "End") j = MENU.length - 1;
    if (j < 0) return;
    e.preventDefault();
    setScelta(MENU[j].id);
    schede.current[j]?.focus();
  };

  return (
    <section className="menu sezione" id="menu" aria-labelledby="menu-titolo">
      <div className="menu-lato">
        <p className="occhiello"><D v={TESTI.menu.occhiello} /></p>
        <h2 id="menu-titolo" className="titolo titolo-sezione" data-righe>
          <D v={TESTI.menu.titolo} />
        </h2>
        <div className="menu-schede" role="tablist" aria-label="Parti del menu" aria-orientation="vertical">
          {MENU.map((m, i) => (
            <button
              key={m.id}
              ref={(el) => {
                schede.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${m.id}`}
              aria-selected={m.id === attiva}
              aria-controls="menu-foglio"
              tabIndex={m.id === attiva ? 0 : -1}
              className="menu-scheda"
              onClick={() => setScelta(m.id)}
              onKeyDown={(e) => tasti(e, i)}
            >
              {m.nome}
            </button>
          ))}
        </div>
      </div>

      <div className="menu-foglio" id="menu-foglio" role="tabpanel" aria-labelledby={`tab-${scheda.id}`} key={scheda.id}>
        <div className="menu-foglio-testa">
          <h3 className="menu-foglio-titolo titolo">{scheda.nome}</h3>
          <p className="menu-quando">{scheda.quando}</p>
        </div>
        <ul className="menu-voci">
          {scheda.voci.map((v) => (
            <li key={v.nome} className={`voce${v.firma ? " firma" : ""}`}>
              <div className="voce-riga">
                <span className="voce-nome">
                  {v.nome}
                  {v.firma && <span className="voce-firma">della casa</span>}
                </span>
                <span className="voce-puntini" aria-hidden="true" />
                <span className="voce-prezzo">{euro(v.prezzo)}</span>
              </div>
              {v.nota && <p className="voce-nota">{v.nota}</p>}
            </li>
          ))}
        </ul>
        {scheda.piede && <p className="menu-piede">{scheda.piede}</p>}
      </div>
    </section>
  );
}
