"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { trovaCapo, euro } from "@data/collezione";
import { MAISON } from "@data/maison";
import { negozio, useNegozio, type Riga } from "@/lib/borsa";
import { fotoCapo } from "@/lib/foto";
import { codice } from "@/lib/ics";
import { registra, gsap, ridotto } from "@/lib/moto";
import { Biglietto } from "@/components/Biglietto";
import { Freccia } from "@/components/Freccia";
import { Badge } from "@/components/guscio/Badge";
import { Scatola } from "./Scatola";
import "./cassa.css";

const PASSI_CASSA = ["Consegna", "Confezione", "Riepilogo"] as const;
type Dati = { nome: string; email: string; modo: "casa" | "boutique"; via: string; cap: string; citta: string };

export function Cassa() {
  const stato = useNegozio();
  const [passo, setPasso] = useState(0);
  const [dati, setDati] = useState<Dati>({ nome: "", email: "", modo: "casa", via: "", cap: "", citta: "" });
  const [errori, setErrori] = useState<Partial<Record<keyof Dati, string>>>({});
  const [ordine, setOrdine] = useState<{ numero: string; righe: Riga[]; totale: number; biglietto: string; regalo: boolean } | null>(null);
  const corpo = useRef<HTMLDivElement>(null);
  const righe = stato.borsa.map((r) => ({ r, c: trovaCapo(r.slug)! })).filter((x) => x.c);
  const totale = righe.reduce((s, x) => s + x.c.prezzo, 0);

  // ogni passo entra da destra, quello vecchio non lampeggia
  useEffect(() => {
    registra();
    const el = corpo.current;
    if (!el || ridotto()) return;
    gsap.fromTo(el.children, { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 0.9, ease: "expo.out", stagger: 0.04 });
  }, [passo]);

  const campo = (k: keyof Dati) => ({
    value: dati[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setDati((d) => ({ ...d, [k]: e.target.value }));
      setErrori((x) => ({ ...x, [k]: undefined }));
    },
    "aria-invalid": !!errori[k],
    "aria-describedby": errori[k] ? `err-${k}` : undefined,
  });

  const avanti = () => {
    if (passo === 0) {
      const e: typeof errori = {};
      if (dati.nome.trim().length < 3) e.nome = "Scrivete nome e cognome.";
      if (!/^\S+@\S+\.\S+$/.test(dati.email.trim())) e.email = "Serve un'email valida, anche inventata: non la usiamo.";
      if (dati.modo === "casa") {
        if (dati.via.trim().length < 4) e.via = "Scrivete via e numero civico.";
        if (!/^\d{5}$/.test(dati.cap.trim())) e.cap = "Il CAP ha cinque cifre.";
        if (dati.citta.trim().length < 2) e.citta = "Scrivete la città.";
      }
      setErrori(e);
      if (Object.keys(e).length) {
        corpo.current?.querySelector<HTMLInputElement>("[aria-invalid='true']")?.focus();
        return;
      }
    }
    setPasso((p) => Math.min(2, p + 1));
    window.scrollTo({ top: 0 });
  };

  const conferma = () => {
    const numero = codice("GR");
    setOrdine({ numero, righe: stato.borsa, totale, biglietto: stato.biglietto, regalo: stato.regalo });
    negozio.svuota();
    window.scrollTo({ top: 0 });
  };

  if (ordine) return <Scatola numero={ordine.numero} righe={ordine.righe} totale={ordine.totale} biglietto={ordine.regalo ? ordine.biglietto : ""} nome={dati.nome.split(" ")[0]} ritiro={dati.modo === "boutique"} />;

  if (!righe.length)
    return (
      <main className="cassa cassa-vuota">
        <h1 className="t-xl">La borsa è vuota.</h1>
        <p className="corpo secondario">Scegliete un capo dalla collezione: la taglia si sceglie nella sua scheda.</p>
        <Link href="/#collezione" className="azione sottolineata">
          Torna alla collezione <Freccia />
        </Link>
      </main>
    );

  return (
    <main className="cassa">
      <div className="cassa-sinistra">
        <h1 className="cassa-titolo t-xl">Cassa</h1>
        <ol className="cassa-passi" aria-label="Passi">
          {PASSI_CASSA.map((p, i) => (
            <li key={p} aria-current={passo === i ? "step" : undefined} className={passo === i ? "ora" : i < passo ? "fatto" : undefined}>
              {i < passo ? (
                <button type="button" className="azione" onClick={() => setPasso(i)}>
                  {i + 1}. {p}
                </button>
              ) : (
                <span className="etichetta">
                  {i + 1}. {p}
                </span>
              )}
            </li>
          ))}
        </ol>

        <div className="cassa-corpo" ref={corpo}>
          {passo === 0 && (
            <>
              <div className="parole" role="radiogroup" aria-label="Come lo ricevete">
                <button type="button" role="radio" aria-checked={dati.modo === "casa"} className={`azione${dati.modo === "casa" ? " sottolineata" : ""}`} onClick={() => setDati((d) => ({ ...d, modo: "casa" }))}>
                  Spedizione assicurata
                </button>
                <button type="button" role="radio" aria-checked={dati.modo === "boutique"} className={`azione${dati.modo === "boutique" ? " sottolineata" : ""}`} onClick={() => setDati((d) => ({ ...d, modo: "boutique" }))}>
                  Ritiro in Corso Roma
                </button>
              </div>
              <Campo etichetta="Nome e cognome" errore={errori.nome} id="nome">
                <input id="nome" autoComplete="name" {...campo("nome")} />
              </Campo>
              <Campo etichetta="Email" errore={errori.email} id="email">
                <input id="email" type="email" autoComplete="email" {...campo("email")} />
              </Campo>
              {dati.modo === "casa" ? (
                <>
                  <Campo etichetta="Via e numero" errore={errori.via} id="via">
                    <input id="via" autoComplete="street-address" {...campo("via")} />
                  </Campo>
                  <div className="due">
                    <Campo etichetta="CAP" errore={errori.cap} id="cap">
                      <input id="cap" inputMode="numeric" autoComplete="postal-code" maxLength={5} {...campo("cap")} />
                    </Campo>
                    <Campo etichetta="Città" errore={errori.citta} id="citta">
                      <input id="citta" autoComplete="address-level2" {...campo("citta")} />
                    </Campo>
                  </div>
                  <p className="piccolo secondario">Corriere assicurato, firma alla consegna. Arriva in 2–3 giorni lavorativi.</p>
                </>
              ) : (
                <p className="piccolo secondario">
                  Pronto in boutique domani dalle 15.30, {MAISON.via}. Lo teniamo da parte dieci giorni.
                </p>
              )}
            </>
          )}

          {passo === 1 && (
            <>
              <label className="scelta">
                <input type="checkbox" checked={stato.regalo} onChange={(e) => negozio.regalo(e.target.checked)} />
                <span>
                  <span className="etichetta">Confezione regalo</span>
                  <br />
                  <span className="piccolo secondario">Scatola nera, velina, nastro di gros-grain. Senza costo.</span>
                </span>
              </label>
              {stato.regalo && (
                <>
                  <label className="campo">
                    <span>Il biglietto, scritto a mano da noi</span>
                    <textarea rows={3} maxLength={180} value={stato.biglietto} onChange={(e) => negozio.regalo(true, e.target.value)} placeholder="Per i tuoi inverni lunghi. M." />
                  </label>
                  <Biglietto testo={stato.biglietto || "Per i tuoi inverni lunghi. M."} />
                  <p className="piccolo secondario">Lo scontrino resta fuori dalla scatola: il prezzo non si vede.</p>
                </>
              )}
              {!stato.regalo && <p className="piccolo secondario">Senza confezione regalo il capo arriva comunque nella scatola, piegato nella velina.</p>}
            </>
          )}

          {passo === 2 && (
            <>
              <dl className="riepilogo-dati">
                <div>
                  <dt className="etichetta">Consegna</dt>
                  <dd className="piccolo">
                    {dati.nome}, {dati.modo === "casa" ? `${dati.via}, ${dati.cap} ${dati.citta}` : `ritiro in ${MAISON.via}`}
                  </dd>
                </div>
                <div>
                  <dt className="etichetta">Confezione</dt>
                  <dd className="piccolo">{stato.regalo ? `Regalo, con biglietto${stato.biglietto ? `: «${stato.biglietto}»` : ""}` : "Scatola e velina"}</dd>
                </div>
                <div>
                  <dt className="etichetta">Pagamento</dt>
                  <dd className="piccolo">Nessuno: è una demo. Nel sito vero qui ci sono carta, bonifico e pagamento in boutique.</dd>
                </div>
              </dl>
            </>
          )}

          <div className="cassa-avanti">
            {passo < 2 ? (
              <button type="button" className="fascia" onClick={avanti}>
                <span>Continua: {PASSI_CASSA[passo + 1].toLowerCase()}</span>
                <Freccia />
              </button>
            ) : (
              <button type="button" className="fascia" onClick={conferma}>
                <span>Conferma l&apos;ordine</span>
                <span className="num">{euro(totale)}</span>
              </button>
            )}
            <p className="piccolo secondario">{MAISON.notaDemo}</p>
          </div>
        </div>
      </div>

      <aside className="cassa-destra" aria-label="La vostra borsa">
        <ul className="cassa-righe">
          {righe.map(({ r, c }) => {
            const f = fotoCapo(c.slug, "fronte");
            return (
              <li key={r.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/_next/image?url=${encodeURIComponent(f.src)}&w=256&q=70`} alt="" width={64} height={92} />
                <div>
                  <p className="t-s">{c.nome}</p>
                  <p className="piccolo secondario">
                    Taglia {r.taglia} · {c.colore}
                  </p>
                </div>
                <p className="piccolo num">{euro(c.prezzo)}</p>
              </li>
            );
          })}
        </ul>
        <dl className="cassa-conto num">
          <div>
            <dt className="piccolo">Capi</dt>
            <dd className="piccolo">{euro(totale)}</dd>
          </div>
          <div>
            <dt className="piccolo">Spedizione assicurata</dt>
            <dd className="piccolo">Gratuita</dd>
          </div>
          <div className="totale">
            <dt className="etichetta">Totale, IVA inclusa</dt>
            <dd className="t-s">{euro(totale)}</dd>
          </div>
        </dl>
        <p className="piccolo secondario">Resi entro 30 giorni, ritiro a domicilio senza costo.</p>
      </aside>
      <div className="cassa-firma">
        <Badge inLinea />
      </div>
    </main>
  );
}

function Campo({ etichetta, errore, id, children }: { etichetta: string; errore?: string; id: string; children: React.ReactNode }) {
  return (
    <div className="campo">
      <label htmlFor={id}>
        <span className="etichetta">{etichetta}</span>
      </label>
      {children}
      {errore && (
        <span className="errore piccolo" id={`err-${id}`}>
          {errore}
        </span>
      )}
    </div>
  );
}
