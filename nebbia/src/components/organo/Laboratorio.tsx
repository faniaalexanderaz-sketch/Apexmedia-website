"use client";
// Il banco del profumiere: l'organo a tre gradini, i sei flaconi sul banco, la lezione sulla materia
// e i cassetti. È la home e resta montato anche quando si apre la formula di un profumo.
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { PROFUMI, FORMATI, trovaProfumo } from "@data/profumi";
import { materiaDaNota, type Gradino } from "@data/materie";
import { disponi } from "@/lib/organo";
import { useBanco } from "@/lib/banco";
import { BOCCETTE, FLACONI, altezzaFlacone } from "@/lib/immagini";
import { gsap, gsapPronto, menoMovimento } from "@/lib/movimento";
import { DENSITA_MURO, nebbia } from "@/lib/nebbia";
import { euro } from "@/lib/conti";
import { Aggiungi } from "../Aggiungi";
import { Guida, Cartellino } from "./Lezione";
import { Cassetti } from "./Cassetti";

// spazio virtuale dell'organo: le posizioni diventano percentuali, così il server e il telefono disegnano lo stesso
const VW = 1000;
const VH = 380;
const HB = 66;
const NOMI_GRADINI: Record<Gradino, string> = { testa: "Testa · davanti", cuore: "Cuore · in mezzo", fondo: "Fondo · dietro" };
const PROFONDITA: Record<Gradino, number> = { fondo: 5, cuore: 9, testa: 14 };

