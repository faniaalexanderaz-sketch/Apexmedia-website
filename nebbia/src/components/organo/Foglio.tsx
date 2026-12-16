"use client";
// La formula di un profumo: un foglio di laboratorio che scivola sopra il banco.
// Racconto, le sei materie spiegate, la curva di evaporazione ora per ora, i formati e l'acquisto.
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FORMATI, PROFUMI, type Formato, type Profumo } from "@data/profumi";
import { FAMIGLIE, TIPI, materiaDaNota } from "@data/materie";
import { BOCCETTE, FLACONI } from "@/lib/immagini";
import { euro } from "@/lib/conti";
import { gsap, menoMovimento } from "@/lib/movimento";
import { scorri } from "@/lib/scorri";
import { useBanco } from "@/lib/banco";
import { Aggiungi } from "../Aggiungi";

export function ore(durata: string) {
  const n = durata.match(/\d+/g)?.map(Number) ?? [8];
  return durata.startsWith("oltre") ? n[0] + 2 : n[n.length - 1];
}

// curva di evaporazione: quanto si sente ogni gradino, da 0 a 12 ore
export function curve(p: Profumo) {
  const fine = ore(p.durata);
  const k = 0.55 + p.intensita * 0.09;
  const punti = (f: (t: number) => number) =>
    Array.from({ length: 49 }, (_, i) => {
      const t = i / 4;
      return [t, Math.max(0, Math.min(1, f(t))) * k] as const;
    });
  return {
    fine,
    testa: punti((t) => Math.exp(-t * 2.4)),
    cuore: punti((t) => (1 - Math.exp(-t * 2.2)) * Math.exp(-Math.max(0, t - 1.2) / (fine * 0.32))),
    fondo: punti((t) => (1 - Math.exp(-t * 0.9)) * 0.85 * (t < fine ? 1 : Math.exp(-(t - fine) * 1.4))),
  };
}

function Evaporazione({ p }: { p: Profumo }) {
  const c = curve(p);
  const W = 520, H = 170, X = (t: number) => 34 + (t / 12) * (W - 44), Y = (v: number) => H - 26 - v * (H - 44);
  const area = (pts: readonly (readonly [number, number])[]) =>
    `M${X(0)} ${Y(0)} ` + pts.map(([t, v]) => `L${X(t).toFixed(1)} ${Y(v).toFixed(1)}`).join(" ") + ` L${X(12)} ${Y(0)} Z`;
  return (
    <figure className="evapora">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Curva di evaporazione di ${p.nome}: la testa svanisce in mezz'ora, il cuore resta qualche ora, il fondo dura ${p.durata}.`}>
        {[0, 2, 4, 6, 8, 10, 12].map((t) => (
          <g key={t}>
            <line x1={X(t)} x2={X(t)} y1={14} y2={H - 26} className="evapora__griglia" />
            <text x={X(t)} y={H - 8} textAnchor="middle">
              {t === 0 ? "0" : `${t} h`}
            </text>
          </g>
        ))}
        <path d={area(c.fondo)} className="evapora__fondo" />
        <path d={area(c.cuore)} className="evapora__cuore" />
        <path d={area(c.testa)} className="evapora__testa" />
        <line x1={X(c.fine)} x2={X(c.fine)} y1={10} y2={H - 26} className="evapora__fine" />
        <text x={X(c.fine) - 4} y={18} textAnchor="end" className="evapora__nota">
          ancora sulla pelle
        </text>
      </svg>
      <figcaption>
        <span className="chiave chiave--testa">testa</span> i primi minuti · <span className="chiave chiave--cuore">cuore</span> le prime ore ·{" "}
        <span className="chiave chiave--fondo">fondo</span> fino a sera
      </figcaption>
    </figure>
  );
}

