"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import { Minus, Plus, Trash, X, Package, Storefront } from "@phosphor-icons/react";
import { useIdratato, useNegozio } from "@/lib/store";
import { contoCassa, dateConsegna, riepilogo } from "@/lib/carrello";
import { aggiungiGiorni, dataLunga, giornoSettimana, oggiRoma } from "@/lib/date";
import { euro } from "@/lib/soldi";
import { vinoDa } from "@data/vini";
import { CASSA, RITIRO, SPEDIZIONE } from "@data/spedizioni";
import { Avviso } from "../Avviso";
import { Bottiglia } from "../Bottiglia";

export function Carrello() {
  const aperto = useNegozio((s) => s.carrelloAperto);
  const apri = useNegozio((s) => s.apriCarrello);
  const pannello = useRef<HTMLDivElement>(null);
  const ritorno = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!aperto) return;
    ritorno.current = document.activeElement as HTMLElement;
    document.body.style.overflow = "hidden";
    pannello.current?.focus();
    const tasti = (e: KeyboardEvent) => {
      if (e.key === "Escape") apri(false);
      if (e.key === "Tab" && pannello.current) {
        const f = pannello.current.querySelectorAll<HTMLElement>("a[href],button:not([disabled]),input,select,textarea");
        if (!f.length) return;
        const primo = f[0];
        const ultimo = f[f.length - 1];
        if (e.shiftKey && document.activeElement === primo) {
          e.preventDefault();
          ultimo.focus();
        } else if (!e.shiftKey && document.activeElement === ultimo) {
          e.preventDefault();
          primo.focus();
        }
      }
    };
    document.addEventListener("keydown", tasti);
    return () => {
      document.removeEventListener("keydown", tasti);
      document.body.style.overflow = "";
      ritorno.current?.focus?.();
    };
  }, [aperto, apri]);

  return (
    <>
      <Avviso />
      {aperto && (
        <div className="fixed inset-0 z-[60]">
          <button type="button" aria-label="Chiudi il carrello" className="absolute inset-0 h-full w-full cursor-default bg-inchiostro/40" onClick={() => apri(false)} />
          <div
            ref={pannello}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="carrello-titolo"
            className="absolute inset-y-0 right-0 flex w-full max-w-[30rem] flex-col bg-carta border-l border-inchiostro outline-none"
          >
            <ContenutoCarrello chiudi={() => apri(false)} />
          </div>
        </div>
      )}
    </>
  );
}

