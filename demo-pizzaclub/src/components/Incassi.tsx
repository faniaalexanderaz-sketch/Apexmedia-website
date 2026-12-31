"use client";
import Link from "next/link";
import { useState } from "react";
import type { paginaIncassi } from "@/lib/repo/sala";
import { euro, euroTondi, giornoCorto, giornoLungo, inizialeGiorno, nomeGiorno } from "@/lib/tempo";
import { useDati, useDemo } from "./Contesto";
import { Testata } from "./Guscio";
import { ModuloIncasso } from "./ModuloIncasso";
import { Attesa } from "./Pezzi";

type Dati = Awaited<ReturnType<typeof paginaIncassi>>;
const segno = (x: number | null) => (x === null ? null : Math.abs(x) < 0.005 ? "come prima" : `${x > 0 ? "+" : "−"}${Math.abs(x * 100).toFixed(0)}%`);

export function Incassi() {
  const { locale } = useDemo();
  const { dati: d, errore } = useDati<Dati>(`/api/incassi?locale=${locale}`);
  const [per, setPer] = useState<"settimana" | "mese">("settimana");
  if (locale === "prossima")
    return <><Testata bassa titolo="Incassi" sotto="Prossima apertura" /><div className="fascia"><p className="vuoto">Questo locale non è ancora aperto: gli incassi si inseriscono dal primo giorno.</p></div></>;
  return (
    <>
      <Testata titolo="Incassi" sotto={d?.ieri.giorno ? `Fino a ${giornoLungo(d.ieri.giorno)}` : " "}>
        <div className="numeri">
          <Cifra grande valore={d && euroTondi(d.settimana.totale)} nome="ultimi 7 giorni" diff={d ? segno(d.settimana.prima) : null} con="sui 7 giorni prima" />
          <Cifra valore={d && (d.ieri.totale === null ? "Chiuso" : euroTondi(d.ieri.totale))} nome="ieri" diff={d ? segno(d.ieri.prima) : null} con={d ? `sul solito ${nomeGiorno(new Date(d.ieri.giorno + "T12:00:00Z").getUTCDay())}` : ""} />
          <Cifra valore={d && euroTondi(d.mese.totale)} nome="ultimi 30 giorni" diff={d ? segno(d.mese.prima) : null} con="sui 30 giorni prima" />
        </div>
      </Testata>
      {!d ? <div className="fascia"><Attesa errore={errore} /></div> : (
        <div className="fascia">
          <p className="nota">I confronti sono a parità di giorni aperti: si guarda l&apos;incasso medio per apertura.</p>
          <div className={d.unico ? "due incassi" : "incassi"}>
            <section aria-labelledby="t-giorni"><h2 id="t-giorni">Giorno per giorno</h2><Grafico d={d} /></section>
            {d.unico && d.ultimi ? <Registro d={d} locale={d.unico} /> : null}
          </div>
          {!d.unico && <Confronto d={d} per={per} setPer={setPer} />}
          {d.unico && d.locali[0]?.tranquillo && <Tranquillo l={d.locali[0]} />}
        </div>
      )}
    </>
  );
}

function Cifra({ valore, nome, diff, con, grande }: { valore: string | null; nome: string; diff: string | null; con: string; grande?: boolean }) {
  return <div className={`numero${grande ? " grande euro" : ""}`}><strong>{valore ?? "…"}</strong><span>{nome}{diff && <small>{diff === "come prima" ? con.replace(/^sul /, "come il ").replace(/^sui /, "come nei ") : `${diff} ${con}`}</small>}</span></div>;
}

/* 14 giorni passati pieni, 7 previsti col contorno tratteggiato */
function Grafico({ d }: { d: Dati }) {
  const tutti = [...d.passati, ...d.futuri];
  const max = Math.max(...tutti.map((x) => x.valore ?? 0), 1);
  const passo = [50000, 100000, 200000, 250000, 500000, 1000000, 2000000, 2500000, 5000000].find((p) => max / p <= 4.2) ?? 5000000;
  const cima = Math.ceil(max / passo) * passo;
  const [su, setSu] = useState<number | null>(null);
  const v = su === null ? null : tutti[su];
  const linee = Array.from({ length: Math.round(cima / passo) + 1 }, (_, i) => i * passo);
  return (
    <figure className="grafico">
      <p className="lettura" aria-live="polite">{v ? <><b>{giornoLungo(v.giorno)}</b> {v.valore === null ? "chiuso" : <>{euro(v.valore)}{v.previsto && " previsti"}</>}</> : <span className="legenda"><i className="pieno" />Incassato<i className="previsto" />Previsto</span>}</p>
      <div className="grafico-area" onMouseLeave={() => setSu(null)}>
        <div className="griglia" aria-hidden>{linee.map((l) => <span key={l} style={{ bottom: `${(l / cima) * 100}%` }}><em>{l ? `${(l / 100000).toLocaleString("it-IT")} mila` : "0 €"}</em></span>)}</div>
        <ul className="colonne">
          {tutti.map((x, i) => (
            <li key={x.giorno} className={`${x.previsto ? "previsto" : ""}${su === i ? " su" : ""}`} >
              <button onMouseEnter={() => setSu(i)} onFocus={() => setSu(i)} onBlur={() => setSu(null)} onClick={() => setSu(i)} aria-label={`${giornoLungo(x.giorno)}: ${x.valore === null ? "chiuso" : euro(x.valore) + (x.previsto ? " previsti" : "")}`}>
                {x.valore === null ? <span className="chiuso-scritta">Chiuso</span> : <i style={{ height: `${(x.valore / cima) * 100}%` }} />}
              </button>
              <small aria-hidden><b>{inizialeGiorno(x.giorno)[0]}</b><span>{Number(x.giorno.slice(8))}</span></small>
            </li>
          ))}
        </ul>
      </div>
      <figcaption>Previsione: media degli ultimi 4 stessi giorni della settimana in cui il locale era aperto. È una stima, non una garanzia.</figcaption>
    </figure>
  );
}

