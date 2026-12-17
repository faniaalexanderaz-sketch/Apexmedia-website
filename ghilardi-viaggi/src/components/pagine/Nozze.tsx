"use client";
/* Pagine 9–12: viaggi di nozze, lista nozze dimostrativa, tour di gruppo, partenze. */
import { useState } from "react";
import { LISTA_NOZZE, PARTENZE, viaggio } from "@data/viaggi";
import { vaiAPagina } from "@/lib/libro";
import { usaArchivio } from "@/lib/archivio";
import { quoteDate, quoteLibere, totali } from "@/lib/lista";
import { codice } from "@/lib/codice";
import { intervallo, dataMedia, euro } from "@/lib/formati";
import { suona } from "@/lib/suoni";
import { Bollo, Campo, Conta, Foto } from "./comuni";
import { usaAppuntamento } from "./stato";

export function Nozze() {
  const imposta = usaAppuntamento((s) => s.imposta);
  return (
    <>
      <p className="eti">Viaggi di nozze</p>
      <h2 className="t-2" style={{ marginTop: "0.45em" }}>
        Il viaggio e la lista nozze <em>nella stessa pratica.</em>
      </h2>
      <Foto
        nome="srilanka-persone"
        style={{ marginTop: "1.6em", height: "21em" }}
        sizes="(max-width: 999px) 90vw, 480px"
        fuoco="50% 38%"
        didascalia="Atollo di Baa, Maldive"
      />
      <p className="txt" style={{ marginTop: "1.2em" }}>
        La Dott.ssa Martina Bosio segue i viaggi di nozze dal 2015. Il primo colloquio dura 45 minuti ed è gratuito. Conviene fissarlo da otto a dieci mesi prima
        della data.
      </p>
      <dl className="voci due-col" style={{ marginTop: "1.2em" }}>
        <div>
          <dt className="eti">Progetto scritto</dt>
          <dd className="mono">Entro 5 giorni lavorativi</dd>
        </div>
        <div>
          <dt className="eti">Lista nozze</dt>
          <dd className="mono">Aperta entro 48 ore dalla conferma</dd>
        </div>
        <div>
          <dt className="eti">Quote</dt>
          <dd className="mono">Da 40 a 80 € l&apos;una</dd>
        </div>
        <div>
          <dt className="eti">Saldo</dt>
          <dd className="mono">30 giorni prima della partenza</dd>
        </div>
      </dl>
      <div className="spinta" />
      <button
        type="button"
        className="casella"
        onClick={() => {
          imposta({ consulente: "martina", tema: "Viaggio di nozze" });
          void vaiAPagina("appuntamento");
        }}
      >
        Prenota un colloquio con la Dott.ssa Bosio
      </button>
    </>
  );
}

