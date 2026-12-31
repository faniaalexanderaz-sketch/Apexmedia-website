"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, CaretDown, CaretUp } from "@phosphor-icons/react";
import type { paginaOggi } from "@/lib/repo/sala";
import { euroTondi, giornoLungo, intero, percento, ultimaVisita } from "@/lib/tempo";
import { useDati, useDemo } from "./Contesto";
import { Testata } from "./Guscio";
import { Margherita } from "./Margherita";
import { ModuloIncasso } from "./ModuloIncasso";
import { Attesa, Numero, useVisita } from "./Pezzi";
import { RigaPrenotazione } from "./RigaPrenotazione";

type Dati = Awaited<ReturnType<typeof paginaOggi>>;
type Rete = Extract<Dati, { vista: "rete" }>;
type Uno = Extract<Dati, { vista: "locale" }>;

export function Oggi() {
  const { locale } = useDemo();
  const { dati, errore } = useDati<Dati>(`/api/oggi?locale=${locale}`);
  const d = dati as Dati | null;
  const lista = d?.vista === "locale" && d.locale.inApertura;
  return (
    <>
      <Testata titolo="Oggi" sotto={d ? <>{giornoLungo(d.oggi)}{d.vista === "locale" && !lista && <><br />{d.locale.nome}: {d.locale.aperto ? `aperto ${d.locale.orario}` : "chiuso"}</>}{d.vista === "rete" && <><br />{d.aperti} locali aperti su {d.quantiLocali}</>}</> : " "}>
        <div className="numeri">
          {lista && d.vista === "locale" ? <Numero grande valore={intero(d.locale.attesa)} nome="persone in lista d'attesa" /> : <>
            <Numero grande valore={d && intero(d.nuovi)} nome={d?.nuovi === 1 ? "nuovo cliente oggi" : "nuovi clienti oggi"} />
            <Numero valore={d && (d.aperti ? intero(d.coperti) : "Chiuso")} nome={d && !d.aperti ? "stasera nessuna prenotazione" : "coperti prenotati stasera"} />
            <Numero valore={d && (d.previsto === null ? "Chiuso" : euroTondi(d.previsto))} nome="incasso previsto" nota="È una stima" />
          </>}
        </div>
      </Testata>
      {!d ? <div className="fascia"><Attesa errore={errore} /></div> : d.vista === "rete" ? <DellaRete d={d} /> : lista ? <InApertura d={d} /> : <DelLocale d={d} />}
    </>
  );
}

function DaFare({ d }: { d: Dati }) {
  const cose: { testo: React.ReactNode; tasto: string; via: string }[] = [];
  if (d.daConfermare) cose.push({ testo: <><b>{intero(d.daConfermare)}</b> {d.daConfermare === 1 ? "prenotazione di stasera da confermare" : "prenotazioni di stasera da confermare"}</>, tasto: "Confermale", via: "/prenotazioni?stato=da_confermare" });
  if (d.gruppi.mancano) cose.push({ testo: <><b>{intero(d.gruppi.mancano)}</b> {d.gruppi.mancano === 1 ? "cliente manca" : "clienti mancano"} da più di 60 giorni</>, tasto: "Scrivi a loro", via: "/messaggi?gruppo=mancano" });
  if (d.gruppi.compleanno) cose.push({ testo: <><b>{intero(d.gruppi.compleanno)}</b> {d.gruppi.compleanno === 1 ? "compleanno" : "compleanni"} nei prossimi 14 giorni</>, tasto: "Prepara gli auguri", via: "/messaggi?gruppo=compleanno&modello=compleanno" });
  if (!cose.length) return null;
  return (
    <section className="da-fare" aria-labelledby="t-fare">
      <h2 id="t-fare">Da fare</h2>
      <ul>{cose.map((c) => <li key={c.via}><p>{c.testo}</p><Link href={c.via}>{c.tasto}<ArrowRight aria-hidden weight="bold" /></Link></li>)}</ul>
    </section>
  );
}

