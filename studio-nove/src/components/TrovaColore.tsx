"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FAMIGLIE, PARTENZE, RISULTATI, TECNICHE, partenza, risultato, type Tecnica } from "@data/colori";
import { LUNGHEZZE, servizio } from "@data/servizi";
import { scheda } from "@/lib/colore";
import { ciocche, fili, MASSA, mescola, ORECCHIO, PROFILO, SPALLE, VISO } from "@/lib/silhouette";
import { durataTesto, euro, useStato } from "./Stato";
import { SceltaLunghezza } from "./Listino";
import { Folio, Titolo } from "./Tipo";
import { movimentoRidotto } from "@/lib/gsap";

const CIOCCHE = ciocche();
const FILI = fili();
const LATTE = "#FAF7F2";
const ESPRESSO = "#141110";

type Mappa = Record<string, string>;

/** Colore di ogni stop di ogni ciocca per la combinazione scelta. */
function tinte(daId: string, aId: string, t: Tecnica): Mappa {
  const s = partenza(daId).hex;
  const r = risultato(aId).hex;
  const m: Mappa = {};
  CIOCCHE.forEach((c, i) => {
    let stop: string[];
    if (t === "pieno") stop = [r[0], r[1], r[1], r[2]];
    else if (t === "balayage")
      stop = c.forte ? [s[0], s[1], mescola(s[2], r[1], 0.75), r[2]] : [s[0], s[1], mescola(s[2], r[1], 0.4), mescola(r[1], r[2], 0.5)];
    else stop = [s[0], mescola(s[1], r[1], 0.12), mescola(s[2], r[1], 0.18), mescola(s[2], r[2], 0.22)];
    stop.forEach((v, k) => (m[`c${i}-${k}`] = v));
    if (i === 1) stop.forEach((v, k) => (m[`m-${k}`] = mescola(v, "#000000", 0.12)));
  });
  FILI.forEach((_, i) => {
    m[`f${i}-0`] = mescola(r[1], s[1], 0.2);
    m[`f${i}-1`] = r[2];
  });
  return m;
}

function useTinteAnimate(obiettivo: Mappa, svg: React.RefObject<SVGSVGElement | null>) {
  const attuale = useRef<Mappa>(obiettivo);
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const stops = [...el.querySelectorAll<SVGStopElement>("stop[data-k]")];
    const partenzaMap = { ...attuale.current };
    const applica = (t: number) => {
      for (const st of stops) {
        const k = st.dataset.k!;
        const v = t >= 1 ? obiettivo[k] : mescola(partenzaMap[k] ?? obiettivo[k], obiettivo[k], t);
        st.setAttribute("stop-color", v);
        attuale.current[k] = v;
      }
    };
    if (movimentoRidotto()) return applica(1);
    let raf = 0;
    const t0 = performance.now();
    const passo = (ora: number) => {
      const x = Math.min(1, (ora - t0) / 900);
      applica(1 - Math.pow(1 - x, 3));
      if (x < 1) raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [obiettivo, svg]);
}

