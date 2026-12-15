"use client";

import { gsap } from "gsap";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FARMACIA } from "@/lib/dati";
import { coloreDi, euro, RITIRO, SPEDIZIONE } from "@/lib/negozio";
import { controllaNome, controllaTelefono } from "@/lib/prenotazione";
import { Croce } from "../Croce";
import { IconaChiudi, IconaIndietro } from "../Icone";
import { Aggiungi } from "./Aggiungi";
import { svuota, useCarrello, type RigaPiena } from "./carrello";
import { Confezione } from "./Confezione";
import { useNegozio } from "./ContestoNegozio";

type Passo = 1 | 2 | 3 | 4;
type Modo = "ritiro" | "casa";
const ETICHETTE = ["Carrello", "Consegna", "Riepilogo"];

type Dati = {
  modo: Modo;
  nome: string;
  telefono: string;
  email: string;
  via: string;
  cap: string;
  citta: string;
  privacy: boolean;
};

type Ordine = { codice: string; righe: RigaPiena[]; subtotale: number; spedizione: number; modo: Modo; nome: string };

const riduciMovimento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const controllaEmail = (v: string) =>
  !v.trim() ? "Scrivi l’email: ti mandiamo lì la conferma dell’ordine." : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? null : "L’email sembra incompleta: controlla la chiocciola e il punto.";

function errori(d: Dati) {
  const e: Partial<Record<keyof Dati, string>> = {};
  const n = controllaNome(d.nome);
  const t = controllaTelefono(d.telefono);
  const m = controllaEmail(d.email);
  if (n) e.nome = n;
  if (t) e.telefono = t;
  if (m) e.email = m;
  if (d.modo === "casa") {
    if (d.via.trim().length < 5) e.via = "Scrivi via e numero civico.";
    if (!/^\d{5}$/.test(d.cap.trim())) e.cap = "Il CAP ha 5 cifre.";
    if (d.citta.trim().length < 2) e.citta = "Scrivi la città.";
  }
  if (!d.privacy) e.privacy = "Serve il consenso per preparare l’ordine.";
  return e;
}

