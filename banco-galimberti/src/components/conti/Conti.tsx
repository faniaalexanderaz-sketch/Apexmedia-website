"use client";

import { DownloadSimple, EnvelopeSimple, Table, ChartBar, WhatsappLogo } from "@phosphor-icons/react";
import Link from "next/link";
import { strToU8, zipSync } from "fflate";
import { useMemo, useState } from "react";
import { useDati } from "@/lib/store";
import { affluenza, csvCorrispettivi, csvFatture, kpi, scadenzario, serieMese, topMargine } from "@/lib/conti";
import { residuo, numeroLeggibile } from "@/lib/documenti/fattura";
import { linkSollecitoEmail, linkSollecitoWhatsApp, testoSollecito } from "@/lib/documenti/sollecito";
import { fatturaXml, nomeFileXml } from "@/lib/xml/fatturapa";
import { scarica } from "@/lib/pdf/base";
import { getCliente } from "@/lib/repo";
import { euro } from "@/lib/fiscal/importi";
import { dataBreve, meseAnno, oggi } from "@/lib/date";
import type { Fattura } from "@/lib/tipi";
import { Bottone } from "@/components/ui/Bottone";
import { Modale } from "@/components/ui/Modale";
import { Cifra, Pastiglia, TitoloPagina, Vuoto } from "@/components/ui/Varie";
import { GraficoMese, SERIE } from "./GraficoMese";
import { Affluenza } from "./Affluenza";
import { Margini } from "./Margini";

function Riquadro({ titolo, sotto, children, tabella, setTabella, className = "" }: { titolo: string; sotto?: string; children: React.ReactNode; tabella?: boolean; setTabella?: (v: boolean) => void; className?: string }) {
  return (
    <section className={`rounded-l bg-bianco p-5 ring-1 ring-riga ${className}`} aria-label={titolo}>
      <header className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[19px] font-bold tracking-[-0.015em] text-inchiostro">{titolo}</h2>
          {sotto && <p className="mt-0.5 text-[14px] text-grafite">{sotto}</p>}
        </div>
        {setTabella && (
          <button onClick={() => setTabella(!tabella)} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-m px-2.5 text-[14px] text-grafite ring-1 ring-inset ring-riga hover:text-inchiostro" aria-pressed={tabella}>
            {tabella ? <ChartBar size={16} /> : <Table size={16} />} {tabella ? "Grafico" : "Tabella"}
          </button>
        )}
      </header>
      {children}
    </section>
  );
}