function Silhouette({ mappa, tecnica, svgRef, iniziale }: { mappa: Mappa; tecnica: Tecnica; svgRef: React.RefObject<SVGSVGElement | null>; iniziale: Mappa }) {
  useTinteAnimate(mappa, svgRef);
  return (
    <svg ref={svgRef} viewBox="60 60 360 470" className="silhouette" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Anteprima del colore sulla silhouette">
      <defs>
        {CIOCCHE.map((c, i) => (
          <linearGradient key={i} id={`g-c${i}`} gradientUnits="userSpaceOnUse" x1={c.da[0]} y1={c.da[1]} x2={c.a[0]} y2={c.a[1]}>
            <stop offset="0" data-k={`c${i}-0`} stopColor={iniziale[`c${i}-0`]} />
            <stop offset={c.o1} data-k={`c${i}-1`} stopColor={iniziale[`c${i}-1`]} />
            <stop offset={c.o2} data-k={`c${i}-2`} stopColor={iniziale[`c${i}-2`]} />
            <stop offset="1" data-k={`c${i}-3`} stopColor={iniziale[`c${i}-3`]} />
          </linearGradient>
        ))}
        <linearGradient id="g-m" gradientUnits="userSpaceOnUse" x1="0" y1="84" x2="0" y2="506">
          {[0, 0.32, 0.6, 1].map((o, k) => (
            <stop key={k} offset={o} data-k={`m-${k}`} stopColor={iniziale[`m-${k}`]} />
          ))}
        </linearGradient>
        {FILI.map((x, i) => (
          <linearGradient key={i} id={`g-f${i}`} gradientUnits="userSpaceOnUse" x1={x.da[0]} y1={x.da[1]} x2={x.a[0]} y2={x.a[1]}>
            <stop offset="0" data-k={`f${i}-0`} stopColor={iniziale[`f${i}-0`]} stopOpacity={0.35} />
            <stop offset="1" data-k={`f${i}-1`} stopColor={iniziale[`f${i}-1`]} />
          </linearGradient>
        ))}
      </defs>
      <rect x="60" y="60" width="360" height="470" fill={LATTE} />
      <path d={SPALLE.split(" M")[1] ? `M${SPALLE.split(" M")[1]}` : ""} fill="none" stroke={ESPRESSO} strokeWidth="1.6" strokeLinecap="round" />
      <path d={MASSA} fill="url(#g-m)" />
      <g>
        {CIOCCHE.map((c, i) => (
          <path key={i} d={c.d} fill={`url(#g-c${i})`} />
        ))}
      </g>
      {/* lucentezza e profondità: fili fermi, sempre uguali */}
      <g fill="none" strokeLinecap="round">
        {FILI.map((x, i) => (
          <path key={i} d={x.d} stroke={i % 3 ? LATTE : ESPRESSO} strokeOpacity={i % 3 ? 0.13 : 0.16} strokeWidth={0.8} />
        ))}
      </g>
      {/* babylights: fili sottili di luce, compaiono solo con questa tecnica */}
      <g fill="none" strokeLinecap="round" className="baby" style={{ opacity: tecnica === "babylights" ? 1 : 0 }}>
        {FILI.map((x, i) => (
          <path key={i} d={x.d} stroke={`url(#g-f${i})`} strokeWidth={i % 3 ? 0.8 : 1.5} />
        ))}
      </g>
      <path d={VISO} fill={LATTE} />
      <g fill="none" stroke={ESPRESSO} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d={PROFILO} />
        <path d={SPALLE.split(" M")[0]} />
        <path d={ORECCHIO} />
      </g>
    </svg>
  );
}

function Campione({ hex, nome, name, checked, onChange }: { hex: [string, string, string]; nome: string; name: string; checked: boolean; onChange: () => void }) {
  return (
    <label className={`campione${checked ? " campione--si" : ""}`}>
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      <span className="campione-tinta" style={{ background: `linear-gradient(160deg, ${hex[2]}, ${hex[1]} 45%, ${hex[0]})` }} aria-hidden="true" />
      <span className="campione-nome">{nome}</span>
    </label>
  );
}

