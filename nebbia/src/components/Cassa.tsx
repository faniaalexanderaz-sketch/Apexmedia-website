"use client";
// Cassa finta in 3 passi: dati, consegna e regalo, pagamento con riepilogo. Nessun dato esce dal browser.
import Image from "next/image";
import { useRef, useState } from "react";
import { codiceCasuale, useNegozio, type Ordine } from "@/lib/negozio";
import { CODICE_SET, euro, nomeRiga, prezzoRiga, riepilogo } from "@/lib/conti";
import { FLACONI, FOTO } from "@/lib/immagini";
import { BOTTEGA } from "@data/bottega";
import { gsap, menoMovimento, useMontato } from "@/lib/movimento";
import { Vai } from "./Vai";

const PASSI = ["Dati", "Consegna e regalo", "Pagamento"];

type Dati = { nome: string; email: string; telefono: string; via: string; cap: string; citta: string };
const VUOTI: Dati = { nome: "", email: "", telefono: "", via: "", cap: "", citta: "" };

export function Cassa() {
  const s = useNegozio();
  const montato = useMontato();
  const [passo, setPasso] = useState(0);
  const [dati, setDati] = useState<Dati>(VUOTI);
  const [consegna, setConsegna] = useState<"casa" | "bottega">("casa");
  const [pagamento, setPagamento] = useState<"carta" | "ritiro">("carta");
  const [errori, setErrori] = useState<Partial<Record<keyof Dati, string>>>({});
  const [fatto, setFatto] = useState<Ordine | null>(null);
  const box = useRef<HTMLDivElement>(null);

  if (!montato)
    return (
      <div className="vuoto" style={{ textAlign: "left" }}>
        <p className="titolo-l" aria-busy="true">Un attimo, apro la cassa…</p>
      </div>
    );

  const r = riepilogo(s.righe, s.codice);
  const spedizione = consegna === "bottega" ? 0 : r.spedizione;
  const totale = r.totale - r.spedizione + spedizione;

  const vaiA = (n: number) => {
    const el = box.current;
    const dopo = () => {
      setPasso(n);
      window.scrollTo({ top: 0 });
      requestAnimationFrame(() => document.getElementById("passo-titolo")?.focus());
    };
    if (!el || menoMovimento()) return dopo();
    gsap.to(el, {
      opacity: 0,
      y: -12,
      duration: 0.35,
      ease: "vapore",
      onComplete: () => {
        dopo();
        gsap.fromTo(el, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.7, ease: "nebbia" });
      },
    });
  };

  const controlla = () => {
    const e: typeof errori = {};
    if (dati.nome.trim().length < 3) e.nome = "Scrivi nome e cognome.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dati.email)) e.email = "Serve un'email valida, ci mandiamo la conferma.";
    if (consegna === "casa") {
      if (dati.via.trim().length < 4) e.via = "Scrivi via e numero civico.";
      if (!/^\d{5}$/.test(dati.cap)) e.cap = "Il CAP ha 5 cifre.";
      if (dati.citta.trim().length < 2) e.citta = "Scrivi la città.";
    }
    setErrori(e);
    return Object.keys(e).length === 0;
  };

  const conferma = () => {
    const contieneSet = s.righe.some((x) => x.formato === "set");
    const o: Ordine = {
      codice: codiceCasuale("NB"),
      data: new Date().toISOString(),
      righe: s.righe,
      totale,
      regalo: s.regalo,
      codiceSet: contieneSet ? CODICE_SET : null,
    };
    s.chiudiOrdine(o);
    setFatto(o);
    window.scrollTo({ top: 0 });
  };

  if (fatto)
    return (
      <div ref={box}>
        <p className="occhiello">Ordine confermato</p>
        <h1 className="titolo-l" tabIndex={-1} id="passo-titolo">
          Grazie, {dati.nome.split(" ")[0] || "a presto"}.
        </h1>
        <p className="testo">Il codice del tuo ordine è</p>
        <p className="conferma-codice">{fatto.codice}</p>
        <div className="testo">
          <p>
            {consegna === "bottega"
              ? `Lo trovi pronto in bottega, ${BOTTEGA.via}, da domani negli orari di apertura.`
              : `Lo spediamo domani. ${BOTTEGA.consegna}.`}{" "}
            {fatto.regalo && "Sarà nella scatola grigia, con il tuo biglietto scritto a mano."}
          </p>
          {fatto.codiceSet && (
            <p>
              Nel set trovi il codice <strong>{fatto.codiceSet}</strong>: usalo sul primo flacone e i 24 € tornano indietro.
            </p>
          )}
          <p>Totale {euro(fatto.totale)}.</p>
        </div>
        <p className="nota-demo" style={{ textAlign: "left" }}>
          Demo: nessun dato inviato, nessun pagamento. L&apos;ordine resta solo in questo browser.
        </p>
        <div className="azioni" style={{ justifyContent: "flex-start" }}>
          <Vai href="/" className="tag">
            Torna all&apos;organo
          </Vai>
        </div>
      </div>
    );

  if (s.righe.length === 0)
    return (
      <div className="vuoto" style={{ textAlign: "left" }}>
        <h1 className="titolo-l">La cassa è vuota.</h1>
        <p className="testo" style={{ fontFamily: "var(--f-mono)", fontSize: "var(--t-testo)" }}>
          Aggiungi un profumo o il set dei campioncini, poi torna qui.
        </p>
        <Vai href="/" className="tag tag--pieno">
          Guarda i sei profumi
        </Vai>
      </div>
    );

  const campo = (k: keyof Dati, etichetta: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}, largo = false) => (
    <label className={`campo ${errori[k] ? "campo--errore" : ""} ${largo ? "largo" : ""}`}>
      {etichetta}
      <input
        value={dati[k]}
        onChange={(e) => setDati({ ...dati, [k]: e.target.value })}
        aria-invalid={!!errori[k]}
        aria-describedby={errori[k] ? `err-${k}` : undefined}
        {...extra}
      />
      {errori[k] && (
        <span className="errore" id={`err-${k}`}>
          {errori[k]}
        </span>
      )}
    </label>
  );

  return (
    <div>
      <ol className="passi" aria-label="Passi della cassa">
        {PASSI.map((p, i) => (
          <li key={p} aria-current={i === passo ? "step" : undefined} className={i < passo ? "fatto" : ""}>
            {i + 1}. {p}
          </li>
        ))}
      </ol>
      <div ref={box}>
        {passo === 0 && (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (controlla()) vaiA(1);
            }}
          >
            <h1 className="titolo-l" tabIndex={-1} id="passo-titolo">
              A chi lo mandiamo?
            </h1>
            <div className="griglia-campi">
              {campo("nome", "Nome e cognome", { autoComplete: "name" }, true)}
              {campo("email", "Email", { type: "email", autoComplete: "email", inputMode: "email" })}
              {campo("telefono", "Telefono (facoltativo, per il corriere)", { type: "tel", autoComplete: "tel" })}
              {consegna === "casa" && (
                <>
                  {campo("via", "Via e numero civico", { autoComplete: "street-address" }, true)}
                  {campo("cap", "CAP", { inputMode: "numeric", autoComplete: "postal-code", maxLength: 5 })}
                  {campo("citta", "Città", { autoComplete: "address-level2" })}
                </>
              )}
            </div>
            <label className="spunta" style={{ marginTop: "1.2rem", fontSize: "var(--t-piccolo)" }}>
              <input type="checkbox" checked={consegna === "bottega"} onChange={(e) => setConsegna(e.target.checked ? "bottega" : "casa")} />
              <span>Lo ritiro in bottega, {BOTTEGA.via} (niente indirizzo, niente spedizione)</span>
            </label>
            <div className="navigazione-passi">
              <Vai href="/" className="collegamento">
                ← Continua a guardare
              </Vai>
              <button type="submit" className="tag tag--pieno">
                Avanti: consegna
              </button>
            </div>
          </form>
        )}

        {passo === 1 && (
          <div>
            <h1 className="titolo-l" tabIndex={-1} id="passo-titolo">
              Come arriva.
            </h1>
            <fieldset className="formati">
              <legend>Consegna</legend>
              <label className="scelta-riga">
                <input type="radio" name="consegna" checked={consegna === "casa"} onChange={() => setConsegna("casa")} />
                <span>
                  Corriere a casa
                  <small>{BOTTEGA.consegna}</small>
                </span>
                <span>{r.gratis ? "gratis" : euro(BOTTEGA.costoSpedizione)}</span>
              </label>
              <label className="scelta-riga">
                <input type="radio" name="consegna" checked={consegna === "bottega"} onChange={() => setConsegna("bottega")} />
                <span>
                  Ritiro in bottega
                  <small>
                    {BOTTEGA.via}, da domani
                  </small>
                </span>
                <span>gratis</span>
              </label>
            </fieldset>
            <fieldset className="formati" style={{ marginTop: "2rem" }}>
              <legend>Regalo</legend>
              <label className="scelta-riga">
                <input type="checkbox" checked={s.regalo} onChange={(e) => s.impostaRegalo(e.target.checked)} />
                <span>
                  Confezione regalo con biglietto
                  <small>Scatola grigia e biglietto scritto a mano. Il prezzo non compare.</small>
                </span>
                <span>gratis</span>
              </label>
            </fieldset>
            {s.regalo && (
              <label className="campo" style={{ marginTop: "1rem" }}>
                Testo del biglietto ({160 - s.biglietto.length} caratteri)
                <textarea value={s.biglietto} maxLength={160} onChange={(e) => s.impostaBiglietto(e.target.value)} placeholder="Per Giulia, che ama le mattine di nebbia." />
              </label>
            )}
            {consegna === "casa" && (!dati.via || !dati.cap) && <p className="errore">Torna indietro e scrivi l&apos;indirizzo di consegna.</p>}
            <div className="navigazione-passi">
              <button type="button" className="collegamento" onClick={() => vaiA(0)}>
                ← Dati
              </button>
              <button
                type="button"
                className="tag tag--pieno"
                onClick={() => {
                  if (consegna === "casa" && !controlla()) return vaiA(0);
                  vaiA(2);
                }}
              >
                Avanti: pagamento
              </button>
            </div>
          </div>
        )}

        {passo === 2 && (
          <div>
            <h1 className="titolo-l" tabIndex={-1} id="passo-titolo">
              Riepilogo e pagamento.
            </h1>
            <ul style={{ listStyle: "none", margin: 0, padding: 0, borderTop: "1px solid var(--linea)" }}>
              {s.righe.map((x) => (
                <li key={x.id} className="riga" style={{ gridTemplateColumns: "2.8rem 1fr auto" }}>
                  <Image src={x.formato === "set" ? FOTO.materie : FLACONI[x.slug]} alt="" sizes="50px" style={x.formato === "set" ? { width: "2.8rem", height: "2.8rem", objectFit: "cover" } : { height: "3.4rem", width: "auto" }} />
                  <span className="riga__nome">
                    {nomeRiga(x)} × {x.qta}
                  </span>
                  <span className="riga__prezzo">{euro(prezzoRiga(x) * x.qta)}</span>
                </li>
              ))}
            </ul>
            <div className="riepilogo">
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
                <span>{consegna === "bottega" ? "Ritiro in bottega" : "Spedizione"}</span>
                <span>{spedizione === 0 ? "gratuita" : euro(spedizione)}</span>
              </div>
              {s.regalo && (
                <div className="conto">
                  <span>Confezione regalo con biglietto</span>
                  <span>gratuita</span>
                </div>
              )}
              <div className="conto conto--totale">
                <span>Totale</span>
                <span>{euro(totale)}</span>
              </div>
              <p className="nota-demo" style={{ textAlign: "left" }}>
                {consegna === "bottega" ? "Ritiro in bottega" : `A ${dati.nome}, ${dati.via}, ${dati.cap} ${dati.citta}`} · conferma a {dati.email}
              </p>
            </div>
            <fieldset className="formati" style={{ marginTop: "2rem" }}>
              <legend>Pagamento (simulato)</legend>
              <label className="scelta-riga">
                <input type="radio" name="pag" checked={pagamento === "carta"} onChange={() => setPagamento("carta")} />
                <span>
                  Carta di pagamento
                  <small>In questa demo non si inseriscono dati di carte: il pagamento è simulato.</small>
                </span>
                <span />
              </label>
              <label className="scelta-riga">
                <input type="radio" name="pag" checked={pagamento === "ritiro"} onChange={() => setPagamento("ritiro")} disabled={consegna !== "bottega"} />
                <span>
                  Paghi al ritiro in bottega
                  <small>{consegna === "bottega" ? "Contanti o carta al bancone." : "Disponibile solo con il ritiro in bottega."}</small>
                </span>
                <span />
              </label>
            </fieldset>
            <div className="navigazione-passi">
              <button type="button" className="collegamento" onClick={() => vaiA(1)}>
                ← Consegna
              </button>
              <button type="button" className="tag tag--ruggine" onClick={conferma}>
                Conferma l&apos;ordine · {euro(totale)}
              </button>
            </div>
            <p className="nota-demo" style={{ textAlign: "right" }}>
              Demo: nessun dato inviato, nessun pagamento.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
