"use client";
// Il banco del profumiere: l'organo a tre gradini, i sei flaconi sul banco, la lezione sulla materia
// e i cassetti. È la home e resta montato anche quando si apre la formula di un profumo.
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import { PROFUMI, FORMATI, trovaProfumo } from "@data/profumi";
import { materiaDaNota, type Gradino } from "@data/materie";
import { disponi, disponiStretto } from "@/lib/organo";
import { useBanco } from "@/lib/banco";
import { BOCCETTE, FLACONI, OMBRE, SIMBOLI, altezzaFlacone } from "@/lib/immagini";
import { gsap, gsapPronto, menoMovimento } from "@/lib/movimento";
import { DENSITA_MURO, nebbia } from "@/lib/nebbia";
import { euro } from "@/lib/conti";
import { Aggiungi } from "../Aggiungi";
import { Cartellino } from "./Lezione";
import { Ritaglio } from "./Ritaglio";
import { Cassetti } from "./Cassetti";

// spazio virtuale dell'organo: le posizioni diventano percentuali, così il server e il telefono disegnano lo stesso
const VW = 1000;
const VH = 380;
const HB = 66;
const NOMI_GRADINI: Record<Gradino, string> = { testa: "Testa · davanti", cuore: "Cuore · in mezzo", fondo: "Fondo · dietro" };
// come si legge l'organo: scritto accanto a ogni gradino
const QUANTO_DURA: Record<Gradino, string> = { testa: "primi 15 minuti", cuore: "qualche ora", fondo: "fino a sera" };
// la luce gira sul banco: ogni profumo ha la sua ora, quindi ombre più lunghe o più corte.
// sk = inclinazione dell'ombra, lu = lunghezza, op = quanto è scura, x = dove cade il fascio dalla finestra
const LUCE: Record<string, { sk: number; lu: number; op: number; x: number }> = {
  "prima-nebbia": { sk: 62, lu: 0.34, op: 0.5, x: 0 },
  cittadella: { sk: 40, lu: 0.3, op: 0.72, x: 9 },
  argine: { sk: 66, lu: 0.36, op: 0.56, x: -5 },
  feltro: { sk: 69, lu: 0.4, op: 0.66, x: -9 },
  sabato: { sk: 52, lu: 0.32, op: 0.7, x: 5 },
  brina: { sk: 64, lu: 0.3, op: 0.42, x: -3 },
};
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

  const ripiani = useMemo(() => disponi(VW, VH, HB), []);
  // sul telefono le stesse boccette hanno un secondo posto: tutte dentro lo schermo
  const stretto = useMemo(() => {
    const s = disponiStretto();
    const posti = new Map(s.ripiani.flatMap((r) => r.punti.map((p) => [p.m.id, p] as const)));
    return { ...s, posti };
  }, []);
  const profumo = scelto ? trovaProfumo(scelto) : undefined;
  const accese = useMemo(() => {
    if (!profumo) return new Set<string>();
    return new Set((["testa", "cuore", "fondo"] as const).flatMap((g) => profumo.note[g].map((n) => materiaDaNota(n)!.id)));
  }, [profumo]);
  // il nome del gradino sul telefono sta dal lato opposto alle boccette accese
  const metaDestra = PROFUMI.findIndex((p) => p.slug === scelto) >= 3;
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
        .from(".banco__flacone", { y: 36, opacity: 0, duration: 0.9, stagger: 0.07 }, 0.45)
        .from(".luce", { opacity: 0, duration: 1.8, ease: "power1.out" }, 0.1);
    }, el);
    return () => ctx.revert();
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
    const f = el.querySelector<HTMLElement>(`[data-flacone="${profumo.slug}"] .vetro__flacone`);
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
    if (componi) metti(g, id);
    else guarda(id, true);
  };

  const apriFormula = (slug: string) => router.push(`/profumi/${slug}`, { scroll: false });
  const formulaAperta = percorso.startsWith("/profumi/");

  const luce = LUCE[profumo?.slug ?? "prima-nebbia"] ?? LUCE["prima-nebbia"];
  const stile = {
    "--sk": `${luce.sk}deg`,
    "--lu": luce.lu,
    "--op": luce.op,
    "--luce-x": `${luce.x}%`,
  } as CSSProperties;

  return (
    <main className={`laboratorio${componi ? " laboratorio--componi" : ""}${formulaAperta ? " laboratorio--formula" : ""}`} ref={palco} style={stile}>
      <h1 className="solo-lettori">Nebbia, profumi d&apos;Alessandria: l&apos;organo del profumiere</h1>

      {/* la luce radente della finestra: un fascio caldo che si sposta quando cambia il profumo */}
      <div className="luce" aria-hidden>
        <i />
      </div>

      {/* il profumo acceso: nome, materia prima, prezzo e un solo tasto */}
      <section className="eroe" aria-live="polite" aria-label="Il profumo acceso">
        {profumo ? (
          <div key={profumo.slug} className="eroe__dentro">
            <h2 className="eroe__nome">
              {profumo.nome}
              <Ritaglio id={SIMBOLI[profumo.slug][0]} className="eroe__materia" sizes="(max-width: 859px) 46vw, 300px" priorita />
            </h2>
            <div className="eroe__scena" aria-hidden>
              <span className="vetro" style={{ ["--alt" as string]: altezzaFlacone(FLACONI[profumo.slug], true) }}>
                <Image className="vetro__ombra" src={OMBRE[profumo.slug]} alt="" sizes="60vw" />
                <Image className="vetro__flacone" src={FLACONI[profumo.slug]} alt="" sizes="(max-width: 859px) 60vw, 1px" priority />
              </span>
            </div>
            <div className="eroe__sotto">
              <p className="eroe__frase">{profumo.frase}</p>
              <div className="eroe__compra">
                <p className="eroe__prezzo">
                  <span>Eau de parfum</span>
                  <b className="dato">
                    {FORMATI[0].nome} · {euro(FORMATI[0].prezzo)}
                  </b>
                </p>
                <Aggiungi slug={profumo.slug} formato="50" sorgente={`banco-${profumo.slug}`} className="tag tag--pieno tag--grande" etichetta={`${profumo.nome}, 50 ml`}>
                  Aggiungi al carrello
                </Aggiungi>
                <button type="button" className="collegamento eroe__formula" onClick={() => apriFormula(profumo.slug)}>
                  Leggi la formula
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      {/* il banco: i sei profumi finiti */}
      <div className="banco">
        <div className="banco__piano" aria-hidden />
        <p className="banco__invito">Sei profumi. Tocca un flacone: le sue note si accendono sull&apos;organo.</p>
        <div className="banco__fila" role="group" aria-label="I sei profumi" data-profondita={10}>
          {PROFUMI.map((p) => {
            const img = FLACONI[p.slug];
            return (
              <button
                key={p.slug}
                type="button"
                className={`banco__flacone${scelto === p.slug ? " is-scelto" : ""}`}
                data-flacone={p.slug}
                aria-pressed={scelto === p.slug}
                onClick={() => {
                  scegli(p.slug);
                  if (formulaAperta) apriFormula(p.slug);
                }}
                style={{ ["--alt" as string]: altezzaFlacone(img) }}
              >
                <span className="vetro">
                  <Image className="vetro__ombra" src={OMBRE[p.slug]} alt="" sizes="160px" />
                  <Image className="vetro__flacone" id={`banco-${p.slug}`} src={img} alt={`Flacone di ${p.nome}`} sizes="(max-width: 859px) 60px, 140px" priority draggable={false} />
                </span>
                <span className="banco__numero dato">{p.numero}</span>
                <span className="banco__nome">{p.nome}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="organo-testa">
        <h2>L&apos;organo del profumiere</h2>
        <p>
          Quarantotto materie prime su tre gradini. {profumo ? `Accese, le sei di ${profumo.nome}. ` : ""}
          Tocca una boccetta per sapere cos&apos;è.
        </p>
      </div>

      <div className="organo-scorre">
        <div className="organo" role="group" aria-label="L'organo: le materie prime su tre gradini">
          {ripiani.map((r) => {
            const rs = stretto.ripiani.find((x) => x.g === r.g)!;
            return (
              <div key={r.g} className="gradino" data-gradino={r.g} data-profondita={PROFONDITA[r.g]} role="group" aria-label={NOMI_GRADINI[r.g]}>
                <svg className="gradino__ripiano gradino__ripiano--largo" viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="none" aria-hidden>
                  <path className="ripiano-linea" d={r.d} pathLength={1} />
                </svg>
                <svg className="gradino__ripiano gradino__ripiano--stretto" viewBox={`0 0 ${stretto.w} ${stretto.h}`} preserveAspectRatio="none" aria-hidden>
                  <path className="ripiano-linea" d={rs.d} />
                </svg>
                <p
                  className={`gradino__nome${metaDestra ? "" : " gradino__nome--destra"}`}
                  style={
                    {
                      "--x": `${(r.punti[0].x / VW) * 100 - 2.2}%`,
                      "--y": `${(r.punti[0].y / VH) * 100}%`,
                      "--ym": `${((["fondo", "cuore", "testa"].indexOf(r.g) * stretto.h) / 3 / stretto.h) * 100}%`,
                    } as CSSProperties
                  }
                >
                  <b>{r.g}</b>
                  <span>{QUANTO_DURA[r.g]}</span>
                </p>
                {r.punti.map((p, i) => {
                  // le due note accese sono sempre vicine: la prima porta il nome verso sinistra, la seconda verso destra
                  const coppia = accese.has(p.m.id) ? (accese.has(r.punti[i + 1]?.m.id ?? "") ? 1 : 2) : undefined;
                  const accesa = accese.has(p.m.id);
                  const t = stretto.posti.get(p.m.id)!;
                  const stile = {
                    "--x": `${(p.x / VW) * 100}%`,
                    "--y": `${(p.y / VH) * 100}%`,
                    "--h": `${(p.h / VH) * 100}%`,
                    "--z": p.z,
                    "--xm": `${(t.x / stretto.w) * 100}%`,
                    "--ym": `${(t.y / stretto.h) * 100}%`,
                    "--hm": `${(t.h / stretto.h) * 100}%`,
                    "--zm": t.z,
                  } as CSSProperties;
                  const cls = [
                    "boccetta",
                    i % 3 === 1 && "boccetta--girata",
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
                      data-materia={p.m.id}
                      data-coppia={coppia}
                      data-fila={(t.y / stretto.h) * 3 % 1 > 0.7 ? "bassa" : "alta"}
                      data-bordo={t.x / stretto.w < 0.16 ? "s" : t.x / stretto.w > 0.84 ? "d" : undefined}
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
            );
          })}
        </div>
      </div>

      <svg className="fili" ref={fili} aria-hidden>
        {Array.from({ length: 6 }, (_, i) => (
          <path key={`${scelto}-${i}`} pathLength={1} />
        ))}
      </svg>

      <Cartellino />

      <Cassetti />

      {children}
    </main>
  );
}
