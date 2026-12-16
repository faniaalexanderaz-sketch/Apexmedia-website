"use client";
import { useLayoutEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { OROLOGI, MATERIALI, COLORI, INCISIONE_MAX, trovaOrologio, type Materiale } from "@data/orologi";
import { carrello, euro } from "@/lib/carrello";
import { registra } from "@/lib/moto";
import { Polso } from "./Polso";
import { FondelloInciso } from "./Fondello";
import "./scheda.css";

const Vista360 = dynamic(() => import("./Vista360").then((m) => m.Vista360), {
  ssr: false,
  loading: () => <p className="mono acciaio vista-carica">Monto la cassa…</p>,
});

export function Scheda({ slug }: { slug: string }) {
  const o = trovaOrologio(slug)!;
  const i = OROLOGI.findIndex((x) => x.slug === slug);
  const prec = OROLOGI[(i + OROLOGI.length - 1) % OROLOGI.length];
  const succ = OROLOGI[(i + 1) % OROLOGI.length];
  const base: Materiale = o.cinturinoBase.startsWith("Bracciale") ? "acciaio" : o.cinturinoBase.startsWith("Camoscio") ? "camoscio" : "pelle";
  const [materiale, setMateriale] = useState<Materiale>(base);
  const [colore, setColore] = useState(COLORI[base][o.slug === "tanaro" ? 0 : 1].id);
  const [incisione, setIncisione] = useState("");
  const [incisa, setIncisa] = useState("");
  const [modo, setModo] = useState<"polso" | "360">("polso");
  const [vista, setVista] = useState<"fronte" | "fianco" | "fondello" | null>(null);
  const [aggiunto, setAggiunto] = useState(false);
  const flipM = useRef<Flip.FlipState | null>(null);
  const flipC = useRef<Flip.FlipState | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const col = COLORI[materiale].find((c) => c.id === colore) ?? COLORI[materiale][0];
  const prezzoExtra = (m: Materiale) => (m === base ? 0 : MATERIALI.find((x) => x.id === m)!.extra);
  const extra = prezzoExtra(materiale);
  const totale = o.prezzo + extra;
  const numero = String(((o.slug.length * 37 + 11) % 90) + 10).padStart(3, "0");

  // indicatori che scivolano da una scelta all'altra (Flip)
  useLayoutEffect(() => {
    registra();
    if (flipM.current) Flip.from(flipM.current, { duration: 0.6, ease: "tp.molla" });
    flipM.current = null;
  }, [materiale]);
  useLayoutEffect(() => {
    if (flipC.current) Flip.from(flipC.current, { duration: 0.6, ease: "tp.molla" });
    flipC.current = null;
  }, [colore, materiale]);

  useLayoutEffect(() => {
    registra();
    const ctx = gsap.context(() => {
      gsap.fromTo(".s-nome .maschera > span", { yPercent: 105 }, { yPercent: 0, duration: 1.1, ease: "tp.molla", delay: 0.15 });
      gsap.fromTo(".s-palco-in", { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.1, ease: "tp.molla", delay: 0.1 });
    });
    return () => ctx.revert();
  }, [slug]);

  const scegliMateriale = (m: Materiale) => {
    if (m === materiale) return;
    flipM.current = Flip.getState(".ind-mat");
    flipC.current = Flip.getState(".ind-col");
    setMateriale(m);
    setColore(COLORI[m][0].id);
  };
  const scegliColore = (c: string) => {
    if (c === colore) return;
    flipC.current = Flip.getState(".ind-col");
    setColore(c);
  };
  const scrivi = (v: string) => {
    const pulito = v.replace(/[^\p{L}\p{N} .,'&·\-]/gu, "").slice(0, INCISIONE_MAX);
    setIncisione(pulito);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setIncisa(pulito), 450);
  };
  const aggiungi = () => {
    carrello.aggiungi({ slug: o.slug, nome: o.nome, prezzo: totale, materiale, colore: col.id, coloreNome: `${MATERIALI.find((m) => m.id === materiale)!.nome} ${col.nome.toLowerCase()}`, incisione: incisione.trim() });
    setAggiunto(true);
  };

  return (
    <main className="scheda avorio-page">
      <section className="s-palco" aria-label={`${o.nome}: anteprima`}>
        <h1 className="s-nome t-xxl" aria-label={`Tempo Perso ${o.nome}`}>
          <span className="maschera"><span>{o.nome}</span></span>
        </h1>
        <p className="s-sopra mono">
          {String(i + 1).padStart(2, "0")} / 05 · {o.diametro} mm · {o.movimento} · {o.riserva} h di riserva
        </p>
        <div className="s-modi" role="tablist" aria-label="Come vederlo">
          <button role="tab" aria-selected={modo === "polso"} className="mono" onClick={() => setModo("polso")}>Al polso · lente</button>
          <button role="tab" aria-selected={modo === "360"} className="mono" onClick={() => setModo("360")}>360°</button>
        </div>
        <div className="s-palco-in">
          {modo === "polso" ? (
            <Polso o={o} materiale={materiale} tinta={col.tinta} />
          ) : (
            <Vista360 o={o} materiale={materiale} tinta={col.tinta} incisione={incisa} vista={vista} />
          )}
        </div>
        {modo === "360" ? (
          <div className="s-viste mono">
            {(["fronte", "fianco", "fondello"] as const).map((v) => (
              <button key={v} onClick={() => setVista(v)} className={vista === v ? "on" : ""}>{v}</button>
            ))}
            <span className="acciaio">trascina per girarlo</span>
          </div>
        ) : (
          <p className="s-viste mono acciaio">Passa sul quadrante: è la lente da banco, 2,6×</p>
        )}
        <nav className="s-altri mono" aria-label="Altri orologi">
          <Link href={`/orologi/${prec.slug}`}>← {prec.nome}</Link>
          <Link href="/collezione">Tutti e cinque</Link>
          <Link href={`/orologi/${succ.slug}`}>{succ.nome} →</Link>
        </nav>
      </section>

      <section className="s-bancone" aria-label="Configura e acquista">
        <div className="s-col">
          <h2 className="mono">1 · Cinturino</h2>
          <div className="s-scelte" role="radiogroup" aria-label="Materiale">
            {MATERIALI.map((m) => (
              <button key={m.id} role="radio" aria-checked={materiale === m.id} className="s-mat" onClick={() => scegliMateriale(m.id)}>
                <span className="t-m">{m.nome}</span>
                <span className="mono acciaio">{prezzoExtra(m.id) ? `+ ${euro(prezzoExtra(m.id))}` : m.id === base ? "di serie" : "incluso"}</span>
                {materiale === m.id && <span className="ind-mat" data-flip-id="mat" />}
              </button>
            ))}
          </div>
          <p className="corpo-s nota">{MATERIALI.find((m) => m.id === materiale)!.nota}.</p>
          <div className="s-colori" role="radiogroup" aria-label="Colore">
            {COLORI[materiale].map((c) => (
              <button key={c.id} role="radio" aria-checked={colore === c.id} onClick={() => scegliColore(c.id)} aria-label={c.nome}>
                <span className="campione" style={{ background: c.tinta }} />
                <span className="mono">{c.nome}</span>
                {colore === c.id && <span className="ind-col" data-flip-id="col" />}
              </button>
            ))}
          </div>
        </div>

        <div className="s-col s-col-incisione">
          <h2 className="mono">2 · Incisione sul fondello</h2>
          <FondelloInciso testo={incisa} nome={o.nome} numero={numero} />
          <label className="campo">
            <span>Testo, fino a {INCISIONE_MAX} caratteri · inclusa</span>
            <input value={incisione} onChange={(e) => scrivi(e.target.value)} maxLength={INCISIONE_MAX} placeholder="Per Giulia, 2026" autoComplete="off" />
          </label>
          <p className="mono acciaio"><span className="cifre">{incisione.length}</span> / {INCISIONE_MAX} · a mano, al pantografo</p>
        </div>

        <div className="s-col s-col-compra">
          <h2 className="mono">3 · Il tuo {o.nome}</h2>
          <p className="s-prezzo cifre">{euro(totale)}</p>
          <p className="mono acciaio">IVA inclusa · {o.pezzi} pezzi al mese · pronto in 5 giorni</p>
          <ul className="s-riepilogo mono-m">
            <li>{o.quadrante}, cassa {o.diametro} mm</li>
            <li>{MATERIALI.find((m) => m.id === materiale)!.nome} {col.nome.toLowerCase()}</li>
            <li>{incisione.trim() ? `Inciso: “${incisione.trim()}”` : "Fondello senza incisione"}</li>
          </ul>
          <button className="corona-btn" onClick={aggiungi}>
            <span className="tacche" /> Aggiungi al carrello
          </button>
          {aggiunto && (
            <p className="mono s-ok" role="status">
              Nel carrello. <Link href="/carrello" className="filo">Vai alla cassa →</Link>
            </p>
          )}
          <ul className="s-garanzie mono">
            <li>Spedizione assicurata gratuita, con firma</li>
            <li>Ritiro in bottega: te lo regoliamo al polso</li>
            <li>Garanzia 3 anni · 14 giorni per il reso</li>
          </ul>
        </div>
      </section>

      <section className="s-racconto">
        <figure className="s-foto34">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/img/orologi/${o.slug}-34.webp`} alt={`Il ${o.nome} di tre quarti, con il profilo della cassa e la corona`} loading="lazy" decoding="async" />
        </figure>
        <div className="s-testo">
          <p className="t-l">{o.riga}</p>
          <p className="corpo">{o.descrizione}</p>
          <dl className="s-tecnica">
            {[
              ["Cassa", o.cassa],
              ["Diametro", `${o.diametro} mm`],
              ["Spessore", `${o.spessore.toLocaleString("it-IT")} mm`],
              ["Movimento", o.movimento],
              ["Calibro", o.calibro],
              ["Riserva di carica", `${o.riserva} ore`],
              ["Impermeabilità", o.impermeabilita],
              ["Vetro", o.vetro],
              ["Cinturino di serie", o.cinturinoBase],
              ["Nella scatola", "Astuccio, certificato di regolazione, cinturino di ricambio"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="mono">{k}</dt>
                <dd className="mono-m">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </main>
  );
}