export function ListaNozze() {
  const contributi = usaArchivio((s) => s.contributi);
  const salva = usaArchivio((s) => s.salvaContributo);
  const [voce, setVoce] = useState<string>("");
  const [quote, setQuote] = useState(1);
  const [nome, setNome] = useState("");
  const [messaggio, setMessaggio] = useState("");
  const [errore, setErrore] = useState("");
  const [fatto, setFatto] = useState<{ codice: string; voce: string; importo: number } | null>(null);
  const L = LISTA_NOZZE;
  const tot = totali(L.voci, contributi);
  const scelta = L.voci.find((x) => x.id === voce);
  const libere = scelta ? quoteLibere(scelta, contributi) : 0;

  const conferma = () => {
    if (!scelta) return;
    if (nome.trim().length < 3) {
      setErrore("Scrivere nome e cognome: gli sposi lo leggono accanto alla quota.");
      return;
    }
    const c = codice("N");
    salva({ codice: c, voce: scelta.id, quote, nome: nome.trim(), messaggio: messaggio.trim(), quando: new Date().toISOString() });
    suona("timbro");
    setFatto({ codice: c, voce: scelta.voce, importo: quote * scelta.quota });
    setVoce("");
    setQuote(1);
    setMessaggio("");
    setErrore("");
  };

  return (
    <>
      <div className="fila fine-riga">
        <p className="eti">Lista nozze · {L.codice}</p>
        <p className="eti">Esempio</p>
      </div>
      <h2 className="t-3" style={{ marginTop: "0.5em", fontSize: "2.2em" }}>
        {L.sposi}
      </h2>
      <p className="mono" style={{ marginTop: "0.3em" }}>
        {viaggio(L.viaggio).nome} · partenza {dataMedia(L.partenza)}
      </p>
      <div className="raccolto" role="img" aria-label={`Raccolti ${euro(tot.raccolto)} su ${euro(tot.totale)}, ${tot.percento} per cento`}>
        <span style={{ width: `${tot.percento}%` }} />
      </div>
      <p className="mono" style={{ marginTop: "0.4em" }}>
        Raccolti {euro(tot.raccolto)} di {euro(tot.totale)} · {tot.percento}%
      </p>

      {fatto ? (
        <div className="esito" role="status">
          <Bollo testo="REGISTRATA" sotto={fatto.codice} />
          <p className="txt" style={{ marginTop: "1.2em" }}>
            Quota registrata: {fatto.voce}, {euro(fatto.importo)}. Il codice è {fatto.codice}. Gli sposi ricevono l&apos;elenco delle quote con i messaggi sette giorni
            prima della partenza.
          </p>
          <p className="demo-nota" style={{ marginTop: "0.8em" }}>
            Demo: nessun dato viene inviato, nessun pagamento.
          </p>
          <div className="spinta" />
          <button type="button" className="casella" onClick={() => setFatto(null)}>
            Torna alla lista
          </button>
        </div>
      ) : (
        <>
          <ul className="lista-nozze scorre" style={{ marginTop: "1em" }}>
            {L.voci.map((x) => {
              const date = quoteDate(x, contributi);
              const piena = date >= x.quote;
              return (
                <li key={x.id}>
                  <label className="scelta" data-off={piena ? "" : undefined}>
                    <input
                      type="radio"
                      name="voce-lista"
                      value={x.id}
                      checked={voce === x.id}
                      disabled={piena}
                      onChange={() => {
                        setVoce(x.id);
                        setQuote(1);
                      }}
                    />
                    <span className="quadro" aria-hidden="true" />
                    <span className="lista-voce">
                      <span className="t-3">{x.voce}</span>
                      <span className="demo-nota">
                        {x.dettaglio} · quota {euro(x.quota)}
                      </span>
                    </span>
                    <span className="mono lista-conto">{piena ? "Completa" : `${date} di ${x.quote}`}</span>
                  </label>
                </li>
              );
            })}
          </ul>
          {scelta ? (
            <div className="dono">
              <Conta etichetta={`Quote da ${euro(scelta.quota)}`} valore={quote} min={1} max={Math.max(1, Math.min(libere, 10))} onCambia={setQuote} />
              <div className="due-campi">
                <Campo etichetta="Nome e cognome" errore={errore}>
                  {(p) => <input {...p} type="text" autoComplete="name" value={nome} onChange={(e) => setNome(e.target.value)} />}
                </Campo>
                <Campo etichetta="Messaggio per gli sposi (facoltativo)">
                  {(p) => <input {...p} type="text" maxLength={120} value={messaggio} onChange={(e) => setMessaggio(e.target.value)} />}
                </Campo>
              </div>
              <div className="fila azione" style={{ marginTop: "1em" }}>
                <button type="button" className="casella" onClick={() => setVoce("")}>
                  Annulla
                </button>
                <button type="button" className="casella piena" style={{ flex: "1 1 auto" }} onClick={conferma}>
                  Conferma {euro(quote * scelta.quota)}
                </button>
              </div>
            </div>
          ) : (
            <p className="demo-nota" style={{ marginTop: "0.9em" }}>
              Scegliere una voce per regalare una o più quote. Demo: nessun dato viene inviato, nessun pagamento.
            </p>
          )}
        </>
      )}
    </>
  );
}

