"use client";

import { ArrowCounterClockwise, LockSimple, Minus, Plus, Printer } from "@phosphor-icons/react";
import { useState } from "react";
import { useDati } from "@/lib/store";
import { chiudiGiornata, chiusuraDi, riapriGiornata, scontriniDelGiorno } from "@/lib/repo";
import { riassumiGiornata } from "@/data/seed";
import { lordoGiornata } from "@/lib/conti";
import { cifre, euro } from "@/lib/fiscal/importi";
import { dataLunga, ora, oggi } from "@/lib/date";
import { numeroDocumento } from "@/lib/documenti/scontrino";
import { calcolaScontrino } from "@/lib/fiscal/calcoli";
import { Bottone } from "@/components/ui/Bottone";
import { Modale } from "@/components/ui/Modale";
import { Timbro } from "@/components/ui/Timbro";
import { TitoloPagina } from "@/components/ui/Varie";

// Tagli in centesimi: banconote e monete.
const BANCONOTE = [50000, 20000, 10000, 5000, 2000, 1000, 500];
const MONETE = [200, 100, 50, 20, 10, 5, 2, 1];
const nomeTaglio = (t: number) => (t >= 100 ? `${t / 100} €` : `${t} cent`);

export function PaginaChiusura() {
  const dati = useDati()!;
  const data = oggi();
  const chiusura = chiusuraDi(dati, data);
  const scontrini = scontriniDelGiorno(dati, data);
  const g = riassumiGiornata(data, scontrini);
  const annullati = scontrini.filter((s) => s.annullo);
  const validi = scontrini.filter((s) => !s.annullo);
  const totale = lordoGiornata(g);
  const fondo = chiusura?.fondoCassa ?? dati.negozio.fondoCassa;
  const attesi = fondo + g.perMetodo.contanti;

  const [conta, setConta] = useState<Record<string, number>>(chiusura?.conta ?? {});
  const [conferma, setConferma] = useState(false);
  const contati = Object.entries(conta).reduce((a, [t, n]) => a + Number(t) * n, 0);
  const differenza = chiusura ? chiusura.differenza : contati - attesi;
  const iniziata = contati > 0;

  // IVA per aliquota: scorporo sul lordo del giorno, come sui corrispettivi telematici.
  const perAliquota = ["4", "10", "22"].map((a) => {
    const lordo = g.lordoPerAliquota[a] ?? 0;
    const imponibile = Math.round((lordo * 100) / (100 + Number(a)));
    return { a, lordo, imponibile, imposta: lordo - imponibile };
  });
  const cambia = (t: number, n: number) => setConta((c) => ({ ...c, [t]: Math.max(0, Math.min(999, n)) }));

  const chiudi = () => {
    chiudiGiornata({ data, fondoCassa: fondo, attesiContanti: attesi, contati, conta, differenza: contati - attesi });
    setConferma(false);
  };

  const voce = (n: string, v: string, forte = false) => (
    <div className={`flex justify-between gap-3 ${forte ? "font-semibold" : ""}`}><span>{n}</span><span>{v}</span></div>
  );

  return (
    <>
      <TitoloPagina
        titolo="Chiusura del giorno"
        sotto={<span className="capitalize">{dataLunga(data)}</span>}
        azioni={
          <div className="non-stampare flex flex-wrap gap-2">
            <Bottone taglia="l" icona={<Printer size={20} />} onClick={() => window.print()}>Stampa il riepilogo</Bottone>
            {chiusura && <Bottone taglia="l" variante="quieto" icona={<ArrowCounterClockwise size={19} />} onClick={() => riapriGiornata(data)}>Riapri la giornata</Bottone>}
          </div>
        }
      />

      <div className="grid gap-8 [&>*]:min-w-0 pag:grid-cols-[360px_minmax(0,1fr)]">
        {/* Il rapporto di chiusura, come esce dalla cassa */}
        <div className="relative mx-auto w-full max-w-[360px]">
          <article aria-label="Rapporto di chiusura" className="carta-termica seghettato mono relative bg-bianco px-6 pb-10 pt-6 text-[14px] leading-[1.6] text-nero shadow-[0_1px_0_#e2dac6,0_10px_24px_-14px_rgba(29,46,107,.35)]">
            <p className="text-center font-semibold uppercase">{dati.negozio.insegna}</p>
            <p className="text-center">RAPPORTO DI CHIUSURA</p>
            <p className="text-center">{data.split("-").reverse().join("/")}{chiusura ? ` · ore ${ora(chiusura.chiusaIl)}` : ""}</p>
            <p className="my-2 border-y border-dashed border-bordeaux/60 py-0.5 text-center text-[12px] font-semibold text-bordeaux">DEMO – SENZA VALORE FISCALE</p>

            <p className="mt-3 border-b border-dashed border-riga-forte pb-1 font-semibold">CORRISPETTIVI PER ALIQUOTA</p>
            <div className="grid grid-cols-[44px_1fr_1fr_1fr] gap-x-2 text-[12px] text-grafite"><span>IVA</span><span className="text-right">Impon.</span><span className="text-right">Imposta</span><span className="text-right">Totale</span></div>
            {perAliquota.map((x) => (
              <div key={x.a} className="grid grid-cols-[44px_1fr_1fr_1fr] gap-x-2"><span>{x.a}%</span><span className="text-right">{cifre(x.imponibile)}</span><span className="text-right">{cifre(x.imposta)}</span><span className="text-right">{cifre(x.lordo)}</span></div>
            ))}
            <div className="mt-1 border-t border-dashed border-riga-forte pt-1">{voce("TOTALE GIORNO", euro(totale), true)}</div>

            <p className="mt-4 border-b border-dashed border-riga-forte pb-1 font-semibold">PAGAMENTI</p>
            {voce("Contanti", cifre(g.perMetodo.contanti))}
            {voce("Elettronico", cifre(g.perMetodo.carta))}
            {voce("Buoni pasto", cifre(g.perMetodo.buono))}

            <p className="mt-4 border-b border-dashed border-riga-forte pb-1 font-semibold">DOCUMENTI</p>
            {voce("Scontrini emessi", String(validi.length))}
            {voce("Scontrini annullati", String(annullati.length))}
            {validi.length > 0 && voce("Primo / ultimo", `${ora(validi[0].quando)} / ${ora(validi.at(-1)!.quando)}`)}
            {annullati.map((s) => (
              <p key={s.id} className="text-[12px] text-grafite">· {numeroDocumento(s)} {cifre(calcolaScontrino(s.righe, s.scontoTotale).totale)} – {s.annullo!.motivo} (ok {s.annullo!.approvatoDa})</p>
            ))}

            <p className="mt-4 border-b border-dashed border-riga-forte pb-1 font-semibold">CASSETTO</p>
            {voce("Fondo cassa", cifre(fondo))}
            {voce("Contanti attesi", cifre(attesi))}
            {voce("Contanti contati", chiusura || iniziata ? cifre(chiusura?.contati ?? contati) : "—")}
            {(chiusura || iniziata) && voce("Differenza", `${differenza > 0 ? "+" : ""}${cifre(differenza)}`, true)}
            <p className="mt-4 text-center text-[12px] text-grafite">DEMO – documento senza valore fiscale. Non sostituisce la chiusura del registratore telematico.</p>
          </article>
          {chiusura && (
            <div className="absolute bottom-[18px] right-[-6px]">
              <Timbro tipo="CHIUSA" sotto={`${data.split("-").reverse().join("/")} ${ora(chiusura.chiusaIl)}`} size={1.3} />
            </div>
          )}
        </div>

        {/* Conta del cassetto */}
        <section aria-labelledby="conta" className="non-stampare">
          <h2 id="conta" className="text-[20px] font-bold tracking-[-0.015em] text-inchiostro">Conta il cassetto</h2>
          <p className="mt-1 text-[15px] text-grafite">
            Quanti pezzi per taglio. Nel cassetto devono esserci <span className="num font-medium text-nero">{euro(attesi)}</span>: il fondo cassa di <span className="num">{euro(fondo)}</span> più i contanti incassati oggi.
          </p>

          {[{ n: "Banconote", t: BANCONOTE }, { n: "Monete", t: MONETE }].map((gr) => (
            <fieldset key={gr.n} className="mt-5" disabled={!!chiusura}>
              <legend className="occhiello mb-2">{gr.n}</legend>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 ampio:grid-cols-3">
                {gr.t.map((t) => {
                  const n = conta[t] ?? 0;
                  return (
                    <div key={t} className="flex items-center gap-2 rounded-m bg-bianco py-1.5 pl-3 pr-1.5 ring-1 ring-riga">
                      <span className="num w-[72px] whitespace-nowrap text-[15px] font-medium">{nomeTaglio(t)}</span>
                      <button className="grid h-11 w-11 place-items-center rounded-m hover:bg-carta-3 disabled:opacity-40" onClick={() => cambia(t, n - 1)} disabled={!n || !!chiusura} aria-label={`Un pezzo da ${nomeTaglio(t)} in meno`}><Minus size={18} /></button>
                      <input inputMode="numeric" aria-label={`Pezzi da ${nomeTaglio(t)}`} value={n || ""} placeholder="0" onChange={(e) => cambia(t, Number(e.target.value.replace(/\D/g, "")) || 0)} className="num h-11 w-14 rounded-m bg-carta px-1 text-center text-[16px] ring-1 ring-inset ring-riga-forte outline-none focus:ring-2 focus:ring-inchiostro" />
                      <button className="grid h-11 w-11 place-items-center rounded-m hover:bg-carta-3 disabled:opacity-40" onClick={() => cambia(t, n + 1)} disabled={!!chiusura} aria-label={`Un pezzo da ${nomeTaglio(t)} in più`}><Plus size={18} /></button>
                      <span className="num ml-auto pr-2 text-right text-[14px] text-grafite">{n ? cifre(n * t) : ""}</span>
                    </div>
                  );
                })}
              </div>
            </fieldset>
          ))}

          <div className="sticky bottom-[calc(env(safe-area-inset-bottom)+72px)] mt-6 rounded-l bg-carta-2 p-4 ring-1 ring-riga md:bottom-4">
            <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
              <div>
                <p className="occhiello">Contati</p>
                <p className="num text-[24px] font-semibold">{euro(chiusura?.contati ?? contati)}</p>
              </div>
              <div>
                <p className="occhiello">Differenza</p>
                <p className={`num text-[24px] font-semibold ${!iniziata && !chiusura ? "text-matita" : differenza === 0 ? "text-verde" : "text-rosso-testo"}`}>
                  {!iniziata && !chiusura ? "—" : <span className={differenza !== 0 ? "evidenzia" : ""}>{differenza > 0 ? "+" : differenza < 0 ? "−" : ""}{euro(Math.abs(differenza))}</span>}
                </p>
              </div>
              <p className="min-w-[200px] flex-1 text-[14.5px] text-grafite">
                {chiusura ? "Giornata chiusa: la cassa non accetta altri scontrini finché non la riapri." : !iniziata ? "Inizia dalle banconote più grandi." : differenza === 0 ? "La cassa torna al centesimo." : differenza > 0 ? "Nel cassetto c'è più del dovuto: forse un resto non dato." : "Mancano contanti: ricontrolla i resti e gli scontrini annullati."}
              </p>
              {!chiusura && (
                <Bottone variante="primario" taglia="l" icona={<LockSimple size={20} />} disabled={!iniziata} onClick={() => setConferma(true)}>Chiudi la giornata</Bottone>
              )}
            </div>
          </div>
        </section>
      </div>

      <Modale
        aperta={conferma}
        chiudi={() => setConferma(false)}
        titolo="Chiudere la giornata?"
        piede={<><Bottone variante="quieto" taglia="l" onClick={() => setConferma(false)}>Torna alla conta</Bottone><Bottone variante="primario" taglia="l" onClick={chiudi}>Chiudi la giornata</Bottone></>}
      >
        <p className="text-[16px]">
          Totale del giorno <span className="num font-semibold">{euro(totale)}</span> su {validi.length} scontrini.{" "}
          {differenza === 0 ? "La cassa torna." : <>Differenza di cassa <span className="num font-semibold text-rosso-testo">{differenza > 0 ? "+" : "−"}{euro(Math.abs(differenza))}</span>: resterà scritta nel riepilogo.</>}
        </p>
        <p className="mt-2 text-[15px] text-grafite">Dopo la chiusura la cassa non emette più scontrini per oggi. Si può riaprire da qui.</p>
      </Modale>
    </>
  );
}