export function TrovaColore() {
  const { lunghezza, salvaColore } = useStato();
  const router = useRouter();
  const [da, setDa] = useState("castano-scuro");
  const [a, setA] = useState("miele");
  const [tecnica, setTecnica] = useState<Tecnica>("balayage");
  const [salvo, setSalvo] = useState<"" | "fatto" | "errore">("");
  const svgRef = useRef<SVGSVGElement>(null);
  const mappa = useMemo(() => tinte(da, a, tecnica), [da, a, tecnica]);
  const [iniziale] = useState(() => tinte("castano-scuro", "miele", "balayage"));
  const s = scheda(da, a, tecnica, lunghezza);
  const nomeTecnica = TECNICHE.find((t) => t.id === tecnica)!.nome;

  const portaInConsulenza = () => {
    salvaColore({ da, a, tecnica, frase: s.frase, titolo: `${s.titolo} · ${nomeTecnica}` });
    router.push("/consulenza");
  };

  const scarica = async () => {
    try {
      const { pngColore } = await import("@/lib/png");
      await pngColore(svgRef.current!, { titolo: s.titolo, tecnica: nomeTecnica, scheda: s, lunghezza });
      setSalvo("fatto");
    } catch {
      setSalvo("errore");
    }
  };

  return (
    <section className="pagina trova" id="trova" aria-labelledby="titolo-trova">
      <Folio rubrica="Prova" pagina={8} />
      <header className="trova-apertura">
        <Titolo id="titolo-trova" className="titolo--xl" parti={["Trova il tuo ", { em: "colore" }]} />
        <p className="occhiello">Tre scelte. La silhouette cambia mentre decidi, e sotto ti diciamo quanto ci vuole davvero.</p>
      </header>
      <div className="trova-griglia">
        <div className="trova-vista">
          <Silhouette mappa={mappa} tecnica={tecnica} svgRef={svgRef} iniziale={iniziale} />
          <p className="trova-onesto">È un&apos;anteprima indicativa. Il risultato reale dipende dai tuoi capelli: lo vediamo insieme in consulenza.</p>
        </div>

        <div className="trova-comandi">
          <fieldset className="trova-passo">
            <legend>
              <span className="trova-n">1</span> Parti da
            </legend>
            <div className="campioni campioni--6">
              {PARTENZE.map((p) => (
                <Campione key={p.id} hex={p.hex} nome={p.nome} name="partenza" checked={da === p.id} onChange={() => setDa(p.id)} />
              ))}
            </div>
          </fieldset>

          <fieldset className="trova-passo">
            <legend>
              <span className="trova-n">2</span> Vuoi arrivare a
            </legend>
            {FAMIGLIE.map((fam) => (
              <div className="famiglia" key={fam}>
                <p className="famiglia-nome">{fam}</p>
                <div className="campioni campioni--3">
                  {RISULTATI.filter((r) => r.famiglia === fam).map((r) => (
                    <Campione key={r.id} hex={r.hex} nome={r.nome} name="risultato" checked={a === r.id} onChange={() => setA(r.id)} />
                  ))}
                </div>
              </div>
            ))}
          </fieldset>

          <fieldset className="trova-passo">
            <legend>
              <span className="trova-n">3</span> Con quale tecnica
            </legend>
            <div className="tecniche">
              {TECNICHE.map((t) => (
                <label key={t.id} className={`tecnica-scelta${tecnica === t.id ? " tecnica-scelta--si" : ""}`}>
                  <input type="radio" name="tecnica" className="sr-only" checked={tecnica === t.id} onChange={() => setTecnica(t.id)} />
                  <span className="tecnica-scelta-nome">{t.nome}</span>
                  <span className="tecnica-scelta-spiega">{t.spiega}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="scheda" aria-live="polite">
            <p className="scheda-frase">{s.frase}</p>
            {s.avviso && <p className="scheda-avviso">{s.avviso}</p>}
            <dl className="scheda-dati">
              <div>
                <dt>Difficoltà</dt>
                <dd>{s.difficolta}</dd>
              </div>
              <div>
                <dt>Prima seduta</dt>
                <dd>{durataTesto(s.durata)}</dd>
              </div>
              <div>
                <dt>Cosa prenoti</dt>
                <dd>{s.servizi.map((id) => servizio(id).nome).join(" + ")}</dd>
              </div>
            </dl>
            <SceltaLunghezza id="lung-trova" compatta />
            <table className="scheda-prezzi">
              <caption className="etichetta">Fascia di prezzo{s.sedute > 1 ? `, tutte le ${s.sedute} sedute` : ""}</caption>
              <tbody>
                {s.prezzi.map((p) => (
                  <tr key={p.lunghezza} className={p.lunghezza === lunghezza ? "attiva" : ""}>
                    <th scope="row">{LUNGHEZZE.find((l) => l.id === p.lunghezza)!.nome}</th>
                    <td>{p.da === p.a ? `da ${euro(p.da)}` : `${euro(p.da)} – ${euro(p.a)}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="etichetta">Per mantenerlo</p>
            <ul className="scheda-cura">
              {s.mantenimento.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
            <div className="scheda-azioni">
              <button className="bottone bottone--rame" onClick={portaInConsulenza}>
                Prenota una consulenza colore
              </button>
              <button className="bottone bottone--linea" onClick={scarica}>
                Salva il mio colore
              </button>
            </div>
            <p className="scheda-esito" role="status">
              {salvo === "fatto" ? "Immagine salvata: la trovi nei download." : salvo === "errore" ? "Non sono riuscito a creare l'immagine. Riprova tra un attimo." : ""}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