export function PaginaConti() {
  const dati = useDati()!;
  const data = oggi();
  const ym = data.slice(0, 7);
  const k = useMemo(() => kpi(dati, data), [dati, data]);
  const serie = useMemo(() => serieMese(dati, ym, data), [dati, ym, data]);
  const aff = useMemo(() => affluenza(dati, data), [dati, data]);
  const top = useMemo(() => topMargine(dati, data), [dati, data]);
  const scad = useMemo(() => scadenzario(dati, data), [dati, data]);
  const [tab, setTab] = useState({ mese: false, ore: false, margini: false });
  const [sollecito, setSollecito] = useState<Fattura | null>(null);

  const totBanco = serie.reduce((a, g) => a + g.banco, 0);
  const totFatt = serie.reduce((a, g) => a + g.fatture, 0);
  const v = k.mese.variazione;

  const kpis = [
    {
      n: `${meseAnno(ym).split(" ")[0]} finora`,
      v: euro(k.mese.adesso),
      nota: v === null ? "manca il dato dell'anno scorso" : `${v >= 0 ? "+" : "−"}${Math.abs(Math.round(v * 100))}% sullo stesso periodo ${Number(ym.slice(0, 4)) - 1}`,
      tono: v === null ? "" : v >= 0 ? "text-verde" : "text-rosso-testo",
      ev: true,
    },
    { n: "Incasso oggi", v: euro(k.oggi), nota: `${k.scontriniOggi} scontrini al banco` },
    { n: "Scontrino medio", v: euro(k.scontrinoMedio), nota: `su ${k.scontriniMese} scontrini del mese` },
    { n: "Da incassare", v: euro(k.daIncassare), nota: `${k.aperte} fatture aperte` },
    { n: "Di cui scaduto", v: euro(k.scaduto), nota: k.scaduto ? `${k.scadute} da sollecitare` : "nessun ritardo", rosso: k.scaduto > 0 },
  ];

  return (
    <>
      <TitoloPagina titolo="Conti" sotto={`Come va la bottega: ${meseAnno(ym).toLowerCase()}, aggiornato a ogni scontrino.`} />

      <dl className="grid grid-cols-2 gap-x-6 gap-y-6 border-b border-riga pb-7 lg:grid-cols-4 largo:grid-cols-[max-content_repeat(4,minmax(0,1fr))] largo:items-end largo:gap-x-8">
        {kpis.map((x) => (
          <div key={x.n} className={x.ev ? "max-largo:col-span-full" : ""}>
            <dt className="occhiello">{x.n}</dt>
            <dd className={`mt-1 font-semibold leading-none tracking-[-0.03em] ${x.ev ? "whitespace-nowrap text-[44px] md:text-[54px]" : "text-[22px]"} ${x.rosso ? "text-rosso-testo" : "text-nero"}`}><Cifra evidenzia={x.ev}>{x.v}</Cifra></dd>
            <dd className={`mt-2 text-[14px] leading-snug ${x.tono || "text-grafite"}`}>{x.nota}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 grid gap-6 [&>*]:min-w-0 ampio:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Riquadro titolo="Incasso giorno per giorno" sotto={`Banco ${euro(totBanco)} · fatture ${euro(totFatt)}. Le fatture nate da uno scontrino sono già nel banco.`} tabella={tab.mese} setTabella={(t) => setTab({ ...tab, mese: t })}>
          <div className="mb-3 flex gap-4 text-[14px]">
            <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-[3px]" style={{ background: SERIE.banco }} />Banco</span>
            <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-[3px]" style={{ background: SERIE.fatture }} />Fatture</span>
            <span className="ml-auto text-grafite">€</span>
          </div>
          <GraficoMese serie={serie} tabella={tab.mese} />
        </Riquadro>
        <Riquadro titolo="Quando entra la gente" sotto={`Scontrini medi per ora, ultime 8 settimane. Il lunedì è chiuso.`} tabella={tab.ore} setTabella={(t) => setTab({ ...tab, ore: t })}>
          <Affluenza {...aff} tabella={tab.ore} />
        </Riquadro>
      </div>

      <div className="mt-6 grid gap-6 [&>*]:min-w-0 ampio:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <Riquadro titolo="Cosa rende di più" sotto="Margine degli ultimi 30 giorni: incasso senza IVA meno costo d'acquisto." tabella={tab.margini} setTabella={(t) => setTab({ ...tab, margini: t })}>
          <Margini voci={top} tabella={tab.margini} />
        </Riquadro>

        <Riquadro titolo="Scadenzario" sotto="Fatture da incassare, dalla scadenza più vecchia.">
          {!scad.length ? (
            <Vuoto titolo="Nessuna fattura da incassare. Raro, goditelo." />
          ) : (
            <ul className="divide-y divide-riga">
              {scad.map(({ f, giorni }) => {
                const c = getCliente(dati, f.clienteId);
                const r = residuo(f, dati.fatture);
                return (
                  <li key={f.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2.5">
                    <div className="min-w-0 flex-1">
                      <Link href={`/fatture/${f.id}`} className="block truncate text-[15px] font-medium hover:underline">{c?.ragioneSociale}</Link>
                      <span className="num text-[14px] text-grafite">{numeroLeggibile(f)} · scade {dataBreve(f.scadenza)}</span>
                    </div>
                    {giorni > 0 ? <Pastiglia tono="rosso">{giorni} {giorni === 1 ? "giorno" : "giorni"} di ritardo</Pastiglia> : <Pastiglia tono="neutro">{giorni === 0 ? "scade oggi" : `tra ${-giorni} giorni`}</Pastiglia>}
                    <span className="num w-[96px] text-right font-semibold">{euro(r)}</span>
                    <Bottone taglia="s" variante={giorni > 0 ? "secondario" : "quieto"} onClick={() => setSollecito(f)}>Sollecita</Bottone>
                  </li>
                );
              })}
            </ul>
          )}
        </Riquadro>
      </div>

      <Esporta />

      {sollecito && (() => {
        const c = getCliente(dati, sollecito.clienteId)!;
        const t = testoSollecito(sollecito, c, dati.negozio);
        return (
          <Modale aperta chiudi={() => setSollecito(null)} titolo={`Sollecito a ${c.ragioneSociale}`} larghezza={560}>
            <p className="mb-2 text-[14px] text-grafite">Il testo è pronto: cortese, con numero, importo e IBAN. Puoi ritoccarlo dopo, nell&apos;app che si apre.</p>
            <pre className="whitespace-pre-wrap rounded-m bg-carta-2 p-3 font-sans text-[15px] leading-relaxed ring-1 ring-riga">{t.testo}</pre>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <a href={linkSollecitoWhatsApp(t.testo, c.telefono)} target="_blank" rel="noopener" className="inline-flex h-12 items-center justify-center gap-2 rounded-m bg-bordeaux font-medium text-bianco hover:bg-bordeaux-scuro"><WhatsappLogo size={20} /> Sollecito su WhatsApp</a>
              <a href={linkSollecitoEmail(c.email, t.oggetto, t.testo)} className="inline-flex h-12 items-center justify-center gap-2 rounded-m bg-bianco font-medium text-inchiostro ring-1 ring-inset ring-riga-forte hover:ring-inchiostro"><EnvelopeSimple size={20} /> Sollecito per email</a>
            </div>
          </Modale>
        );
      })()}
    </>
  );
}

function Esporta() {
  const dati = useDati()!;
  const mesi = useMemo(() => {
    const s = new Set<string>();
    for (const f of dati.fatture) if (f.numero !== null) s.add(f.data.slice(0, 7));
    for (const g of dati.storico) s.add(g.data.slice(0, 7));
    s.add(oggi().slice(0, 7));
    return [...s].sort().reverse();
  }, [dati]);
  const [mese, setMese] = useState(mesi[1] ?? mesi[0]);
  const fatture = dati.fatture.filter((f) => f.numero !== null && f.data.startsWith(mese));

  const crea = () => {
    const file: Record<string, Uint8Array> = {
      "LEGGIMI.txt": strToU8(
        [
          `DEMO – documenti senza valore fiscale`,
          ``,
          `Bottega Galimberti è un'attività inventata per mostrare il programma Banco.`,
          `Questo archivio contiene, per ${meseAnno(mese).toLowerCase()}:`,
          `- corrispettivi-${mese}.csv: incasso del banco giorno per giorno, con imponibile e IVA per aliquota e per metodo di pagamento;`,
          `- fatture-${mese}.csv: fatture e note di credito, una riga per aliquota;`,
          `- xml/: i file FatturaPA delle ${fatture.length} fatture, mai trasmessi allo SdI.`,
          ``,
          `Il CSV usa il punto e virgola e la virgola per i decimali: si apre direttamente con Excel.`,
        ].join("\r\n"),
      ),
      [`corrispettivi-${mese}.csv`]: strToU8(csvCorrispettivi(dati, mese)),
      [`fatture-${mese}.csv`]: strToU8(csvFatture(dati, mese)),
    };
    for (const f of fatture) {
      const c = getCliente(dati, f.clienteId);
      if (c) file[`xml/${nomeFileXml(f, dati.negozio)}`] = strToU8(fatturaXml(f, dati.negozio, c));
    }
    scarica(zipSync(file, { level: 6 }), `DEMO-bottega-galimberti-${mese}.zip`, "application/zip");
  };

  return (
    <section aria-label="Per il commercialista" className="mt-6 flex flex-wrap items-center gap-4 rounded-l bg-carta-2 p-5 ring-1 ring-riga">
      <div className="min-w-[260px] flex-1">
        <h2 className="text-[19px] font-bold tracking-[-0.015em] text-inchiostro">Per il commercialista</h2>
        <p className="mt-0.5 text-[14px] text-grafite">Un file .zip con corrispettivi giornalieri, registro fatture in CSV e la cartella degli XML. Marcato DEMO.</p>
      </div>
      <label className="flex items-center gap-2 text-[14.5px] text-grafite">
        Mese
        <select value={mese} onChange={(e) => setMese(e.target.value)} className="h-11 rounded-m bg-bianco px-2.5 text-nero ring-1 ring-inset ring-riga-forte">
          {mesi.map((m) => <option key={m} value={m}>{meseAnno(m)}</option>)}
        </select>
      </label>
      <Bottone variante="primario" taglia="l" icona={<DownloadSimple size={20} />} onClick={crea}>Scarica lo .zip</Bottone>
    </section>
  );
}