function Registro({ d, locale }: { d: Dati; locale: string }) {
  const [apri, setApri] = useState<string | null>(null);
  return (
    <section aria-labelledby="t-registro">
      <h2 id="t-registro">Inserisci o correggi</h2>
      <ul className="registro">{d.ultimi!.map((g) => (
        <li key={g.giorno}>
          {apri === g.giorno ? <ModuloIncasso g={g} locale={locale} fine={() => setApri(null)} /> : <>
            <span>{g.giorno === d.oggi ? "Oggi" : `${inizialeGiorno(g.giorno)} ${giornoCorto(g.giorno)}`}</span>
            {!g.aperto ? <em className="chiuso">Chiuso</em> : g.dati ? <><b>{euro(g.dati.sala + g.dati.asporto + g.dati.consegne)}</b><button className="collega" onClick={() => setApri(g.giorno)}>Correggi</button></>
              : <button className="tasto piccolo" onClick={() => setApri(g.giorno)}>Inserisci incasso</button>}
          </>}
        </li>))}</ul>
    </section>
  );
}

function Confronto({ d, per, setPer }: { d: Dati; per: "settimana" | "mese"; setPer: (p: "settimana" | "mese") => void }) {
  const { scegli } = useDemo();
  const [ordine, setOrdine] = useState<"nome" | "incasso">("nome");
  const righe = [...d.locali].sort((a, b) => (ordine === "nome" ? a.nome.localeCompare(b.nome, "it") : b[per].totale - a[per].totale));
  const max = Math.max(...righe.map((l) => l[per].totale), 1);
  return (
    <section className="confronto" aria-labelledby="t-confronto">
      <div className="confronto-testa"><h2 id="t-confronto">Locale per locale</h2>
        <div className="gruppi" role="group" aria-label="Periodo e ordine">
          <button aria-pressed={per === "settimana"} onClick={() => setPer("settimana")}>7 giorni</button><button aria-pressed={per === "mese"} onClick={() => setPer("mese")}>30 giorni</button>
          <button aria-pressed={ordine === "incasso"} onClick={() => setOrdine(ordine === "nome" ? "incasso" : "nome")}>Ordina per incasso</button>
        </div>
      </div>
      <ul className="barre">{righe.map((l) => (
        <li key={l.id}>
          <button className="nome" onClick={() => { scegli(l.id); scrollTo({ top: 0 }); }}>{l.nome}</button>
          <span className="barra-valore"><i style={{ width: `${(l[per].totale / max) * 100}%` }} /></span>
          <b>{euroTondi(l[per].totale)}</b>
          <span className="tranquillo">{l.tranquillo && <>Più tranquillo: {nomeGiorno(l.tranquillo.giorno)} <Prepara l={l} /></>}</span>
        </li>))}</ul>
    </section>
  );
}
type L = Dati["locali"][number];
function Prepara({ l, tasto }: { l: L; tasto?: boolean }) {
  const { scegli } = useDemo();
  return <Link className={tasto ? "tasto" : "collega"} href={`/messaggi?gruppo=abituali&modello=serata&giorno=${encodeURIComponent(nomeGiorno(l.tranquillo!.giorno))}`} onClick={() => scegli(l.id)}>Prepara un messaggio</Link>;
}
function Tranquillo({ l }: { l: L }) {
  return <section className="giorno-tranquillo"><div><h2>Il giorno più tranquillo è {nomeGiorno(l.tranquillo!.giorno)}</h2><p>In media {euroTondi(l.tranquillo!.media)} nelle ultime 8 settimane. Un messaggio agli abituali può riempire qualche tavolo.</p></div><Prepara l={l} tasto /></section>;
}