export function Gruppi() {
  return (
    <>
      <p className="eti">Tour di gruppo accompagnati</p>
      <h2 className="t-2" style={{ marginTop: "0.45em" }}>
        Da 12 a 24 persone, <em>con un accompagnatore dell&apos;agenzia.</em>
      </h2>
      <Foto nome="fiordi-paesaggio" style={{ marginTop: "1.6em", height: "20em" }} sizes="(max-width: 999px) 90vw, 480px" didascalia="Geirangerfjord, giugno" />
      <p className="txt" style={{ marginTop: "1.2em" }}>
        Si parte in pullman da piazza Garibaldi, davanti all&apos;agenzia. Il Sig. Stefano Ricci accompagna di persona quattro partenze all&apos;anno. Il gruppo è confermato
        con 12 iscritti; sotto quel numero l&apos;acconto torna per intero entro 7 giorni.
      </p>
      <dl className="voci due-col" style={{ marginTop: "1.2em" }}>
        <div>
          <dt className="eti">Acconto</dt>
          <dd className="mono">25% all&apos;iscrizione</dd>
        </div>
        <div>
          <dt className="eti">Saldo</dt>
          <dd className="mono">30 giorni prima</dd>
        </div>
        <div>
          <dt className="eti">Riunione</dt>
          <dd className="mono">10 giorni prima, ore 18:30, in agenzia</dd>
        </div>
        <div>
          <dt className="eti">Camera singola</dt>
          <dd className="mono">Supplemento scritto in ogni programma</dd>
        </div>
      </dl>
    </>
  );
}

export function Partenze() {
  const aggiornaBozza = usaArchivio((s) => s.aggiornaBozza);
  const chiedi = (slug: string, data: string, giorni: number) => {
    aggiornaBozza({ destinazione: slug, mese: data.slice(0, 7), flessibile: false, durata: giorni });
    void vaiAPagina("preventivo");
  };
  return (
    <>
      <div className="fila fine-riga">
        <p className="eti">Partenze 2027</p>
        <p className="eti">Posti aggiornati ogni sera alle 19:00</p>
      </div>
      <hr className="riga" style={{ marginTop: "0.8em" }} />
      <ul className="partenze scorre">
        {PARTENZE.map((p) => {
          const v = viaggio(p.viaggio);
          return (
            <li key={p.id}>
              <div className="p-data mono">
                {intervallo(p.data, p.ritorno)}
              </div>
              <div className="p-corpo">
                <h3 className="t-3">{v.nome}</h3>
                <p className="demo-nota">
                  {v.giorni} giorni · da {euro(v.prezzoDa)} · accompagna {p.accompagna}
                </p>
                <div className="posti" role="img" aria-label={`${p.liberi} posti liberi su ${p.posti}`}>
                  {Array.from({ length: p.posti }, (_, i) => (
                    <i key={i} data-preso={i < p.posti - p.liberi ? "" : undefined} />
                  ))}
                </div>
              </div>
              <div className="p-azione">
                <span className="mono">{p.liberi ? `${p.liberi} liberi su ${p.posti}` : "Completo"}</span>
                <button
                  type="button"
                  className="lnk"
                  onClick={() => chiedi(p.viaggio, p.data, v.giorni)}
                  aria-label={`${p.liberi ? "Chiedi un posto" : "Lista d'attesa"}: ${v.nome}, partenza ${dataMedia(p.data)}`}
                >
                  {p.liberi ? "Chiedi un posto" : "Lista d'attesa"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="spinta" />
      <p className="demo-nota">Quadrato pieno: posto assegnato. Quadrato vuoto: posto libero. Il gruppo parte con 12 iscritti.</p>
    </>
  );
}
