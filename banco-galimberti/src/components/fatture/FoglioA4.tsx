"use client";

// Anteprima A4 della fattura: foglio vero a 794 px (A4 a 96 dpi) scalato sulla colonna.
// Le righe entrano mentre si compila; il timbro dello stato si "stampa" sopra.

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Timbro, type TipoTimbro } from "@/components/ui/Timbro";
import { etichettaIva, NATURE } from "@/lib/fiscal/calcoli";
import { cifre, quantitaFattura } from "@/lib/fiscal/importi";
import { dataBreve } from "@/lib/date";
import { contoFattura, MODALITA, nomeDocumento, numeroLeggibile, statoIncasso } from "@/lib/documenti/fattura";
import type { Cliente, Fattura, Negozio } from "@/lib/tipi";

export function timbroDi(f: Fattura): { tipo: TipoTimbro; sotto?: string } | null {
  if (f.stato === "scartata") return { tipo: "SCARTATA", sotto: f.scarto ? `codice ${f.scarto.codice}` : undefined };
  if (f.stato === "bozza") return null;
  if (f.stato === "mancata") return { tipo: "NON CONSEGNATA" };
  if (statoIncasso(f) === "pagata" && f.incasso) return { tipo: "PAGATA", sotto: dataBreve(f.incasso.data) };
  if (f.stato === "consegnata") return { tipo: "CONSEGNATA" };
  return null;
}

