"use client";

// Lo scontrino su carta termica: lo stesso componente per quello "in stampa" in cassa e per l'archivio.
// Le righe nuove escono dall'alto a scatti, come da una stampante termica (CSS `stampa-riga`).

import { calcolaScontrino, etichettaIva } from "@/lib/fiscal/calcoli";
import { cifre } from "@/lib/fiscal/importi";
import { ETICHETTE_METODO, numeroDocumento, righeStampa, testoSconto } from "@/lib/documenti/scontrino";
import type { Negozio, RigaBanco, Scontrino, Sconto } from "@/lib/tipi";

type Props = {
  negozio: Negozio;
  righe: RigaBanco[];
  scontoTotale?: Sconto;
  nota?: string;
  chiuso?: Scontrino | null; // se presente stampa totali, pagamento e riepilogo IVA
  evidenziaUltima?: boolean;
  compatto?: boolean;
};

const Sep = () => <div aria-hidden className="my-2 border-t border-dashed border-[#23242a]/45" />;

export function CartaScontrino({ negozio, righe, scontoTotale, nota, chiuso, evidenziaUltima = true, compatto }: Props) {
  const conto = calcolaScontrino(righe, scontoTotale);
  const stampa = righeStampa(righe, conto);
  const quando = chiuso ? new Date(chiuso.quando) : null;
  return (
    <div className={`carta-termica seghettato mono w-full select-text px-5 pb-8 pt-5 text-[12px] leading-[1.55] ${compatto ? "text-[11px]" : ""}`}>
      <header className="text-center">
        <p className="text-[13.5px] font-semibold tracking-[0.06em]">BOTTEGA GALIMBERTI</p>
        <p>di Galimberti Carla &amp; C. s.n.c.</p>
        <p>{negozio.indirizzo} · {negozio.cap} {negozio.comune} ({negozio.provincia})</p>
        <p>P.IVA {negozio.piva}</p>
        <p className="mt-2 font-semibold">DOCUMENTO COMMERCIALE</p>
        <p>di vendita o prestazione</p>
        <p className="mt-2 border border-dashed border-bordeaux/70 px-1 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.05em] text-bordeaux">
          DEMO – documento senza valore fiscale
        </p>
      </header>
      <div className="mt-3 flex justify-between text-[10.5px] font-semibold tracking-[0.04em]">
        <span>DESCRIZIONE</span>
        <span className="flex gap-4"><span>IVA</span><span>Prezzo(€)</span></span>
      </div>
      <Sep />
      <ol aria-label="Righe dello scontrino">
        {stampa.map((r, i) => (
          <li key={r.id} className={`stampa-riga py-[1px] ${evidenziaUltima && !chiuso && i === stampa.length - 1 ? "bg-[#fff6c9]/70" : ""}`}>
            <div className="flex items-start justify-between gap-2">
              <span className="min-w-0 break-words">{r.descrizione}</span>
              <span className="flex shrink-0 gap-3">
                <span className="w-9 text-right">{r.iva}</span>
                <span className="w-[62px] text-right">{r.importo}</span>
              </span>
            </div>
            {r.dettaglio && <div className="pl-2 text-[#4d4e55]">{r.dettaglio}</div>}
            {r.sconto && <div className="pl-2 text-[#4d4e55]">{r.sconto}</div>}
          </li>
        ))}
      </ol>
      {!righe.length && <p className="py-5 text-center text-[#6b6c72]">In attesa del primo articolo…</p>}
      {(conto.scontoTotale > 0 || nota) && (
        <>
          <Sep />
          {conto.scontoTotale > 0 && (
            <p className="flex justify-between">
              <span>SUBTOTALE</span>
              <span>{cifre(conto.subtotale)}</span>
            </p>
          )}
          {conto.scontoTotale > 0 && (
            <p className="flex justify-between">
              <span>SCONTO {testoSconto(scontoTotale)}</span>
              <span>-{cifre(conto.scontoTotale)}</span>
            </p>
          )}
          {nota && <p className="text-[#4d4e55]">NOTA: {nota}</p>}
        </>
      )}
      <Sep />
      <p className="flex items-baseline justify-between text-[15px] font-semibold">
        <span>TOTALE COMPLESSIVO</span>
        <span>{cifre(conto.totale)}</span>
      </p>
      <p className="flex justify-between">
        <span>di cui IVA</span>
        <span>{cifre(conto.riepilogo.reduce((a, v) => a + v.imposta, 0))}</span>
      </p>
      {chiuso && (
        <div className="stampa-blocco">
          <Sep />
          {chiuso.pagamenti.map((p) => (
            <p key={p.metodo} className="flex justify-between">
              <span>{ETICHETTE_METODO[p.metodo]}</span>
              <span>{cifre(p.metodo === "contanti" && chiuso.contantiRicevuti ? chiuso.contantiRicevuti : p.importo)}</span>
            </p>
          ))}
          {chiuso.resto > 0 && (
            <p className="flex justify-between">
              <span>Resto</span>
              <span>{cifre(chiuso.resto)}</span>
            </p>
          )}
          <p className="flex justify-between">
            <span>Importo pagato</span>
            <span>{cifre(chiuso.totale)}</span>
          </p>
          <Sep />
          <div className="grid grid-cols-[1fr_auto_auto] gap-x-3 text-[11px]">
            <span className="font-semibold">ALIQUOTA</span>
            <span className="text-right font-semibold">IMPONIB.</span>
            <span className="text-right font-semibold">IMPOSTA</span>
            {conto.riepilogo.map((v) => (
              <div key={v.chiave} className="contents">
                <span>{etichettaIva(v.chiave).replace("IVA ", "")}</span>
                <span className="text-right">{cifre(v.imponibile)}</span>
                <span className="text-right">{cifre(v.imposta)}</span>
              </div>
            ))}
          </div>
          <Sep />
          <p className="flex justify-between">
            <span>{quando!.toLocaleDateString("it-IT")} {quando!.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })}</span>
            <span>DOC. N. {numeroDocumento(chiuso)}</span>
          </p>
          <p>Operatore: {chiuso.operatore}</p>
          {chiuso.annullo && <p className="mt-1 font-semibold text-rosso-testo">ANNULLATO – {chiuso.annullo.motivo}</p>}
          <p className="mt-2 text-center">Grazie e a presto!</p>
          <p className="mt-2 text-center text-[10.5px] font-semibold uppercase text-bordeaux">DEMO – documento senza valore fiscale</p>
        </div>
      )}
    </div>
  );
}
