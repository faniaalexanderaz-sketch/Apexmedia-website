"use client";
// Carrello laterale: unico posto dove compare il color ruggine (insieme al tasto del carrello).
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useNegozio } from "@/lib/negozio";
import { CODICE_SET, euro, nomeRiga, prezzoRiga, riepilogo } from "@/lib/conti";
import { FLACONI, FOTO } from "@/lib/immagini";
import { BOTTEGA } from "@data/bottega";
import { gsap, menoMovimento, useMontato } from "@/lib/movimento";
import { scorri } from "@/lib/scorri";
import { useVai } from "./Vai";

export function Carrello() {
  const s = useNegozio();
  const montato = useMontato();
  const pannello = useRef<HTMLDivElement>(null);
  const velo = useRef<HTMLDivElement>(null);
  const chiudi = useRef<HTMLButtonElement>(null);
  const prima = useRef<HTMLElement | null>(null);
  const [visibile, setVisibile] = useState(false);
  const [bozza, setBozza] = useState("");
  const vai = useVai();
  const r = riepilogo(s.righe, s.codice);

  useEffect(() => {
    if (!montato) return;
    const p = pannello.current, v = velo.current;
    if (!p || !v) return;
    const rapido = menoMovimento();
    if (s.aperto) {
      prima.current = document.activeElement as HTMLElement;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setVisibile(true);
      scorri.ferma(true);
      gsap.fromTo(p, { xPercent: 100 }, { xPercent: 0, duration: rapido ? 0 : 0.8, ease: "nebbia" });
      gsap.fromTo(v, { opacity: 0 }, { opacity: 1, duration: rapido ? 0 : 0.6, ease: "nebbia" });
      setTimeout(() => chiudi.current?.focus(), 50);
    } else if (visibile) {
      scorri.ferma(false);
      gsap.to(v, { opacity: 0, duration: rapido ? 0 : 0.45, ease: "vapore" });
      gsap.to(p, {
        xPercent: 100,
        duration: rapido ? 0 : 0.55,
        ease: "vapore",
        onComplete: () => {
          setVisibile(false);
          prima.current?.focus?.();
        },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.aperto, montato]);

  if (!montato) return null;

  const trappola = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab" || !pannello.current) return;
    const f = pannello.current.querySelectorAll<HTMLElement>("button, a, input, textarea");
    const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) {
      e.preventDefault();
      z.focus();
    } else if (!e.shiftKey && document.activeElement === z) {
      e.preventDefault();
      a.focus();
    }
  };

  return (
    <div hidden={!visibile && !s.aperto}>
      <div ref={velo} className="velo" onClick={() => s.apri(false)} aria-hidden />
      <div ref={pannello} className="carrello" role="dialog" aria-modal="true" aria-labelledby="carrello-titolo" onKeyDown={trappola} data-lenis-prevent>
        <div className="carrello__testa">
          <h2 className="carrello__titolo" id="carrello-titolo">
            Carrello
          </h2>
          <button ref={chiudi} type="button" className="collegamento" onClick={() => s.apri(false)}>
            Chiudi
          </button>
        </div>
        <div className="carrello__corpo">
          {s.righe.length === 0 ? (
            <div className="vuoto">
              <p>Il carrello è ancora vuoto.</p>
              <button type="button" className="tasto tasto--vuoto" onClick={() => (s.apri(false), vai("/#capitoli"))}>
                Guarda i sei profumi
              </button>
              <p className="nota-demo" style={{ marginTop: "1.4rem" }}>
                Non sai da dove partire? Il set dei sei campioncini costa 24 € e ti torna indietro sul primo flacone.
              </p>
            </div>
          ) : (
            <>
              <div className="soglia" aria-live="polite">
                {r.gratis ? "Spedizione gratuita: ci siamo." : `Ti mancano ${euro(r.mancano)} per la spedizione gratuita.`}
                <div className="soglia__barra" aria-hidden>
                  <i style={{ transform: `scaleX(${Math.min(1, 1 - r.mancano / BOTTEGA.spedizioneGratisDa)})` }} />
                </div>
              </div>
              <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {s.righe.map((x) => (
                  <li key={x.id} className="riga">
                    <Image src={x.formato === "set" ? FOTO.materie : FLACONI[x.slug]} alt="" sizes="60px" style={x.formato === "set" ? { height: "3.4rem", width: "3.4rem", objectFit: "cover" } : undefined} />
                    <div>
                      <div className="riga__nome">{nomeRiga(x)}</div>
                      <div className="riga__qta">
                        <button type="button" aria-label="Uno in meno" onClick={() => (x.qta > 1 ? s.cambia(x.id, x.qta - 1) : s.togli(x.id))}>
                          −
                        </button>
                        <span aria-label="Quantità">{x.qta}</span>
                        <button type="button" aria-label="Uno in più" onClick={() => s.cambia(x.id, x.qta + 1)}>
                          +
                        </button>
                      </div>
                    </div>
                    <div className="riga__prezzo">
                      {euro(prezzoRiga(x) * x.qta)}
                      <button type="button" className="riga__togli" onClick={() => s.togli(x.id)}>
                        Togli
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="regalo">
                <label className="spunta">
                  <input type="checkbox" checked={s.regalo} onChange={(e) => s.impostaRegalo(e.target.checked)} />
                  <span>
                    Confezione regalo con biglietto, gratuita
                    <br />
                    <small style={{ color: "var(--grafite-3)" }}>Scatola grigia, carta velina e un biglietto scritto a mano da noi in bottega.</small>
                  </span>
                </label>
                {s.regalo && (
                  <label className="campo" style={{ marginTop: "0.8rem" }}>
                    Cosa scriviamo sul biglietto? ({160 - s.biglietto.length} caratteri)
                    <textarea value={s.biglietto} maxLength={160} onChange={(e) => s.impostaBiglietto(e.target.value)} placeholder="Per Giulia, che ama le mattine di nebbia." />
                  </label>
                )}
              </div>
              <form
                className="regalo"
                onSubmit={(e) => {
                  e.preventDefault();
                  s.impostaCodice(bozza.trim() || null);
                }}
              >
                <label className="campo">
                  Hai il codice del set campioni?
                  <span style={{ display: "flex", gap: "0.5rem", alignItems: "stretch" }}>
                    <input value={bozza} onChange={(e) => setBozza(e.target.value)} placeholder={CODICE_SET} autoCapitalize="characters" />
                    <button type="submit" className="tasto tasto--vuoto" style={{ padding: "0 1rem", alignItems: "center", minHeight: 0 }}>
                      Usa
                    </button>
                  </span>
                </label>
                {s.codice && (
                  <p className={r.codiceValido ? "" : "errore"} style={{ margin: "0.5rem 0 0", fontSize: "var(--t-micro)" }} aria-live="polite">
                    {!r.codiceValido
                      ? "Questo codice non esiste. Lo trovi stampato dentro la scatola del set."
                      : r.codiceInattesa
                        ? "Codice valido: si applica appena aggiungi un flacone da 50 o 100 ml."
                        : "Codice applicato: 24 € in meno."}
                  </p>
                )}
              </form>
            </>
          )}
        </div>
        {s.righe.length > 0 && (
          <div className="carrello__piede">
            <div className="conto">
              <span>Subtotale</span>
              <span>{euro(r.subtotale)}</span>
            </div>
            {r.sconto > 0 && (
              <div className="conto">
                <span>Set campioni scalato</span>
                <span>−{euro(r.sconto)}</span>
              </div>
            )}
            <div className="conto">
              <span>Spedizione</span>
              <span>{r.spedizione === 0 ? "gratuita" : euro(r.spedizione)}</span>
            </div>
            <div className="conto conto--totale">
              <span>Totale</span>
              <span>{euro(r.totale)}</span>
            </div>
            <button type="button" className="tasto tasto--ruggine" style={{ justifyContent: "space-between", marginTop: "0.5rem" }} onClick={() => (s.apri(false), vai("/cassa"))}>
              <span>Vai alla cassa</span>
              <span>3 passi →</span>
            </button>
            <p className="nota-demo">Demo: nessun dato inviato, nessun pagamento.</p>
          </div>
        )}
      </div>
    </div>
  );
}