const COLONNE = [["nome", "Locale"], ["raccolti", "Clienti raccolti in 30 giorni"], ["coperti", "Coperti stasera"], ["quota", "Clienti tornati"]] as const;
const CORTE = { nome: "Locale", raccolti: "Raccolti 30 gg", coperti: "Stasera", quota: "Tornati" };
function DellaRete({ d }: { d: Rete }) {
  const { scegli } = useDemo();
  const [per, setPer] = useState<{ c: (typeof COLONNE)[number][0]; su: boolean }>({ c: "nome", su: true });
  const righe = [...d.locali].sort((a, b) => {
    const v = per.c === "nome" ? a.nome.localeCompare(b.nome, "it") : per.c === "coperti" ? (a.aperto ? a.coperti : -1) - (b.aperto ? b.coperti : -1) : a[per.c] - b[per.c];
    return (per.su ? v : -v) || a.nome.localeCompare(b.nome, "it");
  });
  return (
    <div className="fascia due">
      <section aria-labelledby="t-locali">
        <h2 id="t-locali">I locali stasera</h2>
        <table className="tabella locali">
          <thead><tr>{COLONNE.map(([c, nome]) => (
            <th key={c} scope="col" aria-sort={per.c === c ? (per.su ? "ascending" : "descending") : "none"}>
              <button onClick={() => setPer({ c, su: per.c === c ? !per.su : c === "nome" })}><span className="lungo">{nome}</span><span className="corto" aria-hidden>{CORTE[c]}</span>{per.c === c && (per.su ? <CaretUp aria-hidden weight="bold" /> : <CaretDown aria-hidden weight="bold" />)}</button>
            </th>))}</tr></thead>
          <tbody>{righe.map((l) => (
            <tr key={l.id} onClick={() => { scegli(l.id); scrollTo({ top: 0 }); }}>
              <th scope="row"><button>{l.nome}</button></th>
              <td>{intero(l.raccolti)}</td><td>{l.aperto ? intero(l.coperti) : <span className="chiuso">Chiuso</span>}</td><td>{percento(l.quota)}</td>
            </tr>))}</tbody>
        </table>
        <p className="nota">Clienti tornati: quanti, tra chi è venuto in quel locale, ci sono stati almeno due volte.</p>
      </section>
      <div className="colonna">
        <DaFare d={d} />
        {d.aperture.map((a) => (
          <section key={a.id} className="apertura" aria-labelledby={`t-${a.id}`}>
            <h2 id={`t-${a.id}`}>Prossima apertura</h2>
            <p><strong>{intero(a.attesa)}</strong> persone in lista d&apos;attesa</p>
            <p className="nota">È un esempio: il locale e la lista sono inventati.</p>
            <Link className="tasto linea" href="/messaggi?gruppo=attesa&modello=apertura">Prepara il messaggio di apertura</Link>
            <button className="collega" onClick={() => { scegli(a.id); scrollTo({ top: 0 }); }}>Vedi la lista</button>
          </section>
        ))}
      </div>
    </div>
  );
}

function DelLocale({ d }: { d: Uno }) {
  const router = useRouter();
  const { segna, fa } = useVisita();
  const [incasso, setIncasso] = useState(false);
  return (
    <div className="fascia due">
      <section aria-labelledby="t-stasera">
        <h2 id="t-stasera">Prenotazioni di stasera</h2>
        {!d.locale.aperto ? <p className="vuoto">Oggi il locale è chiuso.</p> : d.prenotazioni.length === 0 ? <p className="vuoto">Ancora nessuna prenotazione per stasera.</p>
          : <ul className="prenotazioni">{d.prenotazioni.map((p) => <RigaPrenotazione key={p.id} p={p} conLocale={false} oggi={d.oggi} conOra />)}</ul>}
      </section>
      <div className="colonna">
        <section className="incasso-oggi" aria-labelledby="t-incasso">
          <h2 id="t-incasso">Incasso di oggi</h2>
          {incasso ? <ModuloIncasso g={{ giorno: d.oggi, aperto: true, dati: null }} locale={d.locale.id} fine={() => setIncasso(false)} />
            : !d.locale.aperto ? <p className="nota">Oggi il locale è chiuso.</p>
            : d.incassoOggi !== null ? <p><strong>{euroTondi(d.incassoOggi)}</strong> <button className="collega" onClick={() => router.push("/incassi")}>Correggi</button></p>
            : <button className="tasto nero" onClick={() => setIncasso(true)}>Inserisci incasso</button>}
        </section>
        <section aria-labelledby="t-ultimi">
          <h2 id="t-ultimi">Ultimi iscritti</h2>
          <ul className="ultimi">{d.ultimi.map((c) => (
            <li key={c.id} className={c.nuovo ? "nuova" : ""}>
              <Margherita petali={c.petali} className="mini" />
              <div className="chi"><Link href={`/clienti?cliente=${c.id}`}>{c.nome} {c.cognome}</Link>{c.nuovo && <em className="arrivata">Appena arrivato</em>}<span>{c.ultima ? `Ultima visita: ${ultimaVisita(c.ultima, d.oggi).toLowerCase()}` : "Non è ancora venuto"}</span></div>
              <button className="tasto linea piccolo" disabled={fa === c.id} onClick={() => segna(c, d.locale.id)}>Segna visita</button>
            </li>))}</ul>
          <Link className="collega" href="/clienti">Tutti i clienti</Link>
        </section>
        <DaFare d={d} />
      </div>
    </div>
  );
}

function InApertura({ d }: { d: Uno }) {
  return (
    <div className="fascia due">
      <section aria-labelledby="t-lista">
        <h2 id="t-lista">Ultimi in lista</h2>
        <ul className="ultimi">{d.ultimi.map((c) => <li key={c.id} className={c.nuovo ? "nuova" : ""}><Margherita petali={0} className="mini" /><div className="chi"><Link href={`/clienti?cliente=${c.id}`}>{c.nome} {c.cognome}</Link>{c.nuovo && <em className="arrivata">Appena arrivato</em>}<span>{c.consenso ? "Vuole ricevere i messaggi" : "Senza consenso ai messaggi"}</span></div></li>)}</ul>
        <Link className="collega" href="/clienti">Tutta la lista</Link>
      </section>
      <div className="colonna">
        <section className="apertura" aria-labelledby="t-apre">
          <h2 id="t-apre">Prima di aprire</h2>
          <p>Questo locale non prende ancora prenotazioni. Chi è interessato lascia il numero e riceve un messaggio il giorno in cui si può prenotare.</p>
          <Link className="tasto" href="/messaggi?gruppo=attesa&modello=apertura">Prepara il messaggio di apertura</Link>
          <Link className="tasto linea" href="/clienti/raccogli">Apri il QR della lista</Link>
        </section>
      </div>
    </div>
  );
}
