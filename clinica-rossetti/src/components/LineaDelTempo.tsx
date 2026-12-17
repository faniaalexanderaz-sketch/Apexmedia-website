"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CLINICA, REPERIBILITA, URGENZE } from "@data/clinica";
import { TAPPE, type Riga, type Specie, type Tappa } from "@data/tappe";
import { fruscio } from "@/lib/audio";
import { posizioneRighello } from "@/lib/eta";
import { ScrollTrigger, alPrimoGesto, gsap, motoRidotto, prendiLenis, registraPreparazione, registra } from "@/lib/moto";
import { Foto } from "./Foto";
import { useStato } from "./Stato";

const N = TAPPE.length + 1;
const ALTEZZA_MAX: Record<Specie, number> = { cane: 62, gatto: 28 };
const PASSO_CM: Record<Specie, number> = { cane: 20, gatto: 10 };
/** Quota dell'altezza della fotografia a cui cade il garrese. */
const GARRESE = 0.8;
const RAZZA: Record<Specie, string> = { cane: "Labrador retriever", gatto: "Gatto europeo" };

const pos = (anni: number) => posizioneRighello(anni * 12);
const TACCHE_GRANDI: { p: number; testo: string }[] = [
  { p: pos(0), testo: "0" },
  { p: pos(0.5), testo: "6 mesi" },
  { p: pos(1), testo: "1 anno" },
  { p: pos(3), testo: "3" },
  { p: pos(5), testo: "5" },
  { p: pos(7), testo: "7" },
  { p: pos(10), testo: "10" },
  { p: pos(14), testo: "14" },
  { p: pos(18), testo: "18 anni" },
];
const TACCHE_PICCOLE: number[] = [
  ...[1, 2, 3, 4, 5, 7, 8, 9, 10, 11].map((m) => posizioneRighello(m)),
  ...[2, 4, 6, 8, 9, 11, 12, 13, 15, 16, 17].map(pos),
];

const GRUPPI = ["Visite", "Vaccini", "Esami"] as const;