export function Foglio({ slug }: { slug: string }) {
  const p = PROFUMI.find((x) => x.slug === slug)!;
  const router = useRouter();
  const foglio = useRef<HTMLDivElement>(null);
  const [formato, setFormato] = useState<Formato>("50");
  const f = FORMATI.find((x) => x.id === formato)!;
  const i = PROFUMI.indexOf(p);
  const prossimo = PROFUMI[(i + 1) % PROFUMI.length];
  const guarda = useBanco((s) => s.guarda);

  useEffect(() => {
    const el = foglio.current;
    if (!el) return;
    scorri.ferma(true);
    if (!menoMovimento()) gsap.fromTo(el, { xPercent: 100 }, { xPercent: 0, duration: 0.85, ease: "nebbia" });
    el.scrollTop = 0;
    el.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
    return () => scorri.ferma(false);
  }, [slug]);

  const chiudi = () => {
    const el = foglio.current;
    const vai = () => router.push("/", { scroll: false });
    if (!el || menoMovimento()) return vai();
    gsap.to(el, { xPercent: 100, duration: 0.5, ease: "vapore", onComplete: vai });
  };

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && !document.querySelector(".carrello.is-aperto") && chiudi();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  });

  // il flacone ruota appena seguendo il puntatore
  const flacone = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = flacone.current;
    if (!el || menoMovimento() || !matchMedia("(pointer: fine)").matches) return;
    const ry = gsap.quickTo(el, "rotationY", { duration: 1.2, ease: "power3" });
    const rz = gsap.quickTo(el, "rotationZ", { duration: 1.2, ease: "power3" });
    const m = (e: PointerEvent) => {
      const nx = (e.clientX / innerWidth - 0.5) * 2;
      ry(nx * 16);
      rz(nx * -1.4);
    };
    addEventListener("pointermove", m, { passive: true });
    return () => removeEventListener("pointermove", m);
  }, []);

  return (
    <div className="foglio-velo" onClick={(e) => e.target === e.currentTarget && chiudi()}>
      <article className="foglio" ref={foglio} data-lenis-prevent aria-labelledby="foglio-nome">
        <div className="foglio__testa">
          <p className="occhio">
            Formula n. {p.numero} · eau de parfum · {p.luogo}
          </p>
          <button type="button" className="sottolineato" onClick={chiudi}>
            Torna all&apos;organo <kbd>Esc</kbd>
          </button>
        </div>

        <div className="foglio__griglia">
          <div className="foglio__sinistra">
            <div className="foglio__flacone" ref={flacone} id="flacone-foglio">
              <Image src={FLACONI[p.slug]} alt={`Flacone di ${p.nome}: vetro spesso su fondo grigio`} sizes="(max-width: 860px) 60vw, 340px" priority />
            </div>
          </div>

          <div className="foglio__destra">
            <h1 id="foglio-nome" className="foglio__nome" tabIndex={-1}>
              {p.nome}
            </h1>
            <p className="foglio__frase">{p.frase}</p>
            <p className="foglio__quando">
              {p.luogo}, {p.ora}.
            </p>
            {p.racconto.map((r) => (
              <p key={r} className="foglio__racconto">
                {r}
              </p>
            ))}

            <h2 className="foglio__sezione">Le sei materie</h2>
            <table className="formula">
              <tbody>
                {(["testa", "cuore", "fondo"] as const).map((g) =>
                  p.note[g].map((n, k) => {
                    const m = materiaDaNota(n)!;
                    return (
                      <tr key={n}>
                        <th scope="row">{k === 0 ? g : <span className="solo-lettori">{g}</span>}</th>
                        <td className="formula__boccetta">
                          <Image src={BOCCETTE[m.liquido]} alt="" sizes="20px" />
                        </td>
                        <td>
                          <button type="button" className="formula__nome" onClick={() => guarda(m.id)} title="Mostra la scheda della materia">
                            {m.nome}
                          </button>
                          <span className="formula__sa">{m.sa}</span>
                        </td>
                        <td className="formula__tipo">
                          {TIPI[m.tipo]}
                          <br />
                          {FAMIGLIE[m.famiglia].nome.toLowerCase()}
                        </td>
                      </tr>
                    );
                  }),
                )}
              </tbody>
            </table>

            <h2 className="foglio__sezione">Come cambia sulla pelle</h2>
            <Evaporazione p={p} />
            <dl className="foglio__dati">
              <div>
                <dt>Intensità</dt>
                <dd>
                  <span className="tacche" role="img" aria-label={`${p.intensita} su 5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <i key={n} className={n <= p.intensita ? "piena" : ""} />
                    ))}
                  </span>
                </dd>
              </div>
              <div>
                <dt>Dura</dt>
                <dd>{p.durata}</dd>
              </div>
              <div>
                <dt>Si abbina a</dt>
                <dd>
                  {p.abbinaA.map((s, n) => {
                    const a = PROFUMI.find((x) => x.slug === s)!;
                    return (
                      <span key={s}>
                        {n ? " e " : ""}
                        <button type="button" className="sottolineato" onClick={() => router.push(`/profumi/${s}`, { scroll: false })}>
                          {a.nome}
                        </button>
                      </span>
                    );
                  })}
                </dd>
              </div>
            </dl>

            <h2 className="foglio__sezione">Scegli il formato</h2>
            <fieldset className="formati">
              <legend className="solo-lettori">Formato</legend>
              {FORMATI.map((x) => (
                <label key={x.id} className={`formato${formato === x.id ? " is-scelto" : ""}`}>
                  <input type="radio" name="formato" value={x.id} checked={formato === x.id} onChange={() => setFormato(x.id)} />
                  <span className={`formato__figura formato__figura--${x.id}`} aria-hidden>
                    <Image src={x.id === "2" ? BOCCETTE.chiaro : FLACONI[p.slug]} alt="" sizes="60px" />
                  </span>
                  <span className="formato__nome">{x.nome}</span>
                  <span className="formato__prezzo">{euro(x.prezzo)}</span>
                  <span className="formato__nota">{x.nota}</span>
                </label>
              ))}
            </fieldset>
            <div className="foglio__compra">
              <Aggiungi slug={p.slug} formato={formato} sorgente="flacone-foglio" className="tag tag--pieno tag--grande" etichetta={p.nome}>
                Aggiungi {f.nome} · {euro(f.prezzo)}
              </Aggiungi>
              <p className="piccolo">Spedizione gratuita sopra 80 €. Prezzi finali, IVA inclusa.</p>
            </div>

            <button type="button" className="foglio__prossimo" onClick={() => router.push(`/profumi/${prossimo.slug}`, { scroll: false })}>
              <span className="occhio">Formula successiva · {prossimo.numero}</span>
              <span className="foglio__prossimo-nome">{prossimo.nome} →</span>
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
