"use client";
import { useEffect, useRef, useState } from "react";
import { X } from "@phosphor-icons/react";
import { APERTI } from "@/data/locali";
import { chiedi, type ErroreApi } from "@/lib/client";
import type { scheda } from "@/lib/repo/clienti";
import { giornoCorto, giornoDi, giornoLungo, nomeMese } from "@/lib/tempo";
import { useDati, useDemo } from "./Contesto";
import { Margherita } from "./Margherita";
import { Attesa, telefono, useVisita } from "./Pezzi";
import { STATI } from "./RigaPrenotazione";

type Dati = Awaited<ReturnType<typeof scheda>>;

/** Di fianco all'elenco sul computer, a tutto schermo sul telefono */
export function Scheda({ id, chiudi }: { id: string; chiudi: () => void }) {
  const { locale, ruolo } = useDemo();
  const { dati: c, errore } = useDati<Dati>(`/api/clienti/${id}${locale === "rete" ? "" : `?locale=${locale}`}`);
  const pannello = useRef<HTMLElement>(null);
  useEffect(() => {
    pannello.current?.focus({ preventScroll: true });
    const su = (e: KeyboardEvent) => e.key === "Escape" && !document.querySelector("dialog[open]") && chiudi();
    addEventListener("keydown", su);
    document.body.classList.add("scheda-aperta");
    return () => { removeEventListener("keydown", su); document.body.classList.remove("scheda-aperta"); };
  }, [chiudi]);
  return (
    <aside ref={pannello} className="scheda" tabIndex={-1} aria-label="Scheda del cliente">
      <button className="chiudi" aria-label="Chiudi la scheda" onClick={chiudi}><X aria-hidden weight="bold" /></button>
      {!c ? <Attesa errore={errore} /> : <Dentro c={c} sede={ruolo === "sede"} iniziale={locale !== "rete" && locale !== "prossima" ? locale : APERTI.some((l) => l.id === c.abitualeId) ? c.abitualeId : "somma"} />}
    </aside>
  );
}

function Dentro({ c, sede, iniziale }: { c: Dati; sede: boolean; iniziale: string }) {
  const { avvisa, tocca } = useDemo();
  const [petali, setPetali] = useState<number | null>(null);
  const [dove, setDove] = useState(iniziale);
  const [consegnato, setConsegnato] = useState(false);
  const { segna, fa } = useVisita((p) => { setPetali(p); setConsegnato(false); });
  const [nota, setNota] = useState(c.nota);
  useEffect(() => setPetali(null), [c.petali]);
  const p = petali ?? c.petali;
  const consegna = async () => {
    try {
      const r = await chiedi<{ petali: number }>(`/api/clienti/${c.id}/premio`, { metodo: "POST", tentativi: 1 });
      setPetali(r.petali);
      setConsegnato(true);
      tocca();
    } catch (e) {
      avvisa((e as ErroreApi).message, "errore");
      tocca();
    }
  };
  const salvaNota = async () => {
    if (nota.trim() === c.nota) return;
    try {
      await chiedi(`/api/clienti/${c.id}`, { metodo: "PATCH", corpo: { nota } });
      avvisa("Nota salvata");
      tocca();
    } catch (e) {
      avvisa((e as ErroreApi).message, "errore");
    }
  };
  const mancano = 8 - p;
  return (
    <>
      <div className="scheda-testa">
        <Margherita petali={p} tono="bianco" />
        <div>
          <h2>{c.nome} {c.cognome}</h2>
          {p === 8 ? <p className="premio">Premio da ritirare</p> : consegnato ? <p className="premio">Premio consegnato</p> : <p>{p} {p === 1 ? "petalo" : "petali"} su 8{p >= 6 ? `, ${mancano === 1 ? "manca una visita" : "mancano due visite"} al premio` : ""}</p>}
        </div>
      </div>
      <div className="scheda-azioni">
        {p === 8 && <button className="tasto nero" onClick={consegna}>Premio consegnato</button>}
        <button className="tasto" disabled={!!fa} onClick={() => segna({ id: c.id, nome: c.nome, petali: p }, dove)}>Segna visita</button>
        {sede && <label className="dove"><span>a</span><select value={dove} onChange={(e) => setDove(e.target.value)} aria-label="In quale locale">{APERTI.map((l) => <option key={l.id} value={l.id}>{l.nome}</option>)}</select></label>}
      </div>
      <dl className="dati">
        <div><dt>Telefono</dt><dd>{telefono(c.telefono)}</dd></div>
        <div><dt>Compleanno</dt><dd>{c.nato_giorno ? `${c.nato_giorno} ${nomeMese(c.nato_mese!)}` : "Non indicato"}</dd></div>
        <div><dt>Iscritto</dt><dd>{giornoLungo(giornoDi(new Date(c.creato_il)))}, {c.provenienza}{c.simulato && " (simulazione)"}</dd></div>
        <div><dt>Messaggi</dt><dd>{c.consenso && c.consenso_il ? `Consenso dato il ${giornoLungo(giornoDi(new Date(c.consenso_il)))}` : "Nessun consenso: non riceve promozioni"}</dd></div>
        <div><dt>Locali visitati</dt><dd>{c.luoghi.length ? c.luoghi.map((l) => `${l.nome} (${l.visite})`).join(", ") : "Ancora nessuno"}</dd></div>
        <div><dt>Premi ritirati</dt><dd>{c.premi}</dd></div>
      </dl>
      <label className="campo nota-campo"><span>Nota</span><textarea rows={2} maxLength={300} value={nota} placeholder="Per esempio: tavolo vicino alla finestra" onChange={(e) => setNota(e.target.value)} onBlur={salvaNota} /></label>
      <h3>Prenotazioni</h3>
      {c.prenotazioni.length ? <ul className="storia">{c.prenotazioni.slice(0, 6).map((x) => <li key={x.id}><b>{giornoCorto(x.giorno)}, {x.ora}</b><span>{x.locale}, {x.persone} {x.persone === 1 ? "persona" : "persone"}</span><i>{STATI[x.stato as keyof typeof STATI]}</i></li>)}</ul> : <p className="nota">Nessuna prenotazione.</p>}
      <h3>Visite: {c.visiteTotali}</h3>
      {c.visite.length ? <ul className="storia">{c.visite.slice(0, 8).map((x) => <li key={x.id}><b>{giornoCorto(x.giorno)}</b><span>{x.locale}</span></li>)}</ul> : <p className="nota">Non è ancora venuto.</p>}
    </>
  );
}
