"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { filmDa } from "@data/film";
import { ETICHETTA } from "@data/programma";
import { programma } from "@/lib/programma";
import { nomeGiorno, nomeMese, oggiRoma } from "@/lib/tempo";
import { useAdesso, useCinema, useMontato } from "../contesto";
import { trascina } from "../Proiettore";

export default function Programma() {
  const { apriBiglietti } = useCinema();
  const montato = useMontato();
  const striscia = useRef<HTMLDivElement>(null);
  const finestra = useRef<HTMLDivElement>(null);
  const drag = useRef<Draggable | null>(null);
  const adesso = useAdesso();

  useEffect(() => {
    if (!montato || !striscia.current) return;
    gsap.registerPlugin(Draggable, InertiaPlugin);
    const el = striscia.current;
    let ultimoX = 0;
    const d = Draggable.create(el, {
      type: "x",
      bounds: finestra.current!,
      inertia: true,
      edgeResistance: 0.85,
      dragClickables: false,
      allowContextMenu: true,
      zIndexBoost: false,
      onPress() {
        ultimoX = this.x;
      },
      onDrag() {
        const v = Math.abs(this.x - ultimoX);
        ultimoX = this.x;
        trascina(v / 60);
        gsap.to(el, { skewX: gsap.utils.clamp(-6, 6, (this.getDirection("x") === "left" ? 1 : -1) * v * 0.12), duration: 0.3, ease: "power3.out", overwrite: "auto" });
      },
      onThrowUpdate() {
        trascina(0.05);
      },
      onRelease() {
        gsap.to(el, { skewX: 0, duration: 0.6, ease: "elastic.out(1, 0.6)" });
      },
      onThrowComplete() {
        gsap.to(el, { skewX: 0, duration: 0.5, ease: "power3.out" });
      },
    })[0];
    drag.current = d;
    return () => void d.kill();
  }, [montato]);

  const sposta = (dir: number) => {
    const d = drag.current, el = striscia.current;
    if (!d || !el) return;
    const fotogramma = el.querySelector<HTMLElement>(".fotogramma")!.offsetWidth;
    d.update(true);
    const x = gsap.utils.clamp(d.minX, d.maxX, d.x - dir * fotogramma * 2);
    trascina(0.8);
    gsap.to(el, { x, duration: 0.9, ease: "expo.out", onUpdate: () => d.update() });
  };

  const giorni = montato ? programma() : [];
  const oggi = montato ? oggiRoma() : null;

  return (
    <div className="rullo-dentro programma">
      <header className="programma-testa">
        <h2 className="titolo-l" data-entra>
          Programma
        </h2>
        <p className="etichetta" data-entra>
          Quattordici giorni, un fotogramma per giorno. Trascina la pellicola o usa le frecce, tocca un orario per il posto.
        </p>
        <div className="frecce" data-entra>
          <button className="freccia" onClick={() => sposta(-1)} aria-label="Giorni precedenti">
            ←
          </button>
          <button className="freccia" onClick={() => sposta(1)} aria-label="Giorni successivi">
            →
          </button>
        </div>
      </header>
      <div className="pellicola-finestra" ref={finestra} data-entra data-orizzontale>
        <div className="pellicola" ref={striscia}>
          {giorni.map((g, i) => (
            <section className={`fotogramma${g.giorno.dow === 0 || g.giorno.dow === 6 ? " festivo" : ""}`} key={g.giorno.iso} aria-label={`${nomeGiorno(g.giorno)} ${g.giorno.d} ${nomeMese(g.giorno)}`}>
              <div className="foto-numero">
                <span>{String(i + 1).padStart(2, "0")}</span>
                <span>{g.giorno.iso === oggi?.iso ? "Oggi" : i === 1 ? "Domani" : ""}</span>
              </div>
              <h3 className="giorno">
                <span>{nomeGiorno(g.giorno)}</span>
                <strong>{g.giorno.d}</strong>
                <span>{nomeMese(g.giorno)}</span>
              </h3>
              {g.nota && <p className="nota">{g.nota}</p>}
              <ul>
                {g.spettacoli.map((s) => {
                  const f = filmDa(s.film);
                  const passato = s.inizio < adesso;
                  return (
                    <li key={s.id}>
                      <button className="spettacolo" onClick={() => apriBiglietti(s.id)} disabled={passato}>
                        <span className="ora">{s.ora}</span>
                        <span className="sp-titolo">{f.titolo}</span>
                        <span className="sp-tipo">{passato ? "Iniziato" : ETICHETTA[s.tipo]}</span>
                      </button>
                    </li>
                  );
                })}
                {(g.giorno.dow === 2 || g.giorno.dow === 4) && (
                  <li className="matinee">
                    <span className="ora">09:30</span> Matinée per le scuole
                  </li>
                )}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
