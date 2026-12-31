"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { nomeLocale } from "@/data/locali";
import { chiedi, ErroreApi } from "@/lib/client";
import { GRUPPI, type Gruppo } from "@/lib/gruppi";
import { componi, COSTO_MESSAGGIO, MODELLI, STOP } from "@/lib/testi";
import { euro, intero } from "@/lib/tempo";
import { useDati, useDemo } from "./Contesto";
import { Testata } from "./Guscio";
import { euroDaTesto } from "./Pezzi";

type Chi = { tutti: number; conConsenso: number; esclusi: number; esempi: { nome: string; locale: string }[] };
type Conte = { conte: Record<Gruppo, number> };
const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];

function testoIniziale(modello: string, giorno?: string) {
  const m = MODELLI.find((x) => x.id === modello)!;
  const g = giorno && GIORNI.includes(giorno) ? giorno : null;
  return g ? m.testo.replace("stasera", `${g} sera`) : m.testo;
}

export function Messaggi({ gruppo: g0, modello: m0, giorno }: { gruppo?: string; modello?: string; giorno?: string }) {
  const { locale, ruolo, avvisa, rev } = useDemo();
  const primo = MODELLI.find((m) => m.id === m0) ?? MODELLI.find((m) => m.gruppo === g0) ?? MODELLI[0];
  const [gruppo, setGruppo] = useState<Gruppo | "attesa">(g0 === "attesa" ? "attesa" : (GRUPPI.find((g) => g.id === g0)?.id ?? (primo.gruppo as Gruppo)));
  const [modello, setModello] = useState(primo.id);
  const [testo, setTesto] = useState(() => testoIniziale(primo.id, giorno));
  const [costo, setCosto] = useState((COSTO_MESSAGGIO / 100).toFixed(2).replace(".", ","));
  const [chi, setChi] = useState<Chi | null>(null);
  const [quale, setQuale] = useState(0);
  const [fa, setFa] = useState(false);
  const [esito, setEsito] = useState<{ n: number } | null>(null);
  const [errore, setErrore] = useState("");
  const area = useRef<HTMLTextAreaElement>(null);
  const fine = useRef<HTMLDivElement>(null);
  const attesa = gruppo === "attesa";
  const locali = useMemo(() => (locale === "rete" || locale === "prossima" ? [] : [locale]), [locale]);
  const { dati: conte } = useDati<Conte>(`/api/clienti?locale=${locale === "prossima" ? "rete" : locale}`);

  useEffect(() => {
    const c = new AbortController();
    chiedi<Chi>("/api/messaggi", { metodo: "POST", corpo: { gruppo, locali }, segnale: c.signal })
      .then((d) => { setChi(d); setQuale(0); setErrore(""); })
      .catch((e) => { if (!c.signal.aborted) setErrore(e instanceof ErroreApi ? e.message : "Dati non disponibili."); });
    return () => c.abort();
  }, [gruppo, locali, rev]);
  useEffect(() => setEsito(null), [gruppo, locali, testo]);

  const metti = (s: string) => {
    const a = area.current!;
    const da = a.selectionStart ?? testo.length, al = a.selectionEnd ?? da;
    setTesto(testo.slice(0, da) + s + testo.slice(al));
    requestAnimationFrame(() => { a.focus(); a.setSelectionRange(da + s.length, da + s.length); });
  };
  const cent = Number(costo.replace(",", ".")) * 100;
  const prezzo = Number.isFinite(cent) && euroDaTesto(costo) !== null ? cent : COSTO_MESSAGGIO;
  const es = chi?.esempi[quale % Math.max(1, chi.esempi.length)];
  const senzaStop = !testo.includes(STOP);
  const pronto = !!chi?.conConsenso && !senzaStop && testo.trim().length >= 10;
  const prova = async () => {
    setFa(true);
    try {
      const r = await chiedi<Chi>("/api/messaggi", { metodo: "POST", corpo: { gruppo, locali, testo, prova: true } });
      setEsito({ n: r.conConsenso });
      requestAnimationFrame(() => fine.current?.focus());
    } catch (e) {
      avvisa((e as ErroreApi).message, "errore");
    }
    setFa(false);
  };
  const nomeGruppo = attesa ? "Lista d'attesa" : GRUPPI.find((x) => x.id === gruppo)!.nome;
  return (
    <>
      <Testata bassa titolo="Messaggi" sotto={`WhatsApp a chi ha dato il consenso${locali.length ? `, ${nomeLocale(locale)}` : ", tutta la rete"}`} />
      <div className="fascia messaggi">
        <section aria-labelledby="t-chi" className="passo">
          <h2 id="t-chi"><b>1</b>A chi</h2>
          <div className="scelte" role="radiogroup" aria-labelledby="t-chi">
            {[...GRUPPI.map((g) => ({ id: g.id as Gruppo | "attesa", nome: g.nome, spiega: g.spiega, n: conte?.conte[g.id] })), ...(ruolo === "sede" ? [{ id: "attesa" as const, nome: "Lista d'attesa", spiega: "Aspettano la prossima apertura", n: attesa ? chi?.tutti : undefined }] : [])].map((g) => (
              <label key={g.id} className={gruppo === g.id ? "scelto" : ""}><input type="radio" name="gruppo" checked={gruppo === g.id} onChange={() => setGruppo(g.id)} />
                <span>{g.nome}{g.spiega && <small>{g.spiega}</small>}</span><b>{g.n === undefined ? "" : intero(g.n)}</b></label>
            ))}
          </div>
          <p className="nota">{locali.length ? "" : "Per scrivere ai clienti di un solo locale, sceglilo in alto."}</p>
        </section>
        <section aria-labelledby="t-cosa" className="passo">
          <h2 id="t-cosa"><b>2</b>Cosa</h2>
          <div className="gruppi" role="group" aria-label="Testi pronti">
            {MODELLI.filter((m) => ruolo === "sede" || m.gruppo !== "attesa").map((m) => <button key={m.id} aria-pressed={modello === m.id} onClick={() => { setModello(m.id); setTesto(testoIniziale(m.id, giorno)); }}>{m.nome}</button>)}
          </div>
          <label className="campo"><span>Testo del messaggio</span><textarea ref={area} rows={8} maxLength={900} value={testo} onChange={(e) => setTesto(e.target.value)} /></label>
          <div className="inserisci"><button className="tasto linea piccolo" onClick={() => metti("{nome}")}>Aggiungi il nome</button><button className="tasto linea piccolo" onClick={() => metti("{locale}")}>Aggiungi il locale</button></div>
          {senzaStop && <p className="errore" role="alert">Manca la frase per non ricevere altri messaggi. <button className="collega" onClick={() => setTesto(`${testo.trim()} ${STOP}`)}>Rimettila</button></p>}
        </section>
        <section aria-labelledby="t-controlla" className="passo controlla">
          <h2 id="t-controlla"><b>3</b>Controlla</h2>
          <div className="bolla"><p>{es ? componi(testo, es.nome, es.locale) : "Nessun destinatario da mostrare."}</p></div>
          {!!chi && chi.esempi.length > 1 && <button className="collega" onClick={() => setQuale(quale + 1)}>Guarda come arriva a un altro cliente</button>}
          {errore ? <p className="errore" role="alert">{errore}</p> : (
            <dl className="conto">
              <div className="forte"><dt>Lo ricevono</dt><dd>{chi ? intero(chi.conConsenso) : "…"}</dd></div>
              <div><dt>Esclusi, senza consenso</dt><dd>{chi ? intero(chi.esclusi) : "…"}</dd></div>
              <div><dt><label htmlFor="costo">Costo di un messaggio, stima</label></dt><dd><span className="con-euro"><input id="costo" inputMode="decimal" value={costo} onChange={(e) => setCosto(e.target.value)} /><b>€</b></span></dd></div>
              <div className="forte"><dt>Costo totale, stima</dt><dd>{chi ? euro(chi.conConsenso * prezzo) : "…"}</dd></div>
            </dl>)}
          {esito ? <div className="esito" ref={fine} tabIndex={-1} role="status"><strong>Invio simulato. Nessun messaggio è stato spedito.</strong><p>Con WhatsApp collegato sarebbe partito verso {intero(esito.n)} {esito.n === 1 ? "cliente" : "clienti"} del gruppo &quot;{nomeGruppo}&quot;.</p></div>
            : <><button className="tasto largo" disabled={!pronto || fa} onClick={prova}>{fa ? "Un momento" : "Prova l'invio"}</button><p className="nota">In questa demo WhatsApp non è collegato: non parte niente.</p></>}
        </section>
      </div>
    </>
  );
}
