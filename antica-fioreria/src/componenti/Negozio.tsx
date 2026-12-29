"use client";

/* Il carrello: stato condiviso da tutto il sito, salvato nel browser con la stessa chiave
   e lo stesso formato del sito precedente (afc-cart), così i carrelli aperti restano validi. */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Listino } from "@/lib/catalogo";
import { euro } from "@/lib/testo";
import { evento } from "@/lib/traccia";

export interface Riga {
  slug: string | null; taglia: string | null; nome: string; prezzo: number; qty: number; spedizione: number; extra?: string;
}
export interface Extra { id: string; nome: string; prezzo: number }
interface Regole { soglia: number; extra: Extra[] }

interface Stato {
  righe: Riga[]; pronto: boolean; aperto: boolean; biglietto: string; listino: Listino; regole: Regole;
  pezzi: number; subtotale: number; spedizione: number; mancaAllaSoglia: number | null;
  aggiungi(r: { id: string; taglia: string }): void;
  aggiungiExtra(id: string): void;
  quantita(indice: number, qty: number): void;
  togli(indice: number): void;
  svuota(): void;
  scriviBiglietto(t: string): void;
  apri(): void; chiudi(): void;
}

const Contesto = createContext<Stato | null>(null);
export function useNegozio(): Stato {
  const s = useContext(Contesto);
  if (!s) throw new Error("useNegozio fuori dal Negozio");
  return s;
}

const CHIAVE = "afc-cart";
const CHIAVE_BIGLIETTO = "afc-biglietto";
export const MAX_BIGLIETTO = 200;

/** Spedizione come la calcola il server: la riga più cara, gratuita sopra la soglia (le tariffe fisse restano). */
export function calcolaSpedizione(righe: Riga[], merce: number, soglia: number): number {
  const s = righe.reduce((m, r) => Math.max(m, r.spedizione || 12), 0);
  return s > 0 && s <= 15 && merce >= soglia ? 0 : s;
}

function articolo(r: Riga) {
  return { item_id: r.slug || r.extra || r.nome, item_name: r.nome, item_variant: r.taglia || undefined, price: r.prezzo, quantity: r.qty };
}

