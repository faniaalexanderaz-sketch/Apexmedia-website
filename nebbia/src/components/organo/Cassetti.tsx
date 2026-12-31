"use client";
// I cassetti sotto il banco: comporre un accordo, i campioni, il regalo, la prova in bottega, la bottega.
// Il cassetto si tira fuori e il suo contenuto sale; l'organo resta visibile sopra.
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { PROFUMI, SET_CAMPIONI, FORMATI } from "@data/profumi";
import { MATERIE } from "@data/materie";
import { BOTTEGA } from "@data/bottega";
import { useBanco, type Cassetto } from "@/lib/banco";
import { valuta, completo, frase } from "@/lib/accordo";
import { BOCCETTE, FLACONI, FOTO } from "@/lib/immagini";
import { CODICE_SET, euro } from "@/lib/conti";
import { gsap, menoMovimento } from "@/lib/movimento";
import { scorri } from "@/lib/scorri";
import { Aggiungi } from "../Aggiungi";
import { Vai } from "../Vai";

const CASSETTI: { id: Cassetto; nome: string; sotto: string }[] = [
  { id: "componi", nome: "Componi", sotto: "il tuo accordo" },
  { id: "campioni", nome: "Campioni", sotto: `sei fialette · ${euro(SET_CAMPIONI.prezzo)}` },
  { id: "regalo", nome: "Da regalare", sotto: "scatola e biglietto" },
  { id: "prova", nome: "Prova", sotto: "in bottega, su appuntamento" },
  { id: "bottega", nome: "La bottega", sotto: "Via San Lorenzo 21" },
];

export function Cassetti() {
  const aperto = useBanco((s) => s.cassetto);
  const apriCassetto = useBanco((s) => s.apriCassetto);
  const pannello = useRef<HTMLDivElement>(null);
  const [mostrato, setMostrato] = useState<Cassetto | null>(null);

  useEffect(() => {
    const p = pannello.current;
    const rapido = menoMovimento();
    if (aperto) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMostrato(aperto);
      // sul telefono per comporre bisogna vedere l'organo: lo portiamo in cima, sopra il cassetto
      const organo = document.querySelector(".organo-scorre");
      if (aperto === "componi" && innerWidth < 860 && organo) scorri.a(organo.getBoundingClientRect().top + scrollY - 8, true);
      // (e poterla scorrere: i tre gradini non ci stanno tutti sopra il cassetto)
      scorri.ferma(!(aperto === "componi" && innerWidth < 860));
      requestAnimationFrame(() => {
        if (!pannello.current) return;
        gsap.fromTo(pannello.current, { yPercent: 104 }, { yPercent: 0, duration: rapido ? 0 : 0.75, ease: "nebbia" });
        pannello.current.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
      });
    } else if (p) {
      scorri.ferma(false);
      gsap.to(p, { yPercent: 104, duration: rapido ? 0 : 0.5, ease: "vapore", onComplete: () => setMostrato(null) });
    }
  }, [aperto]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && useBanco.getState().cassetto && apriCassetto(null);
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [apriCassetto]);

  return (
    <>
      <nav className="cassetti" aria-label="Cassetti del banco">
        {CASSETTI.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`cassetto${aperto === c.id ? " is-aperto" : ""}`}
            aria-expanded={aperto === c.id}
            aria-controls="cassetto-aperto"
            data-cursore="apri"
            onClick={() => apriCassetto(aperto === c.id ? null : c.id)}
          >
            <span className="cassetto__maniglia" aria-hidden />
            <span className="cassetto__nome">{c.nome}</span>
            <span className="cassetto__sotto">{c.sotto}</span>
          </button>
        ))}
      </nav>
      <p className="avviso-demo">
        Demo realizzata da Apex Media. Attività non reale · nessun dato inviato, nessun pagamento.{" "}
        <a href={BOTTEGA.apex} target="_blank" rel="noopener">
          Demo · Apex Media
        </a>
      </p>

      {mostrato && (
        <div className={`cassetto-aperto cassetto-aperto--${mostrato}`} id="cassetto-aperto" ref={pannello} role="region" aria-label={CASSETTI.find((c) => c.id === mostrato)?.nome}>
          <button type="button" className="cassetto-aperto__chiudi" onClick={() => apriCassetto(null)}>
            Chiudi il cassetto <kbd>Esc</kbd>
          </button>
          {mostrato === "componi" && <Componi />}
          {mostrato === "campioni" && <Campioni />}
          {mostrato === "regalo" && <Regalo />}
          {mostrato === "prova" && <ProvaInBottega />}
          {mostrato === "bottega" && <Bottega />}
        </div>
      )}
    </>
  );
}