function Gruppo({ titolo, righe, aperto }: { titolo: string; righe: Riga[]; aperto: boolean }) {
  return (
    <div className="gruppo" data-aperto={aperto || undefined}>
      <h4 className="gruppo-titolo">{titolo}</h4>
      <ul className="righe">
        {righe.map((r) => (
          <li className="riga" key={r.nome}>
            <span className="riga-nome">{r.nome}</span>
            <span className="riga-quando">{r.quando}</span>
            <span className="riga-prezzo">{r.prezzo}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

type PropsStrato = { tappa: Tappa; indice: number; specie: Specie; subito: boolean; uscente: boolean; gruppo: number; scegliGruppo: (g: number) => void };

function Strato({ tappa, indice, specie, subito, uscente, gruppo, scegliGruppo }: PropsStrato) {
  const { scheda, eta, prenota, apriCalendario } = useStato();
  const c = tappa.contenuto[specie];
  const qui = eta?.tappa === indice && scheda;
  const max = ALTEZZA_MAX[specie];
  const tacche = useMemo(() => {
    const t: number[] = [];
    for (let cm = PASSO_CM[specie]; cm < max; cm += PASSO_CM[specie]) t.push(cm);
    return t;
  }, [specie, max]);
  return (
    <div className="tappa-strato" data-specie={specie} inert={uscente} aria-hidden={uscente || undefined}>
      <figure className="tappa-foto">
        <div className="tappa-foto-in">
          <div className="tappa-palco">
            <div className="scala" aria-hidden="true">
              {tacche.map((cm) => (
                <span key={cm} style={{ bottom: `${(cm / max) * 100}%` }}>
                  {cm} cm
                </span>
              ))}
            </div>
            <div className="tappa-animale" style={{ height: `${(c.altezza / max / GARRESE) * 100}%` }}>
              <Foto nome={tappa.foto[specie]} alt={`${c.didascalia}, fotografato di tre quarti su fondale chiaro.`} sizes="(max-width: 820px) 80vw, 40vw" subito={subito} />
            </div>
          </div>
          <p className="mano tappa-nota">{c.nota}</p>
        </div>
        <figcaption className="t-micro">
          {c.didascalia}. Altezza al garrese {c.altezza} cm.
        </figcaption>
      </figure>
      <div className="tappa-testo">
        <p className="tappa-intervallo">
          {tappa.intervallo} · {RAZZA[specie]}
        </p>
        <h3 className="tappa-nome">
          <span>{tappa.nome}</span>
        </h3>
        {qui && (
          <p className="tappa-qui">
            Età attuale di {scheda.nome}: {eta.testo}.
          </p>
        )}
        <p className="tappa-guida">{c.guida}</p>
        {/* Su telefoni e schermi bassi si legge un gruppo alla volta. */}
        <div className="gruppi-scelta" role="group" aria-label="Cosa mostrare">
          {GRUPPI.map((g, i) => (
            <button key={g} type="button" aria-pressed={gruppo === i} onClick={() => scegliGruppo(i)}>
              {g}
            </button>
          ))}
        </div>
        <Gruppo titolo="Visite" righe={c.visite} aperto={gruppo === 0} />
        <Gruppo titolo="Vaccini" righe={c.vaccini} aperto={gruppo === 1} />
        <Gruppo titolo="Esami consigliati" righe={c.esami} aperto={gruppo === 2} />
        <div className="tappa-azioni">
          <button type="button" className="pillola" onClick={() => prenota(c.motivo)}>
            {c.azione}
          </button>
          {scheda?.nascita && (
            <button type="button" className="link" onClick={() => apriCalendario(true)}>
              Calendario vaccinale di {scheda.nome}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ProntoSoccorso() {
  return (
    <article className="tappa tappa--soccorso" id="pronto-soccorso" aria-labelledby="titolo-soccorso">
      <div className="soccorso">
        <div className="soccorso-numero">
          <p className="tappa-intervallo">A ogni età · fuori dall&apos;orario di apertura</p>
          <h3 className="tappa-nome" id="titolo-soccorso" tabIndex={-1}>
            <span>Pronto soccorso</span>
          </h3>
          <p className="soccorso-telefono">
            <a href={`tel:${CLINICA.prontoSoccorsoLink}`}>{CLINICA.prontoSoccorso}</a>
          </p>
          <p className="t-micro">Numero dimostrativo. Risponde il veterinario reperibile, che arriva in clinica entro 30 minuti.</p>
          <dl className="soccorso-orari">
            {REPERIBILITA.map((r) => (
              <div key={r.giorni}>
                <dt>{r.giorni}</dt>
                <dd>{r.orari}</dd>
              </div>
            ))}
          </dl>
          <p className="soccorso-nota">Durante l&apos;orario di apertura le urgenze si presentano direttamente in accettazione e hanno la precedenza.</p>
        </div>
        <div className="soccorso-casi">
          <h4 className="gruppo-titolo">Cinque situazioni in cui telefonare subito</h4>
          <ol>
            {URGENZE.map((u) => (
              <li key={u.titolo}>
                <strong>{u.titolo}</strong>
                <span>{u.testo}</span>
              </li>
            ))}
          </ol>
          <p className="soccorso-nota">
            L&apos;elenco non è completo. In caso di dubbio conviene telefonare: il veterinario valuta al telefono se la visita è urgente.
          </p>
        </div>
      </div>
    </article>
  );
}

export function LineaDelTempo() {
  const { specie, scheda, eta, vaiA } = useStato();
  const sezione = useRef<HTMLElement>(null);
  const pista = useRef<HTMLDivElement>(null);
  const nastro = useRef<HTMLDivElement>(null);
  const corrente = useRef(0);
  const [indice, setIndice] = useState(0);
  const [strati, setStrati] = useState<{ attiva: Specie; uscente: Specie | null }>({ attiva: specie, uscente: null });
  const [fissa, setFissa] = useState(false);
  const [gruppo, setGruppo] = useState(0);

  // Cambio Cane / Gatto: il nuovo strato scende come una tenda sopra il vecchio.
  if (strati.attiva !== specie && strati.uscente === null) setStrati({ attiva: specie, uscente: strati.attiva });

  useEffect(() => {
    if (strati.uscente === null) return;
    const fine = () => setStrati((s) => ({ attiva: s.attiva, uscente: null }));
    const nuovi = sezione.current?.querySelectorAll<HTMLElement>(`.tappa-strato[data-specie="${strati.attiva}"]`);
    if (!nuovi?.length || motoRidotto() || !fissa) {
      fine();
      return;
    }
    const t = gsap.fromTo(nuovi, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.85, ease: "tenda", onComplete: fine, clearProps: "clipPath" });
    return () => {
      t.kill();
    };
  }, [strati, fissa]);

  // Sezione pinnata: lo scroll verticale fa scorrere le tappe in orizzontale.
  useEffect(() => {
    registra();
    const sez = sezione.current, p = pista.current, n = nastro.current;
    // Schermi troppo bassi per contenere una tappa: le tappe restano una sotto l'altra.
    const basso = window.innerHeight < (window.innerWidth < 820 ? 600 : 560);
    if (!sez || !p || !n || motoRidotto() || basso) return;
    let ctx: gsap.Context | null = null;
    // Il pin si monta al primo gesto (o quando si salta a una tappa): il primo caricamento non lo paga.
    const monta = () => {
      if (ctx) return;
      setFissa(true);
      sez.dataset.fissa = "1";
      const pannelli = gsap.utils.toArray<HTMLElement>(".tappa", p);
      const viste = new Set<number>();
      ctx = gsap.context(() => {
        const lungo = () => p.scrollWidth - window.innerWidth;
        const unita = () => parseFloat(getComputedStyle(n).getPropertyValue("--u")) || 300;
        const righello = (pr: number) => gsap.set(n, { x: window.innerWidth / 2 - (pr + 0.5) * unita() });
        const segna = (i: number) => {
          if (viste.has(i) || !pannelli[i]) return;
          viste.add(i);
          pannelli[i].dataset.vista = "1";
        };
        const tween = gsap.to(p, { x: () => -lungo(), ease: "none" });
        let agganciando = false;
        const st = ScrollTrigger.create({
          id: "eta",
          animation: tween,
          trigger: sez,
          start: "top top",
          end: () => `+=${lungo() * (window.innerWidth < 820 ? 1.6 : 1)}`,
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: (self) => righello(self.progress * (N - 1)),
          onUpdate: (self) => {
            const pr = self.progress * (N - 1);
            righello(pr);
            const i = Math.round(pr);
            segna(i);
            if (i !== corrente.current) {
              corrente.current = i;
              setIndice(i);
              fruscio();
            }
          },
        });
        ScrollTrigger.create({ trigger: sez, start: "top 55%", onEnter: () => segna(0) });
        pannelli.forEach((pan, i) => {
          const foto = pan.querySelectorAll(".tappa-foto");
          if (!foto.length || i === 0) return;
          gsap.fromTo(foto, { scale: 0.9 }, { scale: 1, ease: "none", scrollTrigger: { trigger: pan, containerAnimation: tween, start: "left right", end: "left left", scrub: true } });
        });
        // Aggancio: quando lo scroll si ferma tra due tappe, si posa sulla più vicina.
        const aggancia = () => {
          if (agganciando || !st.isActive) return;
          const y = window.scrollY;
          const passo = (st.end - st.start) / (N - 1);
          const meta = st.start + Math.round((y - st.start) / passo) * passo;
          if (Math.abs(meta - y) < 3 || y <= st.start + 2 || y >= st.end - 2) return;
          agganciando = true;
          const lenis = prendiLenis();
          if (lenis) lenis.scrollTo(meta, { duration: 0.6, onComplete: () => (agganciando = false) });
          else {
            window.scrollTo({ top: meta, behavior: "smooth" });
            setTimeout(() => (agganciando = false), 600);
          }
        };
        ScrollTrigger.addEventListener("scrollEnd", aggancia);
        return () => ScrollTrigger.removeEventListener("scrollEnd", aggancia);
      }, sez);
      // Il pin aggiunge altezza: le entrate delle viste sotto vanno ricalcolate.
      ScrollTrigger.refresh();
    };
    const annulla = alPrimoGesto(monta);
    const togli = registraPreparazione(monta);
    return () => {
      annulla();
      togli();
      ctx?.revert();
      delete sez.dataset.fissa;
    };
  }, []);

  const speciePresenti: Specie[] = strati.uscente ? [strati.uscente, strati.attiva] : [strati.attiva];

  return (
    <section className="tempo" id="eta" ref={sezione} aria-labelledby="titolo-eta">
      <h2 className="visuallyhidden" id="titolo-eta" tabIndex={-1}>
        Le età della vita: cosa serve in ogni fase
      </h2>
      <div className="righello" aria-hidden={fissa ? undefined : true}>
        <div className="righello-nastro" ref={nastro}>
          {TAPPE.map((t, i) => (
            <button key={t.id} type="button" className="righello-tappa" style={{ left: `calc(${i} * var(--u))` }} aria-current={indice === i ? "step" : undefined} onClick={() => vaiA(`tappa-${i}`)}>
              {t.nome}
            </button>
          ))}
          <button type="button" className="righello-tappa righello-tappa--soccorso" style={{ left: `calc(${N - 1} * var(--u))` }} aria-current={indice === N - 1 ? "step" : undefined} onClick={() => vaiA("pronto-soccorso")}>
            Pronto soccorso
          </button>
          <div className="righello-scala" aria-hidden="true">
            {TACCHE_PICCOLE.map((p, i) => (
              <i key={i} className="tacca" style={{ left: `calc(${p} * var(--u))` }} />
            ))}
            {TACCHE_GRANDI.map((t) => (
              <span key={t.testo} className="tacca tacca--grande" style={{ left: `calc(${t.p} * var(--u))` }}>
                <b>{t.testo}</b>
              </span>
            ))}
            <span className="righello-rosso" style={{ left: `calc(${N - 1} * var(--u))` }} />
          </div>
          {eta && scheda && (
            <span className="righello-animale" style={{ left: `calc(${eta.posizione} * var(--u))` }}>
              <b>
                {scheda.nome}, {eta.testo}
              </b>
            </span>
          )}
        </div>
        <span className="righello-indice" aria-hidden="true" />
      </div>
      <div className="tempo-pista" ref={pista}>
        {TAPPE.map((t, i) => (
          <article className="tappa" id={`tappa-${i}`} key={t.id} aria-label={`${t.nome}, ${t.intervallo.toLowerCase()}`}>
            {speciePresenti.map((s) => (
              <Strato key={s} tappa={t} indice={i} specie={s} subito={false} uscente={s === strati.uscente} gruppo={gruppo} scegliGruppo={setGruppo} />
            ))}
          </article>
        ))}
        <ProntoSoccorso />
      </div>
    </section>
  );
}
