"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { SALA } from "@data/sala";
import { Contesto, RULLI, type Azioni } from "./contesto";
import Foto, { Carica, misure } from "./Foto";
import Proiettore, { LUCE, scuoti } from "./Proiettore";
import Poltrone from "./Poltrone";
import Menu from "./Menu";
import LaSala from "./LaSala";
import Stasera from "./rulli/Stasera";
import Programma from "./rulli/Programma";
import Rassegne from "./rulli/Rassegne";
import Cineforum from "./rulli/Cineforum";
import Scuole from "./rulli/Scuole";
import Biglietti from "./rulli/Biglietti";

const Prenota = dynamic(() => import("./prenota/Prenota"), { ssr: false });

// Lo schermo nella foto della sala (misurato sui pixel di sala-*.png, 2752 × 1536).
const FOTO = { w: 2752, h: 1536, x0: 1100, x1: 1684, y0: 344, y1: 703 };
const FRONTE_Y = 1154; // dove inizia il ritaglio delle poltrone in primo piano

type Geo = ReturnType<typeof geometria>;
function geometria(vw: number, vh: number) {
  const mobile = vw < 760;
  // tablet in verticale: anche qui lo schermo riempie la banda, altrimenti il testo non ci sta
  const stretto = mobile || vw / vh < 1.2;
  const T = mobile
    ? { l: 0, t: 52, r: vw, b: vh - 88 }
    : { l: Math.round(vw * 0.03), t: Math.max(62, Math.round(vh * 0.085)), r: Math.round(vw * 0.97), b: vh - Math.max(104, Math.round(vh * 0.14)) };
  const ar = FOTO.w / FOTO.h;
  let W0 = vw, H0 = vw / ar;
  if (H0 < vh) {
    H0 = vh;
    W0 = vh * ar;
  }
  const ox = (vw - W0) / 2, oy = (vh - H0) / 2;
  const k = W0 / FOTO.w;
  const box = { x: ox + FOTO.x0 * k, y: oy + FOTO.y0 * k, w: (FOTO.x1 - FOTO.x0) * k, h: (FOTO.y1 - FOTO.y0) * k };
  // desktop: lo schermo tiene le sue proporzioni e ai lati restano tende e sala ("contain");
  // telefono: lo schermo riempie la banda tra testata e poltrone ("cover") e il resto va in nero.
  const c = stretto ? Math.max((T.r - T.l) / box.w, (T.b - T.t) / box.h) : Math.min((T.r - T.l) / box.w, (T.b - T.t) / box.h);
  const tw = stretto ? T.r - T.l : Math.round(box.w * c), th = stretto ? T.b - T.t : Math.round(box.h * c);
  const cx = (T.l + T.r) / 2, cy = (T.t + T.b) / 2;
  const F = { l: Math.round(cx - tw / 2), t: Math.round(cy - th / 2), r: Math.round(cx + tw / 2), b: Math.round(cy + th / 2) };
  return { vw, vh, mobile, stretto, T: F, tw, th, W0, H0, ox, oy, k, box, c };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export default function Sala() {
  const mondo = useRef<HTMLDivElement>(null);
  const accesa = useRef<HTMLDivElement>(null);
  const fronte = useRef<HTMLDivElement>(null);
  const schermo = useRef<HTMLDivElement>(null);
  const poltrone = useRef<HTMLDivElement>(null);
  const ui = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const cursore = useRef<HTMLDivElement>(null);
  const rulli = useRef<(HTMLElement | null)[]>([]);
  const cam = useRef({ p: 0 });
  const geo = useRef<Geo | null>(null);
  const occupato = useRef(true); // true durante intro e transizioni
  const attivoRef = useRef(0);

  const [attivo, setAttivo] = useState(0);
  const [menu, setMenu] = useState(false);
  const [sala, setSala] = useState(false);
  const [pronta, setPronta] = useState(false);
  const [prenota, setPrenota] = useState<{ proiezione?: string; modo: "biglietti" | "dieci" } | null>(null);
  const stato = useRef({ menu, sala, prenota });
  useEffect(() => {
    stato.current = { menu, sala, prenota };
    LUCE.fascio = !menu && !sala && !prenota && pronta && geo.current && !geo.current.mobile ? 1 : 0;
  }, [menu, sala, prenota, pronta]);

  // ---------- camera: dalla poltrona allo schermo
  const applica = useCallback(() => {
    const g = geo.current;
    if (!g || !mondo.current || !schermo.current) return;
    const e = cam.current.p;
    const s = Math.exp(Math.log(g.c) * e);
    const bcx = g.box.x + g.box.w / 2, bcy = g.box.y + g.box.h / 2;
    const tcx = (g.T.l + g.T.r) / 2, tcy = (g.T.t + g.T.b) / 2;
    const cx = lerp(bcx, tcx, e), cy = lerp(bcy, tcy, e);
    const X = cx - s * (bcx - g.ox), Y = cy - s * (bcy - g.oy);
    mondo.current.style.transform = `translate3d(${X}px,${Y}px,0) scale(${s})`;
    const kk = Math.min((s * g.box.w) / g.tw, (s * g.box.h) / g.th);
    schermo.current.style.transform = e >= 0.999 ? "none" : `translate3d(${cx - tcx}px,${cy - tcy}px,0) scale(${kk})`;
    LUCE.rect = [cx - (g.tw * kk) / 2, cy - (g.th * kk) / 2, cx + (g.tw * kk) / 2, cy + (g.th * kk) / 2];
    if (g.stretto) schermo.current.style.setProperty("--maschera", String(Math.pow(Math.max(0, (e - 0.6) / 0.4), 2)));
  }, []);

  const misura = useCallback(() => {
    const g = geometria(innerWidth, innerHeight);
    geo.current = g;
    const m = mondo.current!, sc = schermo.current!;
    m.style.width = `${g.W0}px`;
    m.style.height = `${g.H0}px`;
    if (fronte.current) {
      fronte.current.style.top = `${FRONTE_Y * g.k}px`;
      fronte.current.style.height = `${(FOTO.h - FRONTE_Y) * g.k}px`;
    }
    Object.assign(sc.style, { left: `${g.T.l}px`, top: `${g.T.t}px`, width: `${g.tw}px`, height: `${g.th}px` });
    document.documentElement.style.setProperty("--schermo-basso", `${g.vh - g.T.b}px`);
    applica();
  }, [applica]);

  // ---------- passaggio tra i rulli: otturatore verticale + tremolio del quadro
  const vai = useCallback((i: number) => {
    const da = attivoRef.current;
    if (occupato.current || i === da || i < 0 || i >= RULLI.length) return;
    const out = rulli.current[da], inn = rulli.current[i];
    if (!out || !inn) return;
    occupato.current = true;
    attivoRef.current = i;
    setAttivo(i);
    history.replaceState(null, "", `#${RULLI[i].id}`);
    scuoti(1.4);
    const dir = i > da ? 1 : -1;
    const ridotto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (ridotto) {
      gsap.set(out, { visibility: "hidden" });
      gsap.set(inn, { visibility: "visible", clipPath: "none", yPercent: 0 });
      occupato.current = false;
      return;
    }
    gsap
      .timeline({ onComplete: () => void (occupato.current = false) })
      .to(out, { clipPath: dir > 0 ? "inset(0% 0% 100% 0%)" : "inset(100% 0% 0% 0%)", yPercent: -3 * dir, duration: 0.5, ease: "otturatore" })
      .set(out, { visibility: "hidden" })
      .set(inn, { visibility: "visible", clipPath: dir > 0 ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)", yPercent: 5 * dir })
      .add(() => scuoti(1))
      .to(inn, { clipPath: "inset(0% 0% 0% 0%)", yPercent: 0, duration: 0.85, ease: "proiettore" })
      .to(inn, { keyframes: { x: [2, -1.5, 1, -0.5, 0] }, duration: 0.4, ease: "power1.inOut" }, "<")
      .fromTo(inn.querySelectorAll("[data-entra]"), { y: 26 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.05, ease: "power3.out", clearProps: "transform,opacity" }, "<0.15");
  }, []);

  const vaiId = useCallback(
    (id: string) => {
      const i = RULLI.findIndex((r) => r.id === id);
      if (i >= 0) vai(i);
    },
    [vai],
  );

  // ---------- la camera arretra: luci accese, si vede la sala
  const apriSala = useCallback(() => {
    if (stato.current.sala || occupato.current) return;
    occupato.current = true;
    setMenu(false);
    setSala(true);
    history.replaceState(null, "", "#sala");
    const r = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.01 : 1;
    gsap
      .timeline({ onComplete: () => void (occupato.current = false) })
      .to(LUCE, { proiezione: 0, duration: 0.3 * r, ease: "power2.out" })
      .to(schermo.current, { opacity: 0, duration: 0.45 * r, ease: "power2.in" }, 0)
      .to(poltrone.current, { yPercent: 100, duration: 0.6 * r, ease: "power3.in" }, 0)
      .to(ui.current, { opacity: 0, duration: 0.3 * r, ease: "power2.out" }, 0)
      .to(cam.current, { p: 0, duration: 1.2 * r, ease: "camera", onUpdate: applica }, 0.15 * r)
      .to(accesa.current, { opacity: 1, duration: 1.1 * r, ease: "power2.inOut" }, 0.45 * r);
  }, [applica]);

  const chiudiSala = useCallback(() => {
    if (!stato.current.sala) return;
    occupato.current = true;
    setSala(false);
    history.replaceState(null, "", `#${RULLI[attivoRef.current].id}`);
    const r = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.01 : 1;
    gsap.set(mondo.current, { x: 0, y: 0 });
    gsap
      .timeline({ onComplete: () => void (occupato.current = false) })
      .to(accesa.current, { opacity: 0, duration: 0.9 * r, ease: "power2.inOut" })
      .to(cam.current, { p: 1, duration: 1.15 * r, ease: "camera", onUpdate: applica }, 0.35 * r)
      .to(schermo.current, { opacity: 1, duration: 0.5 * r, ease: "power2.out" }, 1.0 * r)
      .to(LUCE, { proiezione: 1, duration: 0.4 * r, ease: "power2.out", onStart: () => scuoti(1.2) }, 1.0 * r)
      .to(poltrone.current, { yPercent: 0, duration: 0.8 * r, ease: "expo.out" }, 1.1 * r)
      .to(ui.current, { opacity: 1, duration: 0.5 * r, ease: "power2.out" }, 1.2 * r);
  }, [applica]);

  const apriBiglietti = useCallback((proiezione?: string, modo: "biglietti" | "dieci" = "biglietti") => {
    setMenu(false);
    setPrenota({ proiezione, modo });
  }, []);

  const scegliMenu = useCallback(
    (id: string) => {
      setMenu(false);
      if (id === "sala") return void setTimeout(apriSala, 350);
      if (id === "biglietti") return void apriBiglietti();
      if (stato.current.sala) {
        chiudiSala();
        const i = RULLI.findIndex((r) => r.id === id);
        setTimeout(() => vai(i), 1700);
        return;
      }
      setTimeout(() => vaiId(id), 420);
    },
    [apriSala, apriBiglietti, chiudiSala, vai, vaiId],
  );

  // ---------- montaggio: misure, intro, gesti
  useEffect(() => {
    gsap.registerPlugin(CustomEase);
    CustomEase.create("proiettore", "M0,0 C0.16,0.84 0.3,1 1,1");
    CustomEase.create("otturatore", "M0,0 C0.55,0 0.85,0.4 1,1");
    CustomEase.create("camera", "M0,0 C0.62,0 0.18,1 1,1");
    misura();
    addEventListener("resize", misura);

    // rullo di partenza dall'indirizzo (#programma…)
    const h = location.hash.slice(1);
    const iniziale = Math.max(0, RULLI.findIndex((r) => r.id === h));
    attivoRef.current = iniziale;
    requestAnimationFrame(() => setAttivo(iniziale));
    rulli.current.forEach((r, i) => r && gsap.set(r, { visibility: i === iniziale ? "visible" : "hidden" }));

    const ridotto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const visto = (() => {
      try {
        return localStorage.getItem("cinema-moderno-visto") === "1";
      } catch {
        return false;
      }
    })();
    const fine = () => {
      occupato.current = false;
      setPronta(true);
      try {
        localStorage.setItem("cinema-moderno-visto", "1");
      } catch {}
      if (h === "sala") apriSala();
    };

    let tl: gsap.core.Timeline | null = null;
    const parti = () => {
      if (ridotto) {
        gsap.set(accesa.current, { opacity: 0 });
        gsap.set([schermo.current, ui.current], { opacity: 1 });
        gsap.set(intro.current, { autoAlpha: 0 });
        cam.current.p = 1;
        LUCE.proiezione = 1;
        applica();
        fine();
        return;
      }
      const v = visto ? 0.35 : 0.6; // il film di stasera compare entro 1,5 s
      tl = gsap
        .timeline({ onComplete: fine })
        .to(accesa.current, { opacity: 0, duration: 1.3 * v, ease: "power2.inOut" }, 0.35 * v)
        .to(intro.current, { autoAlpha: 0, duration: 0.5, ease: "power2.in" }, 1.0 * v)
        .to(cam.current, { p: 1, duration: 1.25 * v, ease: "camera", onUpdate: applica }, 1.25 * v)
        .fromTo(schermo.current, { opacity: 0 }, { opacity: 1, duration: 0.55, ease: "power2.out" }, 2.0 * v)
        .to(LUCE, { proiezione: 1, duration: 0.5, ease: "power2.out", onStart: () => scuoti(1.5) }, 2.0 * v)
        .fromTo(schermo.current!.querySelectorAll(`[data-rullo="${iniziale}"] [data-entra]`), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.06, ease: "power3.out", clearProps: "transform,opacity" }, 2.15 * v)
        .fromTo(poltrone.current, { yPercent: 70 }, { yPercent: 0, duration: 0.9, ease: "expo.out" }, 2.1 * v)
        .fromTo(ui.current, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power2.out" }, 2.3 * v);
    };
    const salta = () => tl && tl.progress() < 1 && tl.timeScale(6);
    addEventListener("pointerdown", salta);
    addEventListener("keydown", salta);

    // aspetta le due foto della sala (massimo 2,5 s), poi spegne le luci
    const imgs = [...document.querySelectorAll<HTMLImageElement>(".mondo img")];
    Promise.race([Promise.all(imgs.map((i) => i.decode().catch(() => undefined))), new Promise((r) => setTimeout(r, 1200))]).then(parti);

    return () => {
      removeEventListener("resize", misura);
      removeEventListener("pointerdown", salta);
      removeEventListener("keydown", salta);
      tl?.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- rotellina, dita, tastiera: lo scroll fa avanzare il proiettore
  useEffect(() => {
    const bloccato = () => occupato.current || stato.current.menu || stato.current.sala || !!stato.current.prenota;
    const scorrevole = (t: EventTarget | null) => {
      let el = t as HTMLElement | null;
      while (el && el !== schermo.current) {
        if (el.hasAttribute?.("data-orizzontale")) return { orizzontale: true, el };
        const st = getComputedStyle(el);
        if ((st.overflowY === "auto" || st.overflowY === "scroll") && el.scrollHeight > el.clientHeight + 2) return { orizzontale: false, el };
        el = el.parentElement;
      }
      return null;
    };
    const aBordo = (el: HTMLElement, dir: number) => (dir > 0 ? el.scrollTop + el.clientHeight >= el.scrollHeight - 2 : el.scrollTop <= 1);

    let acc = 0, ultimo = 0, fresco = true;
    const ruota = (e: WheelEvent) => {
      const ora = performance.now();
      if (ora - ultimo > 240) {
        fresco = true;
        acc = 0;
      }
      ultimo = ora;
      if (bloccato() || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const s = scorrevole(e.target);
      if (s && !s.orizzontale && !aBordo(s.el, Math.sign(e.deltaY))) return;
      acc += e.deltaY;
      if (fresco && Math.abs(acc) > 40) {
        fresco = false;
        acc = 0;
        vai(attivoRef.current + (e.deltaY > 0 ? 1 : -1));
      }
    };

    let t0: { x: number; y: number; bordo: { su: boolean; giu: boolean }; oriz: boolean } | null = null;
    const giu = (e: TouchEvent) => {
      const s = scorrevole(e.target);
      t0 = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        oriz: !!s?.orizzontale,
        bordo: s && !s.orizzontale ? { su: aBordo(s.el, -1), giu: aBordo(s.el, 1) } : { su: true, giu: true },
      };
    };
    const su = (e: TouchEvent) => {
      if (!t0 || bloccato()) return;
      const dx = t0.x - e.changedTouches[0].clientX, dy = t0.y - e.changedTouches[0].clientY;
      const ok = Math.abs(dy) > 60 && Math.abs(dy) > Math.abs(dx) * 1.4 && !t0.oriz;
      if (ok && dy > 0 && t0.bordo.giu) vai(attivoRef.current + 1);
      if (ok && dy < 0 && t0.bordo.su) vai(attivoRef.current - 1);
      t0 = null;
    };

    const tasti = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (/INPUT|SELECT|TEXTAREA/.test(t.tagName) || t.closest(".prenota") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape") {
        if (stato.current.menu) setMenu(false);
        else if (stato.current.sala) chiudiSala();
        return;
      }
      if (stato.current.menu) return;
      const k = e.key.toLowerCase();
      if (k === "m") return void setMenu(true);
      if (k === "b") return void apriBiglietti();
      if (k === "5") return void apriSala();
      if (stato.current.sala) return;
      if (/^[1-4]$/.test(k)) return void vai(+k - 1);
      if (occupato.current) return;
      const dentroGriglia = t.closest("[data-orizzontale]");
      if (["ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && t === document.body)) {
        e.preventDefault();
        vai(attivoRef.current + 1);
      } else if (["ArrowUp", "PageUp"].includes(e.key) && !dentroGriglia) {
        e.preventDefault();
        vai(attivoRef.current - 1);
      }
    };

    // cursore e fascio del proiettore (solo puntatore fine)
    const fine = matchMedia("(pointer: fine)").matches;
    const qx = cursore.current && fine ? gsap.quickTo(cursore.current, "x", { duration: 0.25, ease: "power3.out" }) : null;
    const qy = cursore.current && fine ? gsap.quickTo(cursore.current, "y", { duration: 0.25, ease: "power3.out" }) : null;
    const muovi = (e: PointerEvent) => {
      LUCE.mouse = [e.clientX, e.clientY];
      qx?.(e.clientX);
      qy?.(e.clientY);
      const sopra = (e.target as HTMLElement).closest?.("button, a, input, select, label, [role=tab]");
      cursore.current?.classList.toggle("su", !!sopra);
      if (stato.current.sala && fronte.current && geo.current && !geo.current.mobile) {
        const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
        gsap.to(fronte.current, { x: -nx * 14, y: -ny * 6, duration: 0.8, ease: "power3.out", overwrite: "auto" });
        gsap.to(mondo.current, { x: -nx * 8, y: -ny * 4, duration: 1, ease: "power3.out", overwrite: "auto" });
      }
    };
    if (fine) document.documentElement.classList.add("cursore-sala");

    addEventListener("wheel", ruota, { passive: true });
    addEventListener("touchstart", giu, { passive: true });
    addEventListener("touchend", su, { passive: true });
    addEventListener("keydown", tasti);
    addEventListener("pointermove", muovi, { passive: true });
    return () => {
      removeEventListener("wheel", ruota);
      removeEventListener("touchstart", giu);
      removeEventListener("touchend", su);
      removeEventListener("keydown", tasti);
      removeEventListener("pointermove", muovi);
    };
  }, [vai, apriSala, chiudiSala, apriBiglietti]);

  const azioni: Azioni = useMemo(() => ({ vai: vaiId, apriBiglietti, apriSala, apriMenu: () => setMenu(true), attivo: RULLI[attivo].id }), [vaiId, apriBiglietti, apriSala, attivo]);
  const COMPONENTI = [Stasera, Programma, Rassegne, Cineforum, Scuole, Biglietti];
  const m = misure("sala-accesa");

  return (
    <Contesto.Provider value={azioni}>
      <main className={`cinema${sala ? " luci-accese" : ""}${pronta ? " pronta" : ""}`}>
        <div className="mondo" ref={mondo} aria-hidden>
          <Foto nome="sala-spenta" alt="" priorita sizes={`${Math.round((m.w / m.h) * 100)}vh`} className="strato" />
          <div className="strato accesa" ref={accesa}>
            <Foto nome="sala-accesa" alt="" priorita sizes={`${Math.round((m.w / m.h) * 100)}vh`} />
            <div className="fronte" ref={fronte}>
              <Foto nome="poltrone-fronte" alt="" sizes="100vw" />
            </div>
          </div>
        </div>

        <div className="intro" ref={intro}>
          <p className="intro-nome">Cinema Moderno</p>
          <p className="etichetta">
            {SALA.sottotitolo} dal {SALA.dal} · {SALA.indirizzo}, {SALA.citta} · si spengono le luci
          </p>
        </div>

        <div className="schermo" ref={schermo} style={{ opacity: 0 }}>
          {COMPONENTI.map((C, i) => (
            <section
              key={RULLI[i].id}
              id={RULLI[i].id}
              data-rullo={i}
              className={`rullo rullo-${RULLI[i].id}`}
              ref={(el) => void (rulli.current[i] = el)}
              inert={i !== attivo || sala || !!prenota}
              aria-label={RULLI[i].nome}
              style={i === 0 ? undefined : { visibility: "hidden" }}
            >
              <Carica.Provider value={i === attivo || (pronta && Math.abs(i - attivo) <= 1)}>
                <C />
              </Carica.Provider>
            </section>
          ))}
        </div>

        <Proiettore />

        <div className="poltrone-fila" ref={poltrone} aria-hidden>
          <Poltrone />
        </div>

        <div className="interfaccia" ref={ui} style={{ opacity: 0 }} inert={sala || !!prenota}>
          <a className="marchio" href="#stasera" onClick={(e) => (e.preventDefault(), vai(0))}>
            <span className="marchio-nome">Cinema Moderno</span>
            <span className="marchio-sotto">Sala d&apos;essai · Alessandria</span>
          </a>
          <p className="contatore" aria-live="polite">
            <span>Rullo {String(attivo + 1).padStart(2, "0")}</span>
            <span className="contatore-barra" aria-hidden>
              {RULLI.map((r, i) => (
                <i key={r.id} className={i === attivo ? "su" : ""} />
              ))}
            </span>
            <span>{RULLI[attivo].nome}</span>
          </p>
          <a className="uscita" href="https://infoapex.eu" target="_blank" rel="noopener" title="Demo realizzata da Apex Media. Attività non reale.">
            <span className="uscita-luce" aria-hidden />
            Demo · Apex Media
          </a>
          <div className="frecce-rullo">
            <button onClick={() => vai(attivo - 1)} disabled={attivo === 0} aria-label="Rullo precedente">
              ↑
            </button>
            <button onClick={() => vai(attivo + 1)} disabled={attivo === RULLI.length - 1} aria-label="Rullo successivo">
              ↓
            </button>
          </div>
          <div className="matrice-biglietto">
            <button className="mb-programma" onClick={() => setMenu(true)} aria-haspopup="dialog">
              <span>Programma di sala</span>
              <kbd>M</kbd>
            </button>
            <button className="mb-biglietti" onClick={() => apriBiglietti()}>
              <span>Biglietti</span>
              <kbd>B</kbd>
            </button>
          </div>
        </div>

        <LaSala aperta={sala} chiudi={chiudiSala} biglietti={() => apriBiglietti()} />
        <Menu aperto={menu} chiudi={() => setMenu(false)} scegli={scegliMenu} />
        {prenota && <Prenota proiezione={prenota.proiezione} modo={prenota.modo} chiudi={() => setPrenota(null)} />}
        <div className="cursore" ref={cursore} aria-hidden />
        <noscript>
          <style>{`.schermo,.interfaccia{opacity:1!important}.rullo{visibility:visible!important;position:relative!important}.intro{display:none}`}</style>
        </noscript>
      </main>
    </Contesto.Provider>
  );
}