export function FoglioA4({ f, cliente, negozio }: { f: Fattura; cliente?: Cliente; negozio: Negozio }) {
  const box = useRef<HTMLDivElement>(null);
  const [scala, setScala] = useState(0.6);
  const riduci = useReducedMotion();
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScala(Math.min(1, e.contentRect.width / 794)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const conto = contoFattura(f);
  const timbro = timbroDi(f);
  const W = 794, H = 1123;
  return (
    <div ref={box} className="w-full" aria-label={`Anteprima di ${nomeDocumento(f).toLowerCase()} ${numeroLeggibile(f)}`} role="img">
      <div style={{ height: H * scala }} className="relative">
        <div className="absolute left-0 top-0 origin-top-left bg-bianco text-nero shadow-[var(--ombra-foglio)]" style={{ width: W, minHeight: H, transform: `scale(${scala})` }}>
          <div className="relative flex min-h-[1123px] flex-col px-[64px] pb-[56px] pt-[56px] text-[13px] leading-[1.5]">
            {/* Testata */}
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[22px] font-semibold tracking-[-0.02em] text-inchiostro">Bottega Galimberti</p>
                <p className="text-[12px] text-grafite">{negozio.ragioneSociale}</p>
                <p className="text-[12px] text-grafite">{negozio.indirizzo} · {negozio.cap} {negozio.comune} ({negozio.provincia})</p>
                <p className="mono text-[12px] text-grafite">P.IVA {negozio.piva} · {negozio.pec}</p>
              </div>
              <div className="text-right">
                <p className="occhiello">{nomeDocumento(f)}</p>
                <p className="mono text-[26px] font-semibold text-inchiostro">{f.numero === null ? "Bozza" : numeroLeggibile(f)}</p>
                <p className="mono text-[12.5px]">del {dataBreve(f.data)}</p>
                <p className="mono text-[11px] text-grafite">{f.tipo} · {f.tipo === "TD04" ? "nota di credito" : "fattura"}</p>
              </div>
            </div>
            <p className="mono mt-5 border-y border-dashed border-bordeaux/60 py-1.5 text-center text-[11.5px] font-semibold uppercase tracking-[0.1em] text-bordeaux">
              DEMO – documento senza valore fiscale · non trasmesso allo SdI
            </p>

            {/* Cliente */}
            <div className="mt-6 grid grid-cols-2 gap-8">
              <div>
                <p className="occhiello">Cliente</p>
                {cliente ? (
                  <>
                    <p className="mt-1 text-[15px] font-semibold">{cliente.ragioneSociale}</p>
                    <p>{cliente.indirizzo}</p>
                    <p>{cliente.cap} {cliente.comune} ({cliente.provincia})</p>
                    <p className="mono text-[12px]">P.IVA {cliente.piva}{cliente.cf !== cliente.piva ? ` · C.F. ${cliente.cf}` : ""}</p>
                  </>
                ) : (
                  <p className="mt-2 h-16 rounded border border-dashed border-riga-forte px-3 py-2 text-grafite">Scegli il cliente</p>
                )}
              </div>
              <div>
                <p className="occhiello">Recapito elettronico</p>
                {cliente && (
                  <p className="mono mt-1 text-[12.5px]">
                    {cliente.codiceDestinatario && cliente.codiceDestinatario !== "0000000" ? `Codice destinatario ${cliente.codiceDestinatario}` : `PEC ${cliente.pec}`}
                  </p>
                )}
                {f.note && <p className="mt-3 text-[12px] text-grafite">{f.note}</p>}
              </div>
            </div>

            {/* Righe */}
            <table className="mt-7 w-full border-collapse text-[12.5px]">
              <thead>
                <tr className="border-b-[1.5px] border-inchiostro text-left">
                  <th className="py-1.5 font-semibold">Descrizione</th>
                  <th className="w-16 py-1.5 text-right font-semibold">Q.tà</th>
                  <th className="w-12 py-1.5 pl-2 font-semibold">U.m.</th>
                  <th className="w-24 py-1.5 text-right font-semibold">Prezzo</th>
                  <th className="w-14 py-1.5 text-right font-semibold">Sc.</th>
                  <th className="w-16 py-1.5 text-right font-semibold">IVA</th>
                  <th className="w-28 py-1.5 text-right font-semibold">Importo</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence initial={false}>
                  {f.righe.map((r, i) => (
                    <motion.tr key={r.id} className="border-b border-riga align-top" initial={riduci ? false : { opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
                      <td className="py-2 pr-3">{r.descrizione || <span className="text-matita">Descrizione</span>}</td>
                      <td className="mono py-2 text-right">{quantitaFattura(r.quantita)}</td>
                      <td className="py-2 pl-2">{r.unitaMisura}</td>
                      <td className="mono py-2 text-right">{cifre(r.prezzo)}</td>
                      <td className="mono py-2 text-right">{r.scontoPerc ? `${r.scontoPerc}%` : ""}</td>
                      <td className="mono py-2 text-right">{r.aliquota === 0 ? r.natura : `${r.aliquota}%`}</td>
                      <td className="mono py-2 text-right">{cifre(conto.righe[i]?.totale ?? 0)}</td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
            {!f.righe.length && <p className="mt-3 text-grafite">Aggiungi la prima riga: da un articolo, da un servizio o libera.</p>}

            {/* Riepilogo */}
            <div className="mt-auto grid grid-cols-[1fr_260px] gap-8 pt-8">
              <div>
                <p className="occhiello">Riepilogo IVA</p>
                <table className="mt-1 w-full text-[12px]">
                  <tbody>
                    {conto.riepilogo.map((v) => (
                      <tr key={v.chiave} className="border-b border-riga">
                        <td className="py-1">{etichettaIva(v.chiave)}</td>
                        <td className="mono py-1 text-right">{cifre(v.imponibile)}</td>
                        <td className="mono py-1 text-right">{cifre(v.imposta)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {conto.riepilogo.filter((v) => v.natura).map((v) => (
                  <p key={v.chiave} className="mt-1 text-[11px] text-grafite">{v.natura}: {NATURE[v.natura!].lunga}</p>
                ))}
                {f.tipo === "TD01" && (
                  <div className="mt-5">
                    <p className="occhiello">Pagamento</p>
                    <p className="mt-1">{MODALITA[f.modalita]} · scadenza <span className="mono">{dataBreve(f.scadenza)}</span></p>
                    {f.modalita === "MP05" && <p className="mono text-[12px]">IBAN {negozio.iban.replace(/(.{4})/g, "$1 ")}</p>}
                  </div>
                )}
              </div>
              <div className="text-[13px]">
                <p className="flex justify-between py-0.5"><span>Imponibile</span><span className="mono">{cifre(conto.imponibile)}</span></p>
                <p className="flex justify-between py-0.5"><span>IVA</span><span className="mono">{cifre(conto.imposta)}</span></p>
                {conto.bollo > 0 && <p className="flex justify-between py-0.5"><span>Bollo virtuale</span><span className="mono">{cifre(conto.bollo)}</span></p>}
                <p className="mt-2 flex items-baseline justify-between border-t-[1.5px] border-inchiostro pt-2 text-[17px] font-semibold text-inchiostro">
                  <span>Totale €</span>
                  <span className="mono"><span className="evidenzia" key={conto.totale}>{cifre(conto.totale)}</span></span>
                </p>
                {conto.bollo > 0 && <p className="mt-1 text-[11px] text-grafite">Imposta di bollo assolta in modo virtuale.</p>}
              </div>
            </div>
            <p className="mt-8 border-t border-riga pt-2 text-center text-[10.5px] text-grafite">
              Copia di cortesia. DEMO – documento senza valore fiscale: l&apos;originale elettronico non esiste.
            </p>

            {timbro && (
              <div className="pointer-events-none absolute left-[57%] top-[30px] -translate-x-1/2">
                <Timbro key={timbro.tipo} tipo={timbro.tipo} sotto={timbro.sotto} size={1.25} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