export function CassettoCarrello() {
  const { aperto, chiudi, origine } = useNegozio();
  const carrello = useCarrello();
  const dialogo = useRef<HTMLDialogElement>(null);
  const pannello = useRef<HTMLDivElement>(null);
  const corpo = useRef<HTMLDivElement>(null);
  const titolo = useRef<HTMLHeadingElement>(null);
  const [passo, setPasso] = useState<Passo>(1);
  const [invio, setInvio] = useState(false);
  const [ordine, setOrdine] = useState<Ordine | null>(null);
  const [dati, setDati] = useState<Dati>({
    modo: "ritiro",
    nome: "",
    telefono: "",
    email: "",
    via: "",
    cap: "",
    citta: "Alessandria",
    privacy: false,
  });
  const [toccati, setToccati] = useState<Partial<Record<keyof Dati, boolean>>>({});

  const spedizione =
    dati.modo === "casa" && carrello.subtotale < SPEDIZIONE.gratisDa ? SPEDIZIONE.costo : 0;
  const totale = carrello.subtotale + spedizione;
  const err = errori(dati);

  // Apertura e chiusura animate del <dialog> nativo: focus intrappolato ed Esc gratis.
  useEffect(() => {
    const d = dialogo.current;
    const p = pannello.current;
    if (!d || !p) return;
    const mobile = window.matchMedia("(max-width: 700px)").matches;
    if (aperto && !d.open) {
      d.showModal();
      document.documentElement.classList.add("bloccato");
      if (!riduciMovimento()) {
        gsap.fromTo(p, mobile ? { yPercent: 100 } : { xPercent: 100 }, { yPercent: 0, xPercent: 0, duration: 0.5, ease: "expo.out" });
        gsap.fromTo(d, { "--velo": 0 }, { "--velo": 1, duration: 0.4 });
      }
      requestAnimationFrame(() => titolo.current?.focus());
    } else if (!aperto && d.open) {
      const fine = () => {
        d.close();
        document.documentElement.classList.remove("bloccato");
        origine.current?.focus?.();
        // Dopo un ordine si riparte dal carrello.
        setPasso((x) => (x === 4 ? 1 : x));
      };
      if (riduciMovimento()) return fine();
      gsap.to(p, { ...(mobile ? { yPercent: 100 } : { xPercent: 100 }), duration: 0.32, ease: "power2.in", onComplete: fine });
      gsap.to(d, { "--velo": 0, duration: 0.3 });
    }
  }, [aperto, origine]);

  const vai = (x: Passo) => {
    const dir = x > passo ? 1 : -1;
    setPasso(x);
    requestAnimationFrame(() => {
      corpo.current?.scrollTo({ top: 0 });
      titolo.current?.focus({ preventScroll: true });
      if (riduciMovimento() || !corpo.current) return;
      gsap.fromTo(
        corpo.current.children,
        { x: 24 * dir, autoAlpha: 0 },
        { x: 0, autoAlpha: 1, duration: 0.4, ease: "power3.out", stagger: 0.04, clearProps: "transform,opacity,visibility" },
      );
    });
  };

  const avantiDaConsegna = () => {
    if (Object.keys(err).length) {
      setToccati({ nome: true, telefono: true, email: true, via: true, cap: true, citta: true, privacy: true });
      const primo = Object.keys(err)[0];
      requestAnimationFrame(() => document.getElementById(`c-${primo}`)?.focus());
      return;
    }
    vai(3);
  };

  const conferma = () => {
    setInvio(true);
    window.setTimeout(
      () => {
        const ora = new Date();
        const codice = `SR-${String(ora.getDate()).padStart(2, "0")}${String(ora.getMonth() + 1).padStart(2, "0")}-${Math.floor(1000 + Math.random() * 9000)}`;
        setOrdine({ codice, righe: carrello.righe, subtotale: carrello.subtotale, spedizione, modo: dati.modo, nome: dati.nome.trim().split(/\s+/)[0] });
        svuota();
        setInvio(false);
        vai(4);
      },
      riduciMovimento() ? 300 : 1100,
    );
  };

  const campo = (k: keyof Dati) => ({
    id: `c-${k}`,
    value: dati[k] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setDati((d) => ({ ...d, [k]: e.target.value })),
    onBlur: () => setToccati((t) => ({ ...t, [k]: true })),
    "aria-invalid": toccati[k] && err[k] ? true : undefined,
    "aria-describedby": toccati[k] && err[k] ? `c-${k}-err` : undefined,
  });
  const errore = (k: keyof Dati) =>
    toccati[k] && err[k] ? (
      <p className="campo-errore" id={`c-${k}-err`}>
        {err[k]}
      </p>
    ) : null;

  const vuoto = carrello.righe.length === 0 && passo < 4;

  return (
    <dialog
      ref={dialogo}
      className="cassetto"
      aria-labelledby="carrello-titolo"
      onCancel={(e) => {
        e.preventDefault();
        chiudi();
      }}
      onClick={(e) => e.target === dialogo.current && chiudi()}
    >
      <div className="cassetto-pannello" ref={pannello}>
        <div className="cassetto-testa">
          <div className="cassetto-riga">
            {passo > 1 && passo < 4 ? (
              <button type="button" className="tasto-icona" onClick={() => vai((passo - 1) as Passo)}>
                <IconaIndietro size={22} />
                <span className="sr-only">Torna a: {ETICHETTE[passo - 2]}</span>
              </button>
            ) : (
              <span className="tasto-segnaposto" />
            )}
            <p id="carrello-titolo" className="cassetto-titolo">
              {passo === 4 ? "Ordine fatto" : "Il tuo carrello"}
            </p>
            <button type="button" className="tasto-icona" onClick={chiudi}>
              <IconaChiudi size={22} />
              <span className="sr-only">Chiudi il carrello</span>
            </button>
          </div>
          {passo < 4 && !vuoto && (
            <ol className="avanzamento avanzamento-3" aria-label="Avanzamento">
              {ETICHETTE.map((e, i) => (
                <li
                  key={e}
                  className={i + 1 < passo ? "fatto" : i + 1 === passo ? "attuale" : undefined}
                  aria-current={i + 1 === passo ? "step" : undefined}
                >
                  <span className="avanzamento-barra" aria-hidden />
                  <span className="avanzamento-etichetta">{e}</span>
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="cassetto-corpo" ref={corpo}>
          {vuoto && (
            <div className="carrello-vuoto">
              <h2 className="passo-titolo" ref={titolo} tabIndex={-1}>
                Il carrello è vuoto.
              </h2>
              <p className="passo-aiuto">
                Aggiungi quello che ti serve: lo prepariamo noi e lo ritiri in farmacia, oppure arriva a casa.
              </p>
              <Link href="/negozio" className="btn btn-corallo" onClick={chiudi}>
                Vai al negozio
              </Link>
            </div>
          )}

          {passo === 1 && !vuoto && (
            <>
              <h2 className="passo-titolo" ref={titolo} tabIndex={-1}>
                {carrello.pezzi === 1 ? "Un prodotto" : `${carrello.pezzi} prodotti`}, {euro(carrello.subtotale)}
              </h2>
              <Soglia manca={carrello.mancaPerGratis} />
              <ul className="righe">
                {carrello.righe.map((r) => (
                  <li key={r.slug} className="riga-carrello">
                    <div className="riga-foto" style={{ background: "var(--crema-2)" }}>
                      <Confezione forma={r.p.forma} colore={coloreDi(r.p)} etichetta={r.p.etichetta} />
                    </div>
                    <div className="riga-testo">
                      <Link href={`/prodotto/${r.slug}`} onClick={chiudi} className="riga-nome">
                        {r.p.nome}
                      </Link>
                      <span className="riga-formato">
                        {r.p.formato} · {euro(r.p.prezzo)}
                      </span>
                      <Aggiungi slug={r.slug} nome={r.p.nome} />
                    </div>
                    <p className="riga-totale">{euro(r.totale)}</p>
                  </li>
                ))}
              </ul>
              {carrello.risparmio > 0 && (
                <p className="risparmio">Con le offerte risparmi {euro(carrello.risparmio)}.</p>
              )}
              <div className="cassetto-azioni">
                <button type="button" className="btn btn-corallo btn-pieno" onClick={() => vai(2)}>
                  Vai alla cassa · {euro(carrello.subtotale)}
                </button>
              </div>
            </>
          )}

          {passo === 2 && !vuoto && (
            <>
              <h2 className="passo-titolo" ref={titolo} tabIndex={-1}>
                Come lo vuoi ricevere?
              </h2>
              <fieldset className="modi">
                <legend className="sr-only">Consegna</legend>
                <label className={`modo${dati.modo === "ritiro" ? " scelto" : ""}`}>
                  <input
                    type="radio"
                    name="modo"
                    checked={dati.modo === "ritiro"}
                    onChange={() => setDati((d) => ({ ...d, modo: "ritiro" }))}
                  />
                  <span className="modo-testo">
                    <strong>Ritiro in farmacia</strong>
                    <span>
                      {RITIRO.testo}. {FARMACIA.via}
                    </span>
                  </span>
                  <span className="modo-prezzo">Gratis</span>
                </label>
                <label className={`modo${dati.modo === "casa" ? " scelto" : ""}`}>
                  <input
                    type="radio"
                    name="modo"
                    checked={dati.modo === "casa"}
                    onChange={() => setDati((d) => ({ ...d, modo: "casa" }))}
                  />
                  <span className="modo-testo">
                    <strong>Consegna a casa</strong>
                    <span>
                      Con corriere in {SPEDIZIONE.giorni}. Gratis da {euro(SPEDIZIONE.gratisDa)}.
                    </span>
                  </span>
                  <span className="modo-prezzo">
                    {carrello.subtotale >= SPEDIZIONE.gratisDa ? "Gratis" : euro(SPEDIZIONE.costo)}
                  </span>
                </label>
              </fieldset>

              <div className={`campo${toccati.nome && err.nome ? " con-errore" : ""}`}>
                <label htmlFor="c-nome">Nome e cognome</label>
                <input {...campo("nome")} autoComplete="name" />
                {errore("nome")}
              </div>
              <div className={`campo${toccati.telefono && err.telefono ? " con-errore" : ""}`}>
                <label htmlFor="c-telefono">Telefono</label>
                <input {...campo("telefono")} type="tel" inputMode="tel" autoComplete="tel" />
                <p className="campo-nota">Ti scriviamo quando è pronto.</p>
                {errore("telefono")}
              </div>
              <div className={`campo${toccati.email && err.email ? " con-errore" : ""}`}>
                <label htmlFor="c-email">Email</label>
                <input {...campo("email")} type="email" inputMode="email" autoComplete="email" />
                {errore("email")}
              </div>
              {dati.modo === "casa" && (
                <>
                  <div className={`campo${toccati.via && err.via ? " con-errore" : ""}`}>
                    <label htmlFor="c-via">Via e numero civico</label>
                    <input {...campo("via")} autoComplete="street-address" />
                    {errore("via")}
                  </div>
                  <div className="campi-due">
                    <div className={`campo${toccati.cap && err.cap ? " con-errore" : ""}`}>
                      <label htmlFor="c-cap">CAP</label>
                      <input {...campo("cap")} inputMode="numeric" autoComplete="postal-code" maxLength={5} />
                      {errore("cap")}
                    </div>
                    <div className={`campo${toccati.citta && err.citta ? " con-errore" : ""}`}>
                      <label htmlFor="c-citta">Città</label>
                      <input {...campo("citta")} autoComplete="address-level2" />
                      {errore("citta")}
                    </div>
                  </div>
                </>
              )}
              <div className="campo-spunta">
                <input
                  id="c-privacy"
                  type="checkbox"
                  checked={dati.privacy}
                  onChange={(e) => setDati((d) => ({ ...d, privacy: e.target.checked }))}
                  aria-invalid={toccati.privacy && err.privacy ? true : undefined}
                  aria-describedby={toccati.privacy && err.privacy ? "c-privacy-err" : undefined}
                />
                <label htmlFor="c-privacy">Usate i miei dati solo per preparare e consegnare l’ordine.</label>
                {errore("privacy")}
              </div>
              <div className="cassetto-azioni">
                <button type="button" className="btn btn-corallo btn-pieno" onClick={avantiDaConsegna}>
                  Continua
                </button>
              </div>
            </>
          )}

          {passo === 3 && !vuoto && (
            <>
              <h2 className="passo-titolo" ref={titolo} tabIndex={-1}>
                Controlla e conferma.
              </h2>
              <ul className="riepilogo-righe">
                {carrello.righe.map((r) => (
                  <li key={r.slug}>
                    <span>
                      {r.q} × {r.p.nome}
                    </span>
                    <span>{euro(r.totale)}</span>
                  </li>
                ))}
              </ul>
              <dl className="conti">
                <div>
                  <dt>Prodotti</dt>
                  <dd>{euro(carrello.subtotale)}</dd>
                </div>
                <div>
                  <dt>{dati.modo === "ritiro" ? "Ritiro in farmacia" : "Spedizione"}</dt>
                  <dd>{spedizione ? euro(spedizione) : "Gratis"}</dd>
                </div>
                <div className="conti-totale">
                  <dt>Totale</dt>
                  <dd>{euro(totale)}</dd>
                </div>
              </dl>
              <div className="consegna-box">
                <p>
                  <strong>{dati.modo === "ritiro" ? "Ritiri in farmacia" : "Arriva a casa"}</strong>
                  <button type="button" className="modifica" onClick={() => vai(2)}>
                    Modifica
                  </button>
                </p>
                <p>
                  {dati.modo === "ritiro"
                    ? `${FARMACIA.via}, ${FARMACIA.cap}. ${RITIRO.testo}.`
                    : `${dati.via}, ${dati.cap} ${dati.citta}. In ${SPEDIZIONE.giorni}.`}
                </p>
                <p>
                  {dati.nome} · {dati.telefono}
                </p>
              </div>
              <p className="pagamento">
                Paghi {dati.modo === "ritiro" ? "al ritiro" : "al corriere"}, con carta o in contanti. Niente dati
                della carta online.
              </p>
              <div className="cassetto-azioni">
                <button
                  type="button"
                  className="btn btn-corallo btn-pieno"
                  onClick={conferma}
                  disabled={invio}
                  aria-busy={invio}
                >
                  {invio ? (
                    <>
                      <Croce size={20} className="croce-attesa" /> Prepariamo l’ordine…
                    </>
                  ) : (
                    <>Conferma l’ordine · {euro(totale)}</>
                  )}
                </button>
              </div>
            </>
          )}

          {passo === 4 && ordine && (
            <div className="conferma">
              <Croce size={56} colori={["#F4D58D", "#2F5D50", "#E8735A", "#2F5D50", "#F4D58D"]} />
              <h2 className="passo-titolo" ref={titolo} tabIndex={-1}>
                Grazie{ordine.nome ? `, ${ordine.nome}` : ""}. Abbiamo ricevuto il tuo ordine.
              </h2>
              <p>
                {ordine.modo === "ritiro"
                  ? "Lo prepariamo subito: ti scriviamo quando puoi passare a prenderlo."
                  : `Lo spediamo entro oggi: arriva in ${SPEDIZIONE.giorni}.`}
              </p>
              <p className="codice">
                <span>Numero d’ordine</span>
                <strong>{ordine.codice}</strong>
              </p>
              <p className="conferma-totale">
                Totale {euro(ordine.subtotale + ordine.spedizione)}, da pagare{" "}
                {ordine.modo === "ritiro" ? "al ritiro" : "al corriere"}.
              </p>
              <div className="cassetto-azioni">
                <button type="button" className="btn btn-inchiostro btn-pieno" onClick={chiudi}>
                  Continua gli acquisti
                </button>
              </div>
              <p className="nota-demo">
                Demo: nessun ordine è stato inviato e nessun pagamento è stato richiesto.
              </p>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}

export function Soglia({ manca }: { manca: number }) {
  const fatto = manca <= 0;
  const quota = Math.min(1, 1 - manca / SPEDIZIONE.gratisDa);
  return (
    <div className="soglia">
      <p>
        {fatto ? (
          <strong>Spedizione gratuita sbloccata.</strong>
        ) : (
          <>
            Ti mancano <strong>{euro(manca)}</strong> per la spedizione gratuita a casa.
          </>
        )}
      </p>
      <span className="soglia-barra" aria-hidden>
        <span style={{ transform: `scaleX(${quota})` }} />
      </span>
    </div>
  );
}
