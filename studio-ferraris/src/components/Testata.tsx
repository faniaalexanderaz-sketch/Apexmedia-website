"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { INDICE } from "@data/studio";
import { BadgeApex } from "./BadgeApex";
import { Freccia } from "./Freccia";

const PAGINE: Record<string, number> = { "/quanto-costa": 4, "/prima-consulenza": 6 };

/** Indice ridotto fisso (computer), testata e barra di prenotazione (telefono). */
export function Testata() {
  const pathname = usePathname();
  const home = pathname === "/";
  const [attivo, setAttivo] = useState<number>(PAGINE[pathname] ?? 0);
  const [visibile, setVisibile] = useState(!home);
  const [menu, setMenu] = useState(false);
  const lista = useRef<HTMLOListElement>(null);
  const barra = useRef<HTMLSpanElement>(null);
  const nastro = useRef<HTMLSpanElement>(null);
  const nastroMobile = useRef<HTMLSpanElement>(null);
  const apriMenu = useRef<HTMLButtonElement>(null);
  const chiudiMenu = useRef<HTMLButtonElement>(null);
  const precedente = useRef(attivo);

  // Quale articolo si sta leggendo, e se il frontespizio è ancora in vista.
  useEffect(() => {
    if (!home) {
      setAttivo(PAGINE[pathname] ?? 0);
      setVisibile(true);
      return;
    }
    let pending = false;
    const misura = () => {
      pending = false;
      const linea = window.innerHeight * 0.4;
      let n = 0;
      for (const a of INDICE) {
        const el = document.getElementById(a.id);
        if (el && el.getBoundingClientRect().top < linea) n = a.n;
      }
      setAttivo(n);
      const indice = document.querySelector(".frontespizio");
      setVisibile(indice ? indice.getBoundingClientRect().bottom < window.innerHeight * 0.35 : true);
    };
    const onScroll = () => {
      if (!pending) {
        pending = true;
        requestAnimationFrame(misura);
      }
    };
    misura();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [home, pathname]);

  // La barra scivola sull'articolo attivo; le cifre scorrono come un contatore.
  useEffect(() => {
    const anima = document.documentElement.classList.contains("anima");
    const d = anima ? 1 : 0;
    const voce = lista.current?.querySelector<HTMLElement>(`[data-n="${attivo}"]`);
    if (barra.current) {
      if (voce) {
        gsap.to(barra.current, { y: voce.offsetTop, height: voce.offsetHeight, opacity: 1, duration: 0.5 * d, ease: "power3.out" });
      } else {
        gsap.to(barra.current, { opacity: 0, duration: 0.3 * d });
      }
    }
    for (const n of [nastro.current, nastroMobile.current]) {
      if (!n) continue;
      const da = precedente.current;
      gsap.fromTo(
        n,
        { yPercent: (-100 * da) / 7 },
        { yPercent: (-100 * attivo) / 7, duration: 0.6 * d, ease: "power3.out" },
      );
    }
    precedente.current = attivo;
  }, [attivo]);

  // Menu indice sul telefono: Esc chiude, il fuoco torna al bottone.
  const chiudi = useCallback(() => {
    setMenu(false);
    apriMenu.current?.focus();
  }, []);
  useEffect(() => {
    if (!menu) return;
    chiudiMenu.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && chiudi();
    const nav = () => setMenu(false);
    document.addEventListener("keydown", esc);
    window.addEventListener("fb:navigato", nav);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      window.removeEventListener("fb:navigato", nav);
      document.body.style.overflow = "";
    };
  }, [menu, chiudi]);

  const href = (id: string) => (home ? `#${id}` : `/#${id}`);
  const prenota = home || pathname === "/prima-consulenza" ? "#art-6" : "/prima-consulenza";
  const titoloAttivo = INDICE.find((a) => a.n === attivo)?.titolo ?? "Indice";
  const cifre = (
    <>
      {[0, 1, 2, 3, 4, 5, 6].map((c) => (
        <span key={c}>{c === 0 ? "–" : c}</span>
      ))}
    </>
  );

  return (
    <>
      <header className={`testata ${visibile ? "visibile" : ""}`}>
        <nav className={`indicefisso ${visibile ? "visibile" : ""}`} aria-label="Indice dello studio">
          <a className="indicefisso__marchio" href={home ? "#top" : "/"}>
            Ferraris
            <br />
            &amp; Bianchi
          </a>
          <p className="indicefisso__corrente" aria-hidden="true">
            <span className="sc">Art.</span>
            <span className="contatore num" style={{ fontSize: "1.05rem" }}>
              <span className="contatore__nastro" ref={nastro}>
                {cifre}
              </span>
            </span>
          </p>
          <div style={{ position: "relative" }}>
          <span className="indicefisso__barra" ref={barra} aria-hidden="true" style={{ opacity: 0 }} />
          <ol className="indicefisso__lista" ref={lista}>
            {INDICE.map((a) => (
              <li key={a.id} data-n={a.n}>
                <a href={href(a.id)} aria-current={attivo === a.n ? "true" : undefined}>
                  <span className="num">{a.n}</span>
                  {a.titolo}
                </a>
              </li>
            ))}
          </ol>
          </div>
          {pathname !== "/prima-consulenza" && (
            <a className="riquadro testata__prenota" href={prenota}>
              Prenota · 60 € <Freccia />
            </a>
          )}
        </nav>

        <div className="testata__mobile">
          <a className="testata__marchio" href={home ? "#top" : "/"}>
            Ferraris &amp; Bianchi
          </a>
          <button
            ref={apriMenu}
            className="testata__indice"
            aria-expanded={menu}
            aria-controls="menu-indice"
            onClick={() => setMenu(true)}
          >
            <span className="sc">Art.</span>
            <span className="contatore num" aria-hidden="true">
              <span className="contatore__nastro" ref={nastroMobile}>
                {cifre}
              </span>
            </span>
            <span className="sr">{titoloAttivo}, </span>
            <span style={{ borderLeft: "1px solid var(--filetto)", paddingLeft: 10, marginLeft: 4 }}>Indice</span>
          </button>
        </div>
      </header>

      {menu && (
        <div className="menu-indice" id="menu-indice" role="dialog" aria-modal="true" aria-label="Indice">
          <div className="menu-indice__testa">
            <span className="sc" style={{ fontSize: "1.1rem" }}>
              Indice
            </span>
            <button ref={chiudiMenu} className="menu-indice__chiudi" onClick={chiudi}>
              Chiudi
            </button>
          </div>
          <ol className="indice__lista" style={{ borderTop: 0 }}>
            {INDICE.map((a) => (
              <li className="indice__voce" key={a.id}>
                <a className="indice__link" href={href(a.id)} onClick={() => setMenu(false)} aria-current={attivo === a.n ? "true" : undefined}>
                  <span className="indice__art">
                    <span className="sc">Art.</span>
                    <span className="num" style={{ color: attivo === a.n ? "var(--ceralacca)" : undefined }}>
                      {a.n}
                    </span>
                  </span>
                  <span className="indice__titolo">{a.titolo}</span>
                  <span className="indice__puntini" style={{ transform: "none" }} aria-hidden="true" />
                  <span className="indice__pagina">p. {a.pagina}</span>
                </a>
              </li>
            ))}
          </ol>
          <p style={{ marginTop: 28 }}>
            <a className="azione" href="/quanto-costa">
              Quanto costa, con esempi <Freccia />
            </a>
          </p>
        </div>
      )}

      <div className="barra">
        <BadgeApex />
        <a className="riquadro riquadro--pieno barra__prenota" href={prenota}>
          Prenota · 60 € <Freccia />
        </a>
      </div>
    </>
  );
}
