"use client";
/* Le parti fisse attorno al passaporto: fondo, barra, vista iniziale, linguette, comandi, firma, ingresso. */
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { AGENZIA } from "@data/agenzia";
import { N_PAGINE, PAGINE, SEZIONI } from "@data/pagine";
import { EASE_CARTA, apri, avanti, chiudi, indietro, usaLibro, vaiAPagina } from "@/lib/libro";
import { usaArchivio } from "@/lib/archivio";
import { impostaAudio, suona } from "@/lib/suoni";
import { facce, nPosizioni, type Layout } from "@/lib/misure";
import { duePosti } from "@/lib/formati";


/* ---------- fondo: il render fermo del passaporto, visibile finché la scena non è pronta (o sempre, senza 3D) ---------- */
export function Fondo() {
  const statico = usaLibro((s) => s.statico);
  return (
    <div className="fondo" aria-hidden="true">
      <div className="tessuto" />
      <div className="posa" />
      {/* senza 3D l'apertura passa da questo secondo render: la copertina sollevata */}
      {statico && <picture>
        <source media="(max-width: 699px)" srcSet="/pose/socchiuso-m.webp" />
        <source media="(max-aspect-ratio: 118/100)" srcSet="/pose/socchiuso-t.webp" />
        <img className="posa posa-2" src="/pose/socchiuso-d.webp" alt="" loading="lazy" decoding="async" />
      </picture>}
    </div>
  );
}

/* ---------- barra ---------- */
export function Barra() {
  const fase = usaLibro((s) => s.fase);
  const audio = usaArchivio((a) => a.audio);
  const scegli = usaArchivio((a) => a.scegliAudio);
  const cambia = () => {
    const nuovo = !audio;
    scegli(nuovo);
    impostaAudio(nuovo);
    if (nuovo) suona("pagina");
  };
  return (
    <header className="barra" inert={fase === "ingresso"}>
      <button type="button" className="marchio" onClick={() => void chiudi()} aria-label="Ghilardi Viaggi. Chiudi il passaporto e torna alla copertina">
        Ghilardi Viaggi <small>Alessandria · dal 1986</small>
      </button>
      <div className="barra-dx">
        {fase === "aperto" && (
          <button type="button" className="tasto" onClick={() => void chiudi()}>
            Chiudi
          </button>
        )}
        <button type="button" className="tasto" aria-pressed={!!audio} onClick={cambia}>
          Audio <b>{audio ? "sì" : "no"}</b>
        </button>
      </div>
    </header>
  );
}

/* ---------- vista iniziale: didascalia e scheda accanto al passaporto chiuso ---------- */
export function Eroe() {
  const fase = usaLibro((s) => s.fase);
  const fuori = fase !== "chiuso";
  return (
    <section className="eroe" aria-label="Copertina" inert={fuori}>
      <button type="button" className="apri-area" onClick={() => void apri()} aria-label="Apri il passaporto" tabIndex={-1} />
      <div className="didascalia">
        <p className="eti-f">Agenzia di viaggi · Alessandria · dal 1986</p>
        <h1>
          Viaggi su misura, viaggi di nozze e tour di gruppo. <em>Da Alessandria, dal 1986.</em>
        </h1>
        <p>Otto itinerari con il programma giorno per giorno e il prezzo di partenza. Preventivo scritto entro 48 ore lavorative.</p>
      </div>
      <div className="scheda">
        <dl>
          <dt>Sede</dt>
          <dd>
            {AGENZIA.via}, sotto i portici
            <br />
            {AGENZIA.cap} {AGENZIA.citta}
          </dd>
          <dt>Orari</dt>
          <dd>
            Lun – ven 9:00 – 12:30 · 15:00 – 19:00
            <br />
            Sabato 9:00 – 12:30
          </dd>
          <dt>Telefono</dt>
          <dd>
            <a href={`tel:${AGENZIA.telefonoLink}`}>{AGENZIA.telefono}</a>
          </dd>
        </dl>
        <button type="button" className="casella chiara piena" onClick={() => void apri()}>
          Apri il passaporto
        </button>
        <p className="tasti">Si apre anche con la rotella o con il tasto →</p>
      </div>
    </section>
  );
}

