"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { DownloadSimple, MagnifyingGlass, X } from "@phosphor-icons/react";
import { chiedi } from "@/lib/client";
import { GRUPPI, type Gruppo } from "@/lib/gruppi";
import type { ClienteLista, elenco } from "@/lib/repo/clienti";
import { adesso, giornoDi, intero, ultimaVisita } from "@/lib/tempo";
import { useDati, useDemo } from "./Contesto";
import { Testata } from "./Guscio";
import { Margherita } from "./Margherita";
import { Attesa, telefono } from "./Pezzi";
import { Scheda } from "./Scheda";

type Dati = Awaited<ReturnType<typeof elenco>>;

export function Clienti({ gruppo: iniziale, aperto }: { gruppo: Gruppo; aperto: string | null }) {
  const { locale } = useDemo();
  const [gruppo, setGruppo] = useState<Gruppo>(iniziale);
  const [testo, setTesto] = useState("");
  const [cerca, setCerca] = useState("");
  const [scelto, setScelto] = useState<string | null>(aperto);
  const [altre, setAltre] = useState<ClienteLista[]>([]);
  const [caricaAltre, setCaricaAltre] = useState(false);
  const chiave = `/api/clienti?locale=${locale}&gruppo=${gruppo}&cerca=${encodeURIComponent(cerca)}`;
  const { dati, errore, vecchi } = useDati<Dati>(chiave);
  useEffect(() => {
    const t = setTimeout(() => setCerca(testo), 220);
    return () => clearTimeout(t);
  }, [testo]);
  useEffect(() => setAltre([]), [chiave]);
  const prima = useRef(locale);
  useEffect(() => {
    if (prima.current !== locale) setScelto(null);
    prima.current = locale;
  }, [locale]);

  const og = giornoDi(adesso());
  const visti = new Set(dati?.clienti.map((c) => c.id));
  const tutti = dati ? [...dati.clienti, ...altre.filter((c) => !visti.has(c.id))] : [];
  const mostraAltri = async () => {
    setCaricaAltre(true);
    try {
      const d = await chiedi<Dati>(`${chiave}&pagina=${Math.ceil(tutti.length / dati!.perPagina)}`);
      setAltre((v) => [...v, ...d.clienti]);
    } catch {}
    setCaricaAltre(false);
  };
  const g = GRUPPI.find((x) => x.id === gruppo)!;
  const lista = locale === "prossima";
  return (
    <>
      <Testata bassa titolo="Clienti" sotto={dati ? lista ? `${intero(dati.conte.tutti)} persone in lista d'attesa` : `${intero(dati.conte.tutti)} in archivio, ${intero(dati.conte.con_consenso)} hanno dato il consenso ai messaggi` : " "}
        azioni={<Link className="tasto" href="/clienti/raccogli">Raccogli clienti</Link>} />
      <div className={`fascia clienti${scelto ? " con-scheda" : ""}`}>
        <section aria-label="Elenco clienti">
          <div className="filtri">
            <label className="cerca"><MagnifyingGlass aria-hidden weight="bold" /><span className="nascosto">Cerca per nome o numero</span>
              <input type="search" value={testo} onChange={(e) => setTesto(e.target.value)} placeholder="Cerca per nome o numero" autoComplete="off" />
              {testo && <button aria-label="Cancella la ricerca" onClick={() => setTesto("")}><X aria-hidden weight="bold" /></button>}
            </label>
            <div className="gruppi" role="group" aria-label="Gruppi di clienti">
              {GRUPPI.map((x) => <button key={x.id} aria-pressed={gruppo === x.id} onClick={() => setGruppo(x.id)}>{x.nome}<b>{dati ? intero(dati.conte[x.id]) : ""}</b></button>)}
            </div>
            <div className="riga-gruppo">
              <p className="nota">{g.spiega || "Prima gli ultimi arrivati"}</p>
              <a className="collega" href={`/api/clienti/csv?locale=${locale}&gruppo=${gruppo}`} download title="Solo clienti con il consenso"><DownloadSimple aria-hidden weight="bold" />Scarica chi ha dato il consenso</a>
            </div>
          </div>
          {!dati ? <Attesa errore={errore} righe={10} /> : tutti.length === 0 ? <p className="vuoto">{cerca ? `Nessun cliente trovato per "${cerca}".` : "In questo gruppo non c'è nessuno."}</p> : (
            <div className={vecchi ? "sbiadito" : undefined}>
              <table className="tabella persone">
                <thead><tr><th scope="col">Cliente</th><th scope="col">Locale abituale</th><th scope="col">Ultima visita</th><th scope="col" className="num">Visite</th><th scope="col">Arrivato da</th><th scope="col">Consenso</th></tr></thead>
                <tbody>{tutti.map((c) => (
                  <tr key={c.id} className={`${c.nuovo ? "nuova" : ""}${scelto === c.id ? " scelta" : ""}`} onClick={() => setScelto(c.id)}>
                    <th scope="row"><Margherita petali={c.petali} da={c.nuovo ? 0 : undefined} className="mini" /><button aria-expanded={scelto === c.id}>{c.nome} {c.cognome}</button>{c.nuovo && <em className="arrivata">Appena arrivato</em>}<small>{telefono(c.telefono)}</small></th>
                    <td data-n="Locale">{c.abituale}</td>
                    <td data-n="Ultima visita">{ultimaVisita(c.ultima, og)}</td>
                    <td data-n="Visite" className="num">{c.visite}</td>
                    <td data-n="Da">{c.provenienza}{c.simulato && " (simulato)"}</td>
                    <td data-n="Consenso">{c.consenso ? "Sì" : <span className="chiuso">No</span>}</td>
                  </tr>))}</tbody>
              </table>
              {tutti.length < dati.quanti && <button className="tasto linea altri" onClick={mostraAltri} disabled={caricaAltre}>{caricaAltre ? "Sto leggendo" : `Mostra altri (${intero(dati.quanti - tutti.length)})`}</button>}
            </div>
          )}
        </section>
        {scelto && <Scheda key={scelto} id={scelto} chiudi={() => setScelto(null)} />}
      </div>
    </>
  );
}
