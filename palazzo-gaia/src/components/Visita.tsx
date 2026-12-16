"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import type { Camera } from "@data/camere";
import { PIANI } from "@data/palazzo";
import { Foto } from "./Foto";
import { euro, prezzoDa } from "@/lib/prezzi";

const DERIVA = [
  { dx: "-1.6%", dy: "0.8%" },
  { dx: "1.2%", dy: "-1%" },
  { dx: "0.6%", dy: "1.4%" },
];
const DURATA = 5600;

type Props = {
  camera: Camera;
  modo?: "sovrapposta" | "pagina";
  onChiudi?: () => void;
};

/** La visita: si entra dalla porta e la camera si mostra in tre inquadrature che si dissolvono. */
export function Visita({ camera, modo = "sovrapposta", onChiudi }: Props) {
  const [attivo, setAttivo] = useState(0);
  const [uscente, setUscente] = useState<number | null>(null);
  const [auto, setAuto] = useState(true);
  const radice = useRef<HTMLDivElement>(null);
  const scena = useRef<HTMLDivElement>(null);
  const chiudiRef = useRef<HTMLButtonElement>(null);
  const barre = useRef<(HTMLElement | null)[]>([]);
  const piano = PIANI.find((p) => p.id === camera.piano)!;
  const sovrapposta = modo === "sovrapposta";

  const vaiA = useCallback(
    (i: number, manuale = true) => {
      if (manuale) setAuto(false);
      setAttivo((a) => {
        const n = (i + 3) % 3;
        if (n !== a) setUscente(a);
        return n;
      });
    },
    [],
  );

  // avanzamento automatico, finché non si tocca niente
  useEffect(() => {
    if (!auto) return;
    const ridotto = !document.documentElement.classList.contains("anima");
    if (ridotto) return;
    const t = window.setTimeout(() => vaiA(attivo + 1, false), DURATA);
    return () => window.clearTimeout(t);
  }, [attivo, auto, vaiA]);

  // barra di avanzamento sotto il provino attivo
  useEffect(() => {
    barre.current.forEach((b, i) => {
      if (!b) return;
      gsap.killTweensOf(b);
      if (i === attivo && auto) gsap.fromTo(b, { scaleX: 0 }, { scaleX: 1, duration: DURATA / 1000, ease: "sine.inOut" });
      else gsap.set(b, { scaleX: i === attivo ? 1 : 0 });
    });
  }, [attivo, auto]);

  useEffect(() => {
    if (uscente === null) return;
    const t = window.setTimeout(() => setUscente(null), 1200);
    return () => window.clearTimeout(t);
  }, [uscente]);

  const chiudi = useCallback(() => {
    if (!onChiudi) return;
    const el = radice.current;
    if (!el || !document.documentElement.classList.contains("anima")) return onChiudi();
    gsap.to(el, { clipPath: "inset(0% 50% 0% 50%)", duration: 0.55, ease: "power3.inOut", onComplete: onChiudi });
  }, [onChiudi]);

  // apertura: la porta si apre da una fessura al centro
  useEffect(() => {
    const el = radice.current;
    if (!el || !sovrapposta) return;
    chiudiRef.current?.focus({ preventScroll: true });
    if (!document.documentElement.classList.contains("anima")) return;
    const tl = gsap.timeline();
    tl.fromTo(el, { clipPath: "inset(0% 50% 0% 50%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.95, ease: "expo.inOut" });
    tl.fromTo(el.querySelectorAll("[data-entra]"), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.06, ease: "expo.out" }, 0.55);
    return () => {
      tl.kill();
    };
  }, [sovrapposta]);

  // tastiera: Esc chiude, frecce cambiano inquadratura, Tab resta nella finestra
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape" && sovrapposta) chiudi();
      if (e.key === "ArrowRight") vaiA(attivo + 1);
      if (e.key === "ArrowLeft") vaiA(attivo - 1);
      if (e.key === "Tab" && sovrapposta && radice.current) {
        const f = radice.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
        if (!f.length) return;
        const primo = f[0];
        const ultimo = f[f.length - 1];
        if (e.shiftKey && document.activeElement === primo) {
          e.preventDefault();
          ultimo.focus();
        } else if (!e.shiftKey && document.activeElement === ultimo) {
          e.preventDefault();
          primo.focus();
        }
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [attivo, chiudi, sovrapposta, vaiA]);

  // rotellina e trascinamento sulla scena
  useEffect(() => {
    const el = scena.current;
    if (!el) return;
    let bloccato = false;
    const ruota = (e: WheelEvent) => {
      if (!sovrapposta) return;
      e.preventDefault();
      if (bloccato || Math.abs(e.deltaY) + Math.abs(e.deltaX) < 12) return;
      bloccato = true;
      vaiA(attivo + (e.deltaY + e.deltaX > 0 ? 1 : -1));
      window.setTimeout(() => (bloccato = false), 900);
    };
    let x0: number | null = null;
    const giu = (e: PointerEvent) => (x0 = e.clientX);
    const su = (e: PointerEvent) => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 40) vaiA(attivo + (dx < 0 ? 1 : -1));
    };
    el.addEventListener("wheel", ruota, { passive: false });
    el.addEventListener("pointerdown", giu);
    el.addEventListener("pointerup", su);
    return () => {
      el.removeEventListener("wheel", ruota);
      el.removeEventListener("pointerdown", giu);
      el.removeEventListener("pointerup", su);
    };
  }, [attivo, sovrapposta, vaiA]);

  const titoloId = `visita-${camera.id}`;

  return (
    <div
      ref={radice}
      className={`visita ${sovrapposta ? "" : "visita--pagina"}`}
      role={sovrapposta ? "dialog" : undefined}
      aria-modal={sovrapposta ? true : undefined}
      aria-labelledby={titoloId}
      data-lenis-prevent
    >
      <div className="visita-scena" ref={scena} aria-roledescription="sequenza di foto" aria-label={`Tre inquadrature della camera ${camera.nome}`}>
        {camera.inquadrature.map((q, i) => (
          <div
            key={q.foto}
            className="quadro"
            data-attivo={i === attivo}
            data-uscente={i === uscente}
            style={{ "--dx": DERIVA[i].dx, "--dy": DERIVA[i].dy } as React.CSSProperties}
            aria-hidden={i !== attivo}
          >
            <Foto
              nome={q.foto}
              alt={`${camera.nome}, ${q.quadro.toLowerCase()}: ${q.dettaglio}`}
              sizes="(max-width: 900px) 100vw, 62vw"
              priorita={i === 0}
              style={{ position: "absolute", inset: 0 }}
            />
            <p className="quadro-didascalia">
              <b>
                {i + 1}/3 · {q.quadro}
              </b>
              <span>{q.dettaglio}</span>
            </p>
          </div>
        ))}
      </div>

      <div className="visita-info">
        {sovrapposta ? (
          <button ref={chiudiRef} type="button" className="visita-chiudi" onClick={chiudi} data-entra>
            ← Esci dalla camera <span className="solo-lettori">(Esc)</span>
          </button>
        ) : (
          <Link href="/" className="visita-chiudi" data-porte>
            ← Torna nel palazzo
          </Link>
        )}
        <p className="occhiello" data-entra style={{ marginTop: 18 }}>
          Camera {camera.id} · {piano.nome} · {camera.categoria}
        </p>
        <h2 id={titoloId} className="visita-nome corsivo" data-entra>
          {camera.nome}
        </h2>
        <p className="visita-segno" data-entra>
          {camera.segno}
        </p>
        <p className="visita-testo" data-entra>
          {camera.descrizione}
        </p>

        <div className="provini" role="tablist" aria-label="Inquadrature" data-entra>
          {camera.inquadrature.map((q, i) => (
            <button key={q.foto} type="button" role="tab" aria-selected={i === attivo} className="provino" onClick={() => vaiA(i)}>
              <Foto nome={q.foto} alt="" sizes="120px" />
              <span className="provino-barra">
                <i ref={(el) => void (barre.current[i] = el)} />
              </span>
              {q.quadro}
            </button>
          ))}
        </div>

        <dl className="scheda" data-entra>
          <div>
            <dt>Superficie</dt>
            <dd className="cifre">{camera.mq} m²</dd>
          </div>
          <div>
            <dt>Letto</dt>
            <dd>{camera.letto}</dd>
          </div>
          <div>
            <dt>Vista</dt>
            <dd>{camera.vista}</dd>
          </div>
          <div>
            <dt>Ospiti</dt>
            <dd>
              fino a {camera.capienza}
              {camera.culla ? " · culla gratuita" : ""}
            </dd>
          </div>
          <div>
            <dt>Incluso</dt>
            <dd>{camera.dotazioni.join(", ")}</dd>
          </div>
        </dl>

        <p className="visita-prezzo" data-entra>
          <strong className="cifre">da {euro(prezzoDa(camera))}</strong>
          <span>a notte per due, colazione inclusa</span>
        </p>
        <div data-entra>
          <Link href={`/prenota?camera=${camera.id}`} className="tasto tasto--verde" data-porte style={{ width: "100%" }}>
            Scegli le date per {camera.nome} <span className="freccia">→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