export function Negozio({ listino, regole, children }: { listino: Listino; regole: Regole; children: React.ReactNode }) {
  const [righe, setRighe] = useState<Riga[]>([]);
  const [pronto, setPronto] = useState(false);
  const [aperto, setAperto] = useState(false);
  const [biglietto, setBiglietto] = useState("");

  // lettura dal browser, con i prezzi riallineati al catalogo di oggi
  useEffect(() => {
    try {
      const salvate: Riga[] = JSON.parse(localStorage.getItem(CHIAVE) || "[]");
      const buone = (Array.isArray(salvate) ? salvate : []).filter((r) => r && typeof r.nome === "string" && r.qty > 0).map((r) => {
        const voce = r.slug ? listino[r.slug] : null;
        const t = voce && voce.t[r.taglia || "U"];
        return t ? { ...r, prezzo: t[0], spedizione: t[1] } : r;
      });
      setRighe(buone);
      setBiglietto((localStorage.getItem(CHIAVE_BIGLIETTO) || "").slice(0, MAX_BIGLIETTO));
    } catch { /* carrello illeggibile: si riparte da vuoto */ }
    setPronto(true);
  }, [listino]);

  useEffect(() => {
    if (!pronto) return;
    try { localStorage.setItem(CHIAVE, JSON.stringify(righe)); } catch { /* spazio pieno o navigazione privata */ }
  }, [righe, pronto]);

  const aggiungi = useCallback(({ id, taglia }: { id: string; taglia: string }) => {
    const voce = listino[id];
    const t = voce?.t[taglia];
    if (!voce || !t) return;
    const unica = taglia === "U";
    const nome = unica ? voce.n : `${voce.n} (${t[2]})`;
    setRighe((v) => {
      const i = v.findIndex((r) => r.slug === id && (r.taglia || "U") === taglia);
      if (i >= 0) return v.map((r, k) => (k === i ? { ...r, qty: Math.min(20, r.qty + 1) } : r));
      return [...v, { slug: id, taglia: unica ? null : taglia, nome, prezzo: t[0], qty: 1, spedizione: t[1] }];
    });
    evento("add_to_cart", { value: t[0], items: [{ item_id: id, item_name: voce.n, item_variant: unica ? undefined : taglia, price: t[0], quantity: 1 }] });
    setAperto(true);
  }, [listino]);

  const aggiungiExtra = useCallback((id: string) => {
    const e = regole.extra.find((x) => x.id === id);
    if (!e) return;
    setRighe((v) => (v.some((r) => r.extra === id) ? v : [...v, { slug: null, taglia: null, extra: id, nome: e.nome, prezzo: e.prezzo, qty: 1, spedizione: 12 }]));
    evento("add_to_cart", { value: e.prezzo, items: [{ item_id: id, item_name: e.nome, price: e.prezzo, quantity: 1 }] });
  }, [regole.extra]);

  const quantita = useCallback((indice: number, qty: number) => {
    setRighe((v) => v.map((r, k) => (k === indice ? { ...r, qty: Math.max(1, Math.min(20, qty)) } : r)));
  }, []);
  const togli = useCallback((indice: number) => {
    setRighe((v) => {
      const r = v[indice];
      if (r) evento("remove_from_cart", { value: r.prezzo * r.qty, items: [articolo(r)] });
      return v.filter((_, k) => k !== indice);
    });
  }, []);
  const svuota = useCallback(() => {
    setRighe([]);
    setBiglietto("");
    try { localStorage.removeItem(CHIAVE_BIGLIETTO); localStorage.removeItem("afc-coupon-attivo"); } catch { /* niente */ }
  }, []);
  const scriviBiglietto = useCallback((t: string) => {
    const testo = t.slice(0, MAX_BIGLIETTO);
    setBiglietto(testo);
    try { localStorage.setItem(CHIAVE_BIGLIETTO, testo); } catch { /* niente */ }
  }, []);
  const apri = useCallback(() => setAperto(true), []);
  const chiudi = useCallback(() => setAperto(false), []);

  const stato = useMemo<Stato>(() => {
    const subtotale = righe.reduce((s, r) => s + r.prezzo * r.qty, 0);
    const spedizione = righe.length ? calcolaSpedizione(righe, subtotale, regole.soglia) : 0;
    const base = righe.reduce((m, r) => Math.max(m, r.spedizione || 12), 0);
    const mancaAllaSoglia = !righe.length || base > 15 ? null : Math.max(0, regole.soglia - subtotale);
    return {
      righe, pronto, aperto, biglietto, listino, regole,
      pezzi: righe.reduce((s, r) => s + r.qty, 0), subtotale, spedizione, mancaAllaSoglia,
      aggiungi, aggiungiExtra, quantita, togli, svuota, scriviBiglietto, apri, chiudi,
    };
  }, [righe, pronto, aperto, biglietto, listino, regole, aggiungi, aggiungiExtra, quantita, togli, svuota, scriviBiglietto, apri, chiudi]);

  return (
    <Contesto.Provider value={stato}>
      {children}
      <PannelloCarrello />
    </Contesto.Provider>
  );
}

/* ---------- La voce «Carrello» nella testata ---------- */
export function VoceCarrello() {
  const { pezzi, apri, pronto } = useNegozio();
  const n = pronto ? pezzi : 0;
  return (
    <button type="button" onClick={apri} aria-haspopup="dialog">
      Carrello<span className="testata__conta">{n}</span><span className="solo-lettori">{n === 1 ? " articolo" : " articoli"}</span>
    </button>
  );
}