function ContenutoCarrello({ chiudi }: { chiudi: () => void }) {
  const pronto = useIdratato((s) => s.pronto);
  const { righe, consegna, dataConsegna, regalo, cambiaQta, togli, setConsegna, setData, setRegalo } = useNegozio();
  const r = riepilogo(righe, consegna);
  const date = useMemo(() => dateConsegna(oggiRoma(), aggiungiGiorni, giornoSettimana), []);
  const quota = Math.min(100, Math.round((r.merce / SPEDIZIONE.gratisDa) * 100));

  return (
    <>
      <div className="flex items-center justify-between border-b border-[var(--linea)] px-5 py-3">
        <h2 id="carrello-titolo" className="titolo t-m">
          Carrello{r.bottiglie > 0 && <span className="num ml-2 text-[1rem] text-inchiostro-2">· {r.bottiglie} {r.bottiglie === 1 ? "bottiglia" : "bottiglie"}</span>}
        </h2>
        <button type="button" onClick={chiudi} className="btn-icona" aria-label="Chiudi il carrello">
          <X size={20} weight="light" aria-hidden />
        </button>
      </div>

      {!pronto || righe.length === 0 ? (
        <div className="flex flex-1 flex-col justify-center px-6 py-10">
          <p className="titolo t-l">Il carrello è vuoto.</p>
          <p className="lead mt-3">Sei bottiglie a scelta in una cassa costano il 10% in meno, e da 90 € la spedizione è gratis.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/shop#cassa" onClick={chiudi} className="btn btn-rosso">
              Componi la tua cassa da 6
            </Link>
            <Link href="/shop" onClick={chiudi} className="btn btn-linea">
              Vedi i vini
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto overscroll-contain px-5" data-lenis-prevent>
            {consegna === "spedizione" && (
              <div className="mt-5" aria-live="polite">
                <p className="text-[0.9375rem]">
                  {r.mancaPerGratis > 0 ? (
                    <>
                      Ancora <strong className="num">{euro(r.mancaPerGratis)}</strong> e la spedizione è gratis.
                    </>
                  ) : (
                    <strong>Spedizione gratis.</strong>
                  )}
                </p>
                <div className="mt-2 h-[3px] w-full bg-carta-3" aria-hidden>
                  <div className="h-full bg-vigna transition-[width] duration-500" style={{ width: `${quota}%` }} />
                </div>
              </div>
            )}

            <ul className="mt-4 divide-y divide-[var(--linea)]">
              {righe.map((riga, i) => {
                if (riga.tipo === "bottiglia") {
                  const v = vinoDa(riga.slug);
                  if (!v) return null;
                  return (
                    <li key={riga.slug} className="flex gap-4 py-4">
                      <div className="h-24 flex-none" aria-hidden>
                        <Bottiglia vino={v} etichetta={false} decorativa />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium leading-snug">
                          {v.breve} <span className="annata text-[1.05rem]">{v.annata}</span>
                        </p>
                        <p className="num text-[0.875rem] text-inchiostro-2">{euro(v.prezzo)} a bottiglia</p>
                        <div className="mt-2 flex items-center gap-1">
                          <button type="button" className="btn-icona" onClick={() => cambiaQta(v.slug, riga.qta - 1)} aria-label={`Togli una bottiglia di ${v.breve}`}>
                            {riga.qta === 1 ? <Trash size={18} weight="light" aria-hidden /> : <Minus size={18} weight="light" aria-hidden />}
                          </button>
                          <span className="num w-8 text-center" aria-label={`${riga.qta} bottiglie`}>
                            {riga.qta}
                          </span>
                          <button type="button" className="btn-icona" onClick={() => cambiaQta(v.slug, riga.qta + 1)} aria-label={`Aggiungi una bottiglia di ${v.breve}`}>
                            <Plus size={18} weight="light" aria-hidden />
                          </button>
                        </div>
                      </div>
                      <p className="num font-medium">{euro(v.prezzo * riga.qta)}</p>
                    </li>
                  );
                }
                const c = contoCassa(riga.bottiglie);
                return (
                  <li key={riga.id} className="py-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-medium">Cassa da {CASSA.posti}</p>
                        <p className="text-[0.875rem] text-inchiostro-2">
                          {Object.entries(riga.bottiglie.reduce<Record<string, number>>((m, s) => ({ ...m, [s]: (m[s] ?? 0) + 1 }), {}))
                            .map(([s, q]) => `${q} ${vinoDa(s)?.breve}`)
                            .join(", ")}
                        </p>
                      </div>
                      <div className="flex-none text-right whitespace-nowrap">
                        <p className="num text-[0.875rem] text-inchiostro-2 line-through">{euro(c.pieno)}</p>
                        <p className="num font-medium">{euro(c.totale)}</p>
                      </div>
                    </div>
                    <button type="button" onClick={() => togli(i)} className="link mt-1 inline-flex min-h-11 items-center gap-1.5 text-[0.875rem] text-inchiostro-2">
                      <Trash size={16} weight="light" aria-hidden /> Togli la cassa
                    </button>
                  </li>
                );
              })}
            </ul>

            <fieldset className="mt-2 border-t border-[var(--linea)] pt-5">
              <legend className="mb-3 text-[0.9375rem] font-semibold">Consegna</legend>
              <div className="grid grid-cols-2 gap-2">
                <label className="pillola">
                  <input type="radio" name="consegna" checked={consegna === "spedizione"} onChange={() => setConsegna("spedizione")} />
                  <span>
                    <Package size={20} weight="light" aria-hidden />
                    <span className="text-[0.9375rem] leading-tight">
                      Spedizione
                      <span className="num block text-[0.8125rem] text-inchiostro-2">{r.merce >= SPEDIZIONE.gratisDa ? "gratis" : euro(SPEDIZIONE.costo)}</span>
                    </span>
                  </span>
                </label>
                <label className="pillola">
                  <input type="radio" name="consegna" checked={consegna === "ritiro"} onChange={() => setConsegna("ritiro")} />
                  <span>
                    <Storefront size={20} weight="light" aria-hidden />
                    <span className="text-[0.9375rem] leading-tight">
                      Ritiro in cantina
                      <span className="block text-[0.8125rem] text-inchiostro-2">gratis</span>
                    </span>
                  </span>
                </label>
              </div>
              {consegna === "spedizione" ? (
                <label className="campo mt-4">
                  <span>Quando la vuoi ricevere?</span>
                  <select className="input" value={dataConsegna ?? ""} onChange={(e) => setData(e.target.value || null)}>
                    <option value="">Il prima possibile ({dataLunga(date[0], false)})</option>
                    {date.map((d) => (
                      <option key={d} value={d}>
                        {dataLunga(d, false)}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <p className="mt-3 text-[0.875rem] text-inchiostro-2">{RITIRO.testo}</p>
              )}
              <label className="campo mt-4">
                <span>Messaggio regalo (facoltativo)</span>
                <textarea className="input" maxLength={240} value={regalo} onChange={(e) => setRegalo(e.target.value)} placeholder="Lo scriviamo a mano su un biglietto, nella cassa." />
                <span className="num text-right text-[0.75rem] text-matita">{regalo.length}/240</span>
              </label>
            </fieldset>
          </div>

          <div className="border-t border-[var(--linea)] px-5 pt-4" style={{ paddingBottom: "calc(var(--sicuro-basso) + 1rem)" }}>
            <dl className="num space-y-1 text-[0.9375rem]">
              <div className="flex justify-between">
                <dt>Vini</dt>
                <dd>{euro(r.pieno)}</dd>
              </div>
              {r.sconto > 0 && (
                <div className="flex justify-between text-vigna">
                  <dt>Sconto cassa da 6</dt>
                  <dd>{euro(-r.sconto)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt>{consegna === "ritiro" ? "Ritiro in cantina" : "Spedizione"}</dt>
                <dd>{r.spedizione ? euro(r.spedizione) : "gratis"}</dd>
              </div>
              <div className="flex justify-between border-t border-[var(--linea)] pt-2 text-[1.125rem] font-semibold">
                <dt>Totale</dt>
                <dd>{euro(r.totale)}</dd>
              </div>
            </dl>
            <Link href="/cassa" onClick={chiudi} className="btn btn-rosso mt-4 w-full">
              Vai alla cassa · {euro(r.totale)}
            </Link>
            <p className="mt-2 text-center text-[0.8125rem] text-matita">Demo: nessun pagamento.</p>
          </div>
        </>
      )}
    </>
  );
}
