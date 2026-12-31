"use client";
import { useMemo, useState } from "react";
import { ArrowSquareOut, Copy } from "@phosphor-icons/react";
import type { prenotazioniDel, settimanaPrenotazioni } from "@/lib/repo/sala";
import { giornoCorto, giornoLungo, inizialeGiorno, intero } from "@/lib/tempo";
import { useDati, useDemo } from "./Contesto";
import { Testata } from "./Guscio";
import { Attesa, Numero } from "./Pezzi";
import { RigaPrenotazione, STATI } from "./RigaPrenotazione";

type Dati = { oggi: string; giorno: string; prenotazioni: Awaited<ReturnType<typeof prenotazioniDel>>; giorni: Awaited<ReturnType<typeof settimanaPrenotazioni>>; link: string };
const VALIDE = ["da_confermare", "confermata", "arrivati"];

export function Prenotazioni({ daConfermare }: { daConfermare: boolean }) {
  const { locale, avvisa } = useDemo();
  const [giorno, setGiorno] = useState<string | null>(null);
  const [solo, setSolo] = useState<string>(daConfermare ? "da_confermare" : "");
  const { dati: d, errore, vecchi } = useDati<Dati>(`/api/prenotazioni?locale=${locale}${giorno ? `&giorno=${giorno}` : ""}`);
  const conte = useMemo(() => {
    const c: Record<string, number> = {};
    d?.prenotazioni.forEach((p) => (c[p.stato] = (c[p.stato] ?? 0) + 1));
    return c;
  }, [d]);
  const righe = d?.prenotazioni.filter((p) => !solo || p.stato === solo) ?? [];
  const ore = [...new Set(righe.map((p) => p.ora))];
  const valide = d?.prenotazioni.filter((p) => VALIDE.includes(p.stato)) ?? [];
  const coperti = valide.reduce((t, p) => t + p.persone, 0);
  const g = giorno ?? d?.giorno ?? null;
  const aperto = d?.giorni.find((x) => x.giorno === g)?.aperto;
  const somma = (ora: string) => valide.filter((p) => p.ora === ora).reduce((t, p) => t + p.persone, 0);
  return (
    <>
      <Testata bassa titolo="Prenotazioni" sotto={g ? (g === d?.oggi ? `Stasera, ${giornoLungo(g)}` : giornoLungo(g)) : " "}>
        <div className="numeri affiancati">
          <Numero valore={d && (aperto === false ? "Chiuso" : intero(coperti))} nome={aperto === false ? "" : "coperti"} />
          <Numero valore={d && intero(valide.length)} nome={valide.length === 1 ? "prenotazione" : "prenotazioni"} />
        </div>
      </Testata>
      <div className="fascia">
        {!d ? <Attesa errore={errore} /> : <>
          <div className="giorni" role="group" aria-label="Scegli il giorno">
            {d.giorni.map((x) => (
              <button key={x.giorno} aria-pressed={x.giorno === g} onClick={() => setGiorno(x.giorno)}>
                <span>{x.giorno === d.oggi ? "oggi" : inizialeGiorno(x.giorno)}</span><b>{giornoCorto(x.giorno)}</b><i>{x.aperto ? intero(x.coperti) : "Chiuso"}</i>
              </button>
            ))}
          </div>
          <div className="gruppi stati" role="group" aria-label="Stato">
            <button aria-pressed={!solo} onClick={() => setSolo("")}>Tutte<b>{d.prenotazioni.length}</b></button>
            {Object.entries(STATI).filter(([k]) => conte[k] || solo === k).map(([k, n]) => <button key={k} aria-pressed={solo === k} onClick={() => setSolo(k)}>{k === "confermata" ? "Confermate" : k === "annullata" ? "Annullate" : n}<b>{conte[k] ?? 0}</b></button>)}
          </div>
          <div className={vecchi ? "sbiadito" : undefined}>
            {righe.length === 0 ? <p className="vuoto">{locale === "prossima" ? "Questo locale non è ancora aperto: chi è interessato entra nella lista d'attesa." : aperto === false ? "In questo giorno il locale è chiuso." : solo ? "Nessuna prenotazione in questo stato." : "Ancora nessuna prenotazione per questo giorno."}</p>
              : ore.map((o) => (
                <section key={o} className="fascia-oraria" aria-label={`Ore ${o}`}>
                  <h2>{o}<span>{intero(somma(o))} coperti</span></h2>
                  <ul className="prenotazioni">{righe.filter((p) => p.ora === o).map((p) => <RigaPrenotazione key={p.id} p={p} conLocale={locale === "rete"} oggi={d.oggi} />)}</ul>
                </section>
              ))}
          </div>
          <aside className="link-pubblico">
            <div><h2>Da dove arrivano</h2><p>Dalla pagina di prenotazione, che si collega al vostro sito e a Instagram. Chi prenota entra anche in archivio.</p></div>
            <div className="tasti"><a className="tasto nero" href={new URL(d.link).pathname} target="_blank" rel="noreferrer"><ArrowSquareOut aria-hidden weight="bold" />Prova a prenotare</a>
              <button className="tasto linea" onClick={() => navigator.clipboard.writeText(d.link).then(() => avvisa("Link copiato"), () => avvisa(d.link))}><Copy aria-hidden weight="bold" />Copia il link</button></div>
          </aside>
        </>}
      </div>
    </>
  );
}