/* ---------- Il pannello laterale ---------- */
function PannelloCarrello() {
  const c = useNegozio();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (c.aperto && !d.open) {
      d.showModal();
      evento("view_cart", { value: c.subtotale, items: c.righe.map(articolo) });
    }
    if (!c.aperto && d.open) d.close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.aperto]);

  const extraLiberi = c.regole.extra.filter((e) => !c.righe.some((r) => r.extra === e.id));
  const soglia = c.regole.soglia;
  const avanzamento = c.mancaAllaSoglia === null ? 0 : Math.min(100, Math.round((c.subtotale / soglia) * 100));

  return (
    <dialog
      ref={ref}
      className="pannello"
      aria-labelledby="pannello-titolo"
      onClose={c.chiudi}
      onClick={(e) => { if (e.target === ref.current) c.chiudi(); }}
    >
      <div className="pannello__dentro">
        <header className="pannello__testa">
          <h2 className="nome" id="pannello-titolo">Carrello</h2>
          <button type="button" className="collegamento" onClick={c.chiudi}>Chiudi</button>
        </header>

        {c.righe.length === 0 ? (
          <div className="pannello__vuoto">
            <p>Il carrello è vuoto.</p>
            <Link className="pulsante pulsante--linea" href="/composizioni" onClick={c.chiudi}>Vedi le composizioni</Link>
          </div>
        ) : (
          <>
            <div className="pannello__corpo">
              {c.mancaAllaSoglia !== null && (
                <div className="soglia" role="status">
                  <p>
                    {c.mancaAllaSoglia > 0
                      ? <>Ti mancano <strong className="prezzo">{euro(c.mancaAllaSoglia)}</strong> per la spedizione gratuita.</>
                      : <>Spedizione assicurata gratuita.</>}
                  </p>
                  <div className="soglia__barra" aria-hidden="true"><span style={{ width: `${avanzamento}%` }} /></div>
                </div>
              )}

              <ul className="righe">
                {c.righe.map((r, i) => {
                  const voce = r.slug ? c.listino[r.slug] : null;
                  return (
                    <li className={"riga" + (voce ? "" : " riga--aggiunta")} key={(r.slug || r.extra || r.nome) + (r.taglia || "")}>
                      {voce && (
                        <div className={"riga__figura" + (voce.r ? "" : " riga__figura--foto")}>
                          <img src={voce.i} alt="" width="96" height="120" loading="lazy" decoding="async" />
                        </div>
                      )}
                      <div className="riga__testi">
                        <p className="riga__nome">{voce ? <Link href={voce.u} onClick={c.chiudi}>{r.nome}</Link> : r.nome}</p>
                        <p className="prezzo">{euro(r.prezzo)}</p>
                        <div className="riga__azioni">
                          {r.extra ? <span className="dato">1 pezzo</span> : (
                            <div className="quanti" role="group" aria-label={`Quantità di ${r.nome}`}>
                              <button type="button" onClick={() => c.quantita(i, r.qty - 1)} disabled={r.qty <= 1} aria-label="Uno in meno">−</button>
                              <span aria-live="polite">{r.qty}</span>
                              <button type="button" onClick={() => c.quantita(i, r.qty + 1)} disabled={r.qty >= 20} aria-label="Uno in più">+</button>
                            </div>
                          )}
                          <button type="button" className="collegamento" onClick={() => c.togli(i)} aria-label={`Togli ${r.nome} dal carrello`}>Togli</button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="biglietto">
                <label htmlFor="biglietto-testo">Biglietto scritto a mano, in omaggio</label>
                <textarea
                  id="biglietto-testo" rows={3} maxLength={MAX_BIGLIETTO} value={c.biglietto}
                  onChange={(e) => c.scriviBiglietto(e.target.value)}
                  placeholder="Scrivi qui le tue parole: le ricopiamo a penna."
                  aria-describedby="biglietto-conta"
                />
                <p className="dato" id="biglietto-conta">{c.biglietto.length} / {MAX_BIGLIETTO} caratteri</p>
              </div>

              {extraLiberi.length > 0 && (
                <div className="extra">
                  <p className="extra__titolo">Da aggiungere al regalo</p>
                  <ul>
                    {extraLiberi.map((e) => (
                      <li key={e.id}>
                        <span>{e.nome}</span>
                        <span className="prezzo">{euro(e.prezzo)}</span>
                        <button type="button" className="collegamento" onClick={() => c.aggiungiExtra(e.id)} aria-label={`Aggiungi ${e.nome}`}>Aggiungi</button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <footer className="pannello__piede">
              <dl className="conti">
                <div><dt>Subtotale</dt><dd className="prezzo">{euro(c.subtotale)}</dd></div>
                <div><dt>Spedizione assicurata</dt><dd className="prezzo">{c.spedizione === 0 ? "Gratuita" : euro(c.spedizione)}</dd></div>
                <div className="conti__totale"><dt>Totale</dt><dd className="prezzo">{euro(c.subtotale + c.spedizione)}</dd></div>
              </dl>
              <Link className="pulsante pulsante--acquisto pulsante--pieno" href="/pagamento" onClick={c.chiudi}>Vai al pagamento</Link>
              <p className="pannello__nota">Ritiro in bottega gratuito. Reso entro 14 giorni.</p>
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}

/* ---------- Pulsante d'acquisto riusabile (hero, cartellini) ---------- */
export function Aggiungi({ id, taglia, classe = "pulsante pulsante--acquisto pulsante--pieno", children = "Aggiungi al carrello" }: { id: string; taglia: string; classe?: string; children?: React.ReactNode }) {
  const { aggiungi } = useNegozio();
  return <button type="button" className={classe} onClick={() => aggiungi({ id, taglia })}>{children}</button>;
}