function Componi() {
  const accordo = useBanco((s) => s.accordo);
  const { metti, svuota, scegli, apriCassetto } = useBanco.getState();
  const pronto = completo(accordo);
  const esito = pronto ? valuta(accordo)[0] : null;
  return (
    <div className="componi">
      <div className="componi__testo">
        <h2 tabIndex={-1}>Componi il tuo accordo</h2>
        <p>Scegli una boccetta per gradino, direttamente sull&apos;organo: una di testa (davanti), una di cuore (in mezzo), una di fondo (dietro). Ti diciamo quale dei sei profumi ci somiglia di più, e perché.</p>
      </div>
      <ol className="componi__posti">
        {(["testa", "cuore", "fondo"] as const).map((g) => {
          const m = MATERIE.find((x) => x.id === accordo[g]);
          return (
            <li key={g} className={m ? "is-pieno" : ""}>
              <span className="occhio">{g}</span>
              {m ? (
                <>
                  <Image src={BOCCETTE[m.liquido]} alt="" sizes="40px" />
                  <b>{m.nome}</b>
                  <button type="button" className="sottolineato" onClick={() => metti(g, null)}>
                    togli
                  </button>
                </>
              ) : (
                <span className="componi__vuoto">scegli sull&apos;organo</span>
              )}
            </li>
          );
        })}
      </ol>
      <div className="componi__esito" aria-live="polite">
        {esito ? (
          <>
            <p className="occhio">Il tuo accordo somiglia a</p>
            <p className="componi__nome">{esito.profumo.nome}</p>
            <ul>
              {esito.motivi.map((m) => (
                <li key={m.gradino}>{frase(m, esito.profumo.nome)}</li>
              ))}
            </ul>
            <div className="riga-tasti">
              <button
                type="button"
                className="tag tag--pieno"
                onClick={() => {
                  scegli(esito.profumo.slug);
                  apriCassetto(null);
                }}
              >
                Accendi {esito.profumo.nome}
              </button>
              <Aggiungi slug={esito.profumo.slug} formato="2" className="tag" etichetta={esito.profumo.nome}>
                Campioncino · {euro(FORMATI[2].prezzo)}
              </Aggiungi>
              <button type="button" className="sottolineato" onClick={svuota}>
                Ricomincia
              </button>
            </div>
          </>
        ) : (
          <p className="componi__attesa">{Object.values(accordo).filter(Boolean).length} di 3 · le boccette scelte restano segnate sull&apos;organo</p>
        )}
      </div>
    </div>
  );
}

function Campioni() {
  return (
    <div className="cassetto-griglia">
      <div>
        <h2 tabIndex={-1}>Prima provali tutti e sei.</h2>
        <p>{SET_CAMPIONI.descrizione}</p>
        <p>
          {SET_CAMPIONI.scalabile} Il codice è <b>{CODICE_SET}</b> e vale su un flacone da 50 o 100 ml.
        </p>
        <div className="riga-tasti">
          <Aggiungi slug={SET_CAMPIONI.id} formato="set" sorgente="fialette" className="tag tag--pieno" etichetta="Set dei sei campioncini">
            Aggiungi il set · {euro(SET_CAMPIONI.prezzo)}
          </Aggiungi>
        </div>
      </div>
      <div className="fialette" id="fialette" aria-hidden>
        {PROFUMI.map((p) => (
          <div key={p.slug} className="fialetta">
            <Image src={FLACONI[p.slug]} alt="" sizes="70px" />
            <span>{p.numero}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Regalo() {
  return (
    <div className="cassetto-griglia">
      <div>
        <h2 tabIndex={-1}>La scatola grigia, il biglietto scritto a mano.</h2>
        <p>Ogni flacone può partire in una scatola di cartone grigio chiusa da un filo di cotone. Scrivi il biglietto nel carrello: lo ricopiamo noi a mano, con la stilografica, prima di chiudere il pacco.</p>
        <p>La confezione regalo è gratuita. Il prezzo non compare nel pacco.</p>
      </div>
      <div className="cassetto-foto">
        <Image src={FOTO.mani} alt="Due mani aprono una scatola grigia chiusa da un filo di cotone" sizes="(max-width: 860px) 90vw, 420px" placeholder="blur" />
      </div>
    </div>
  );
}

function ProvaInBottega() {
  return (
    <div className="cassetto-griglia">
      <div>
        <h2 tabIndex={-1}>Mezz&apos;ora al banco, con noi.</h2>
        <p>Si provano i sei profumi sulla pelle, non sulla carta, e si guarda come cambiano: la testa nei primi minuti, il fondo prima di uscire. Gratis, su appuntamento, dal martedì al sabato.</p>
        <div className="riga-tasti">
          <Vai href="/prova" className="tag tag--pieno">
            Scegli giorno e ora
          </Vai>
        </div>
      </div>
      <div className="cassetto-foto">
        <Image src={FOTO.materie} alt="Resina, radice d'iris e foglie bagnate sul banco" sizes="(max-width: 860px) 90vw, 420px" placeholder="blur" />
      </div>
    </div>
  );
}

function Bottega() {
  return (
    <div className="cassetto-griglia">
      <div>
        <h2 tabIndex={-1}>Un bancone di legno in Via San Lorenzo.</h2>
        <p>
          {BOTTEGA.via}, {BOTTEGA.citta}. Due passi da piazza della Libertà.
        </p>
        <dl className="orari">
          {BOTTEGA.orari.map((o) => (
            <div key={o.giorni}>
              <dt>{o.giorni}</dt>
              <dd>{o.ore}</dd>
            </div>
          ))}
        </dl>
        <p>
          Scrivici: <a href={`mailto:${BOTTEGA.email}`}>{BOTTEGA.email}</a>
          <br />
          Spedizione in {BOTTEGA.consegna}, gratuita sopra {euro(BOTTEGA.spedizioneGratisDa)}.
        </p>
      </div>
      <div className="cassetto-foto">
        <Image src={FOTO.bottega} alt="Il bancone di legno della bottega con i flaconi in vetrina" sizes="(max-width: 860px) 90vw, 420px" placeholder="blur" />
      </div>
    </div>
  );
}
