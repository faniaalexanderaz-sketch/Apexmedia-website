"use client";
// Lo "scaffale": la nebbia si chiude e restano solo i prodotti, la prova e i contatti. È l'uscita rapida.
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useNegozio } from "@/lib/negozio";
import { PROFUMI, SET_CAMPIONI } from "@data/profumi";
import { BOTTEGA } from "@data/bottega";
import { FLACONI, FOTO } from "@/lib/immagini";
import { euro } from "@/lib/conti";
import { nebbia } from "@/lib/nebbia";
import { gsap, menoMovimento, useMontato } from "@/lib/movimento";
import { scorri } from "@/lib/scorri";
import { Aggiungi } from "./Aggiungi";
import { useVai } from "./Vai";

export function Scaffale() {
  const aperto = useNegozio((s) => s.scaffale);
  const apriScaffale = useNegozio((s) => s.apriScaffale);
  const montato = useMontato();
  const [visibile, setVisibile] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const chiudi = useRef<HTMLButtonElement>(null);
  const vai = useVai();

  useEffect(() => {
    if (!montato) return;
    const rapido = menoMovimento();
    if (aperto) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setVisibile(true);
      scorri.ferma(true);
      nebbia.densita(3.2, false, 3);
      requestAnimationFrame(() => {
        const righe = box.current?.querySelectorAll("[data-entra]");
        if (righe) gsap.fromTo(righe, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: rapido ? 0 : 0.7, stagger: rapido ? 0 : 0.05, ease: "nebbia", delay: rapido ? 0 : 0.2 });
        chiudi.current?.focus();
      });
    } else if (visibile) {
      scorri.ferma(false);
      nebbia.dirada();
      const righe = box.current?.querySelectorAll("[data-entra]");
      gsap.to(righe ?? [], { opacity: 0, y: -10, duration: rapido ? 0 : 0.35, stagger: 0.02, ease: "vapore", onComplete: () => setVisibile(false) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aperto, montato]);

  if (!montato || (!visibile && !aperto)) return null;

  const esci = (href: string) => {
    apriScaffale(false);
    setTimeout(() => vai(href), 200);
  };

  return (
    <div className="scaffale" role="dialog" aria-modal="true" aria-labelledby="scaffale-titolo" ref={box} data-lenis-prevent style={nebbia.attiva ? undefined : { background: "var(--latte)" }}>
      <button ref={chiudi} type="button" className="scaffale__chiudi" onClick={() => apriScaffale(false)}>
        Chiudi <span aria-hidden className="tasto-esc">· Esc</span>
      </button>
      <div className="scaffale__dentro">
        <p className="occhiello" data-entra>
          Negozio
        </p>
        <h2 className="titolo-l" id="scaffale-titolo" data-entra>
          Tutto quello che c&apos;è in bottega.
        </h2>
        <ul className="scaffale__lista">
          {PROFUMI.map((p) => (
            <li key={p.slug} data-entra>
              <Image src={FLACONI[p.slug]} alt="" sizes="60px" id={`sc-${p.slug}`} />
              <div>
                <a href={`/profumi/${p.slug}`} className="scaffale__nome" onClick={(e) => (e.preventDefault(), esci(`/profumi/${p.slug}`))}>
                  {p.nome}
                </a>
                <span className="scaffale__piccolo">
                  {p.note.testa[0]}, {p.note.cuore[0]}, {p.note.fondo[0]} · campioncino 6 €
                </span>
              </div>
              <Aggiungi slug={p.slug} formato="50" sorgente={`sc-${p.slug}`} className="tasto tasto--vuoto scaffale__tasto" etichetta={p.nome}>
                + 50 ml · 95 €
              </Aggiungi>
            </li>
          ))}
          <li data-entra>
            <Image src={FOTO.materie} alt="" sizes="60px" style={{ height: "3rem", width: "3rem", objectFit: "cover" }} id="sc-set" />
            <div>
              <span className="scaffale__nome">Set dei sei campioncini</span>
              <span className="scaffale__piccolo">6 fiale da 2 ml · i 24 € si scalano dal primo flacone</span>
            </div>
            <Aggiungi slug={SET_CAMPIONI.id} formato="set" sorgente="sc-set" className="tasto tasto--vuoto scaffale__tasto">
              + {euro(SET_CAMPIONI.prezzo)}
            </Aggiungi>
          </li>
        </ul>
        <div className="scaffale__info" data-entra>
          <div>
            <p className="occhiello">Provali sulla pelle</p>
            <p style={{ margin: "0 0 0.8rem" }}>Mezz&apos;ora in bottega, gratis, con chi li ha fatti.</p>
            <button type="button" className="collegamento" onClick={() => esci("/prova")}>
              Prenota una prova →
            </button>
          </div>
          <div>
            <p className="occhiello">Bottega</p>
            <p style={{ margin: 0 }}>
              {BOTTEGA.via}, {BOTTEGA.citta}
              <br />
              {BOTTEGA.orari.map((o) => `${o.giorni} ${o.ore}`).join(" · ")}
              <br />
              <a href={`mailto:${BOTTEGA.email}`}>{BOTTEGA.email}</a>
            </p>
          </div>
        </div>
        <p className="nota-demo" style={{ textAlign: "left", marginTop: "2rem" }} data-entra>
          Spedizione gratuita sopra 80 €, altrimenti 6,90 €. {BOTTEGA.consegna}. Demo: nessun dato inviato, nessun pagamento.
        </p>
      </div>
    </div>
  );
}