export function Laboratorio({ children }: { children: React.ReactNode }) {
  gsapPronto();
  const percorso = usePathname();
  const router = useRouter();
  const scelto = useBanco((s) => s.scelto);
  const materia = useBanco((s) => s.materia);
  const cassetto = useBanco((s) => s.cassetto);
  const accordo = useBanco((s) => s.accordo);
  const { scegli, guarda, metti } = useBanco.getState();
  const palco = useRef<HTMLElement>(null);
  const fili = useRef<SVGSVGElement>(null);
  const [toccato, setToccato] = useState(false); // la prima volta mostriamo come si usa

  const ripiani = useMemo(() => disponi(VW, VH, HB), []);
  const profumo = scelto ? trovaProfumo(scelto) : undefined;
  const accese = useMemo(() => {
    if (!profumo) return new Set<string>();
    return new Set((["testa", "cuore", "fondo"] as const).flatMap((g) => profumo.note[g].map((n) => materiaDaNota(n)!.id)));
  }, [profumo]);
  const nelAccordo = new Set(Object.values(accordo).filter(Boolean) as string[]);
  const componi = cassetto === "componi";

  // la rotta decide il profumo acceso
  useEffect(() => {
    const m = percorso.match(/^\/profumi\/([^/]+)/);
    if (m && trovaProfumo(m[1])) scegli(m[1]);
  }, [percorso, scegli]);

  // apertura: la nebbia piena si apre mentre l'organo si monta, gradino dopo gradino
  useEffect(() => {
    const el = palco.current;
    if (!el) return;
    if (menoMovimento()) return;
    nebbia.densita(DENSITA_MURO, true);
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "nebbia" } });
      tl.add(() => nebbia.dirada(0.9), 0.15)
        .from(".ripiano-linea", { strokeDashoffset: 1, duration: 1, stagger: 0.12 }, 0.1)
        .from('[data-gradino="fondo"] .boccetta', { yPercent: -40, opacity: 0, duration: 0.7, stagger: { each: 0.02, from: "center" } }, 0.25)
        .from('[data-gradino="cuore"] .boccetta', { yPercent: -40, opacity: 0, duration: 0.7, stagger: { each: 0.02, from: "center" } }, 0.4)
        .from('[data-gradino="testa"] .boccetta', { yPercent: -40, opacity: 0, duration: 0.7, stagger: { each: 0.02, from: "center" } }, 0.55)
        .from(".banco__flacone", { y: 46, opacity: 0, duration: 0.9, stagger: 0.07 }, 0.5)
        .from(".entra", { y: 14, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.7);
    }, el);
    return () => ctx.revert();
  }, []);

  // sul telefono l'organo scorre di lato: si parte dal centro
  const scorre = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const s = scorre.current;
    if (s && s.scrollWidth > s.clientWidth) s.scrollLeft = (s.scrollWidth - s.clientWidth) / 2;
  }, []);

  // profondità: ogni gradino si sposta di poco, quello davanti di più
  const spinta = useRef({ x: 0, y: 0 });
  const ridisegna = useRef<() => void>(() => {});
  useEffect(() => {
    const el = palco.current;
    if (!el || menoMovimento() || !matchMedia("(pointer: fine)").matches) return;
    const strati = Array.from(el.querySelectorAll<HTMLElement>("[data-profondita]"));
    const stato = spinta.current;
    const applica = () => {
      for (const s of strati) {
        const k = Number(s.dataset.profondita);
        s.style.transform = `translate3d(${(stato.x * k).toFixed(2)}px, ${(stato.y * k * 0.4).toFixed(2)}px, 0)`;
      }
      ridisegna.current();
    };
    const muovi = (e: PointerEvent) => {
      gsap.to(stato, { x: (e.clientX / innerWidth - 0.5) * 2, y: (e.clientY / innerHeight - 0.5) * 2, duration: 1.4, ease: "power3", overwrite: true, onUpdate: applica });
    };
    addEventListener("pointermove", muovi, { passive: true });
    return () => removeEventListener("pointermove", muovi);
  }, []);

  // fili dalle boccette accese al flacone scelto (solo dove c'è spazio)
  const disegnaFili = () => {
    const svg = fili.current;
    const el = palco.current;
    if (!svg || !el || !profumo) return;
    const r0 = el.getBoundingClientRect();
    const f = el.querySelector<HTMLElement>(`[data-flacone="${profumo.slug}"] img`);
    if (!f) return;
    const rf = f.getBoundingClientRect();
    const bx = rf.left + rf.width / 2 - r0.left;
    const by = rf.top - r0.top + 6;
    const paths = svg.querySelectorAll("path");
    el.querySelectorAll<HTMLElement>(".boccetta.is-accesa").forEach((b, i) => {
      const r = b.getBoundingClientRect();
      const x = r.left + r.width / 2 - r0.left;
      const y = r.bottom - r0.top;
      const p = paths[i];
      if (p) p.setAttribute("d", `M${x.toFixed(1)} ${y.toFixed(1)} C${x.toFixed(1)} ${(y + 70).toFixed(1)} ${bx.toFixed(1)} ${(by - 120).toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`);
    });
  };

  useEffect(() => {
    ridisegna.current = disegnaFili;
  });

  // al cambio di profumo: i fili si tendono, le note si accendono e la nebbia si apre attorno a loro
  useEffect(() => {
    const el = palco.current;
    if (!el) return;
    disegnaFili();
    // sul telefono l'organo scorre fino alle note accese
    const sc = scorre.current;
    if (sc && sc.scrollWidth > sc.clientWidth + 4) {
      const accese = Array.from(el.querySelectorAll<HTMLElement>(".boccetta.is-accesa"));
      if (accese.length) {
        const r0 = sc.getBoundingClientRect();
        const xs = accese.map((b) => b.getBoundingClientRect()).map((r) => r.left + r.width / 2 - r0.left + sc.scrollLeft);
        const mezzo = (Math.min(...xs) + Math.max(...xs)) / 2;
        sc.scrollTo({ left: mezzo - sc.clientWidth / 2, behavior: menoMovimento() ? "auto" : "smooth" });
      }
    }
    const paths = fili.current?.querySelectorAll("path");
    if (paths && !menoMovimento()) {
      gsap.fromTo(paths, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, ease: "nebbia", stagger: 0.06, delay: 0.15 });
    }
    const ro = new ResizeObserver(() => disegnaFili());
    ro.observe(el);
    const t = setInterval(() => {
      el.querySelectorAll<HTMLElement>(".boccetta.is-accesa").forEach((b) => {
        const r = b.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) nebbia.traccia(r.left + r.width / 2, r.top + r.height / 2, 0.55);
      });
    }, 380);
    return () => {
      ro.disconnect();
      clearInterval(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scelto]);

  const tocca = (id: string, g: Gradino) => {
    setToccato(true);
    if (componi) metti(g, id);
    else guarda(id, true);
  };

  const apriFormula = (slug: string) => router.push(`/profumi/${slug}`, { scroll: false });
  const formulaAperta = percorso.startsWith("/profumi/");

  return (
    <main className={`laboratorio${componi ? " laboratorio--componi" : ""}${formulaAperta ? " laboratorio--formula" : ""}`} ref={palco}>
      <h1 className="solo-lettori">Nebbia, profumi d&apos;Alessandria: l&apos;organo del profumiere</h1>

      {/* il nome del profumo acceso, enorme, dietro l'organo */}
      <div className="sfondo-nome" aria-hidden data-profondita={-6}>
        <span key={scelto ?? "nessuno"}>
          {(profumo?.nome ?? "Nebbia").split("").map((c, i) => (
            <span key={i} style={{ animationDelay: `${i * 38}ms` }}>
              {c === " " ? " " : c}
            </span>
          ))}
        </span>
      </div>

      <div className="organo-scorre" ref={scorre}>
        <div className="organo" role="group" aria-label="L'organo: le materie prime su tre gradini">
          {ripiani.map((r) => (
            <div key={r.g} className="gradino" data-gradino={r.g} data-profondita={PROFONDITA[r.g]} role="group" aria-label={NOMI_GRADINI[r.g]}>
              <svg className="gradino__ripiano" viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="none" aria-hidden>
                <path className="ripiano-linea" d={r.d} pathLength={1} />
              </svg>
              <span className="gradino__nome" style={{ left: `${(r.punti[0].x / VW) * 100 - 3}%`, top: `${(r.punti[0].y / VH) * 100}%` }}>
                {r.g}
              </span>
              {r.punti.map((p) => {
                const accesa = accese.has(p.m.id);
                const stile = {
                  left: `${(p.x / VW) * 100}%`,
                  top: `${(p.y / VH) * 100}%`,
                  height: `${(p.h / VH) * 100}%`,
                  zIndex: p.z,
                } as CSSProperties;
                const cls = [
                  "boccetta",
                  accesa && "is-accesa",
                  profumo && !accesa && !componi && "is-spenta",
                  materia === p.m.id && "is-guardata",
                  nelAccordo.has(p.m.id) && "is-scelta",
                ]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <button
                    key={p.m.id}
                    type="button"
                    className={cls}
                    style={stile}
                    aria-pressed={componi ? nelAccordo.has(p.m.id) : materia === p.m.id}
                    aria-label={`${p.m.nome}, nota di ${p.m.gradino}${accesa && profumo ? `, in ${profumo.nome}` : ""}`}
                    data-cursore={componi ? "scegli" : "leggi"}
                    data-materia={p.m.id}
                    onPointerEnter={(e) => e.pointerType === "mouse" && guarda(p.m.id)}
                    onFocus={() => guarda(p.m.id)}
                    onClick={() => tocca(p.m.id, p.m.gradino)}
                  >
                    <Image src={BOCCETTE[p.m.liquido]} alt="" sizes="48px" draggable={false} />
                    <span className="boccetta__nome">{p.m.nome}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <p className="organo-suggerimento" aria-hidden>
        ← trascina l&apos;organo →
      </p>

      <svg className="fili" ref={fili} aria-hidden>
        {Array.from({ length: 6 }, (_, i) => (
          <path key={`${scelto}-${i}`} pathLength={1} />
        ))}
      </svg>

      {/* il banco: i sei profumi finiti */}
      <div className="banco" data-profondita={20}>
        <div className="banco__piano" aria-hidden />
        <div className="banco__fila" role="group" aria-label="I sei profumi">
          {PROFUMI.map((p) => {
            const img = FLACONI[p.slug];
            return (
              <button
                key={p.slug}
                type="button"
                className={`banco__flacone${scelto === p.slug ? " is-scelto" : ""}`}
                data-flacone={p.slug}
                aria-pressed={scelto === p.slug}
                data-cursore="accendi"
                onClick={() => {
                  setToccato(true);
                  scegli(p.slug);
                  if (formulaAperta) apriFormula(p.slug);
                }}
                style={{ ["--alt" as string]: altezzaFlacone(img) }}
              >
                <Image id={`banco-${p.slug}`} src={img} alt={`Flacone di ${p.nome}`} sizes="140px" priority draggable={false} />
                <span className="banco__numero">{p.numero}</span>
                <span className="banco__nome">{p.nome}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* la formula accesa, in breve */}
      <section className="scheda-breve" aria-live="polite" aria-label="Il profumo acceso">
        {profumo ? (
          <div key={profumo.slug} className="scheda-breve__dentro">
            <p className="occhio entra">
              Formula n. {profumo.numero} · {profumo.luogo}
            </p>
            <h2 className="scheda-breve__nome entra">{profumo.nome}</h2>
            <p className="scheda-breve__frase entra">{profumo.frase}</p>
            <dl className="scheda-breve__note entra">
              {(["testa", "cuore", "fondo"] as const).map((g) => (
                <div key={g}>
                  <dt>{g}</dt>
                  <dd>{profumo.note[g].join(" · ")}</dd>
                </div>
              ))}
            </dl>
            <div className="scheda-breve__azioni entra">
              <Aggiungi slug={profumo.slug} formato="50" sorgente={`banco-${profumo.slug}`} className="tag tag--pieno" etichetta={profumo.nome}>
                Aggiungi 50 ml · {euro(FORMATI[0].prezzo)}
              </Aggiungi>
              <button type="button" className="tag" onClick={() => apriFormula(profumo.slug)} data-cursore="apri">
                Leggi la formula
              </button>
            </div>
          </div>
        ) : null}
      </section>

      <Guida toccato={toccato} />
      <Cartellino />

      <Cassetti />

      {children}
    </main>
  );
}