/* ---------- linguette dell'indice ---------- */
export function Linguette({ L }: { L: Layout }) {
  const s = usaLibro();
  const [sx, dx] = facce(s.modo, s.pos);
  const sezione = PAGINE[sx ?? dx].sezione;
  const sezioneDx = PAGINE[dx].sezione;
  const stile =
    s.modo === "doppia"
      ? { left: L.dx.x + L.dx.w, top: L.dx.y + L.dx.h * 0.06 }
      : { left: L.dx.x + 8, top: L.dx.y - 37, width: L.dx.w - 22 };
  return (
    <nav className="linguette" data-modo={s.modo} aria-label="Indice del passaporto" style={stile} inert={s.fase !== "aperto"}>
      <ol>
        {SEZIONI.map((z) => {
          const attiva = z.id === sezione || z.id === sezioneDx;
          // sul telefono la linguetta aperta dice il nome, le altre il numero di pagina (lo stesso dell'indice)
          const numero = duePosti(PAGINE.findIndex((p) => p.id === z.pagina) + 1);
          return (
            <li key={z.id} data-attiva={attiva ? "" : undefined}>
              <button type="button" className="ling" data-tinta={z.tinta} aria-current={attiva ? "true" : undefined} onClick={() => void vaiAPagina(z.pagina)}>
                {s.modo === "doppia" || attiva ? (
                  z.etichetta
                ) : (
                  <>
                    <span aria-hidden="true">{numero}</span>
                    <span className="sr">{z.etichetta}</span>
                  </>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ---------- avanti e indietro ---------- */
export function Sfoglia() {
  const s = usaLibro();
  const [sx, dx] = facce(s.modo, s.pos);
  const ultima = s.pos >= nPosizioni(s.modo) - 1;
  return (
    <div className="sfoglia" role="group" aria-label="Sfoglia" inert={s.fase !== "aperto"}>
      <button type="button" onClick={() => void (s.pos === 0 ? chiudi() : indietro())} aria-label={s.pos === 0 ? "Chiudi il passaporto" : "Pagina precedente"}>
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <path d="M9 1 3 7l6 6" fill="none" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      </button>
      <output aria-live="polite">
        {sx !== null ? `Pagine ${duePosti(sx + 1)}–${duePosti(dx + 1)}` : `Pagina ${duePosti(dx + 1)}`} di {N_PAGINE}
        <span className="sr">. {sx !== null ? `${PAGINE[sx].titolo}, ${PAGINE[dx].titolo}` : PAGINE[dx].titolo}</span>
      </output>
      <button type="button" onClick={() => !ultima && void avanti()} aria-disabled={ultima} aria-label="Pagina successiva">
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <path d="m5 1 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      </button>
    </div>
  );
}

/* ---------- comando fisso ---------- */
export function Comando() {
  const fase = usaLibro((s) => s.fase);
  if (fase === "ingresso") return null;
  return (
    <nav className="comando" aria-label="Richieste">
      <button type="button" className="casella chiara" onClick={() => void vaiAPagina("appuntamento")}>
        Prenota un appuntamento
      </button>
      <button type="button" className="casella chiara piena" onClick={() => void vaiAPagina("preventivo")}>
        Richiedi un preventivo
      </button>
    </nav>
  );
}

/* ---------- firma Apex Media ---------- */
export function Apex() {
  const fase = usaLibro((s) => s.fase);
  const [aperto, setAperto] = useState(false);
  const rif = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!aperto) return;
    const fuori = (e: PointerEvent) => {
      if (!rif.current?.contains(e.target as Node)) setAperto(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setAperto(false);
        rif.current?.querySelector("button")?.focus();
      }
    };
    window.addEventListener("pointerdown", fuori);
    window.addEventListener("keydown", esc, true);
    return () => {
      window.removeEventListener("pointerdown", fuori);
      window.removeEventListener("keydown", esc, true);
    };
  }, [aperto]);
  return (
    <div className="apex" ref={rif} inert={fase === "ingresso"}>
      {aperto && (
        <div className="apex-p" id="apex-pannello" role="region" aria-label="Chi ha fatto questo sito">
          <p>Richieste di preventivo qualificate per agenzie e studi. Apex Media.</p>
          <a href="https://infoapex.eu" target="_blank" rel="noopener">
            infoapex.eu
          </a>
        </div>
      )}
      <button type="button" className="apex-b" aria-expanded={aperto} aria-controls="apex-pannello" onClick={() => setAperto((v) => !v)} aria-label="Demo · Apex Media. Chi ha fatto questo sito">
        <svg viewBox="0 0 22 22" aria-hidden="true">
          <circle cx="11" cy="11" r="11" fill="#111" />
          <path d="M6.2 15.6 10 6.2h2l3.8 9.4" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="m7.6 13.4 6.2-3.6m-1.9-.5 1.9.5-.5 1.9" fill="none" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>Demo · Apex Media</span>
      </button>
    </div>
  );
}

/* ---------- cursore: un anello, solo con il mouse ---------- */
export function Cursore() {
  const rif = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = rif.current;
    if (!el || !matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const x = gsap.quickTo(el, "x", { duration: 0.28, ease: "power3.out" });
    const y = gsap.quickTo(el, "y", { duration: 0.28, ease: "power3.out" });
    const scala = gsap.quickTo(el, "scale", { duration: 0.3, ease: "power3.out" });
    const muovi = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      el.dataset.on = "1";
      x(e.clientX);
      y(e.clientY);
      const t = e.target as HTMLElement;
      scala(t.closest?.("button, a, label, select, .orecchia") ? 1.7 : t.closest?.("input, textarea") ? 0.3 : 1);
    };
    const esce = () => delete el.dataset.on;
    window.addEventListener("pointermove", muovi, { passive: true });
    document.documentElement.addEventListener("pointerleave", esce);
    return () => {
      window.removeEventListener("pointermove", muovi);
      document.documentElement.removeEventListener("pointerleave", esce);
    };
  }, []);
  return <div className="cursore" ref={rif} aria-hidden="true" />;
}

/* ---------- ingresso: nome dell'agenzia e scelta dell'audio. Nessun suono prima della scelta. ---------- */
export function Ingresso() {
  const fase = usaLibro((s) => s.fase);
  const pronto = usaLibro((s) => s.pronto);
  const rif = useRef<HTMLDivElement>(null);
  const [via, setVia] = useState(false);

  if (via || (pronto && fase !== "ingresso")) return null;

  const scegli = (conAudio: boolean) => {
    usaArchivio.getState().scegliAudio(conAudio);
    usaArchivio.getState().segnaVisto();
    impostaAudio(conAudio);
    usaLibro.setState({ fase: "chiuso" });
    const el = rif.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVia(true);
      return;
    }
    gsap.to(el, { clipPath: "inset(0 0 100% 0)", duration: 0.7, ease: EASE_CARTA, onComplete: () => setVia(true) });
  };

  return (
    <div className="ingresso" ref={rif} role="dialog" aria-modal="true" aria-labelledby="ingresso-nome" style={{ clipPath: "inset(0 0 0% 0)" }}>
      <div className="ingresso-in">
        {/* le lettere salgono con un'animazione CSS: partono al primo disegno, senza aspettare il JavaScript */}
        <p className="nome" id="ingresso-nome">
          <span className="sr">Ghilardi Viaggi</span>
          {Array.from("Ghilardi Viaggi").map((c, i) => (
            <span key={i} className="l" aria-hidden="true" style={{ "--i": i } as React.CSSProperties}>
              {c}
            </span>
          ))}
        </p>
        <p className="sotto">Agenzia di viaggi · Alessandria · dal 1986</p>
        <div className="scelta">
          <button type="button" className="casella chiara piena" onClick={() => scegli(true)} autoFocus>
            Con audio
          </button>
          <button type="button" className="casella chiara" onClick={() => scegli(false)}>
            Senza audio
          </button>
        </div>
        <p className="nota">
          Quattro suoni brevi e bassi: la pagina, il timbro, l&apos;elastico, la penna.
          <br />
          La scelta si cambia in ogni momento dal comando Audio, in alto a destra.
        </p>
      </div>
    </div>
  );
}
