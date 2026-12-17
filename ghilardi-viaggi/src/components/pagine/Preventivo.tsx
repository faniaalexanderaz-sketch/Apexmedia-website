"use client";
/* Pagine 13–14: viaggi su misura e richiesta di preventivo in cinque passi più i contatti. */
import { useEffect, useMemo, useRef, useState } from "react";
import { METODO } from "@data/agenzia";
import { VIAGGI, viaggio } from "@data/viaggi";
import { vaiAPagina } from "@/lib/libro";
import { usaArchivio, type Preventivo as TPreventivo } from "@/lib/archivio";
import { INTERESSI, PASSI, errori, rispostaEntro, type Ritmo, type Sistemazione } from "@/lib/preventivo";
import { codice } from "@/lib/codice";
import { aISO, dataLunga, euro, meseNome } from "@/lib/formati";
import { suona } from "@/lib/suoni";
import { Bollo, Campo, Conta, Foto, Scelta, alPrimoErrore } from "./comuni";

export function SuMisura() {
  return (
    <>
      <p className="eti">Viaggi su misura</p>
      <h2 className="t-2" style={{ marginTop: "0.45em" }}>
        Un itinerario scritto <em>dopo un colloquio di 45 minuti.</em>
      </h2>
      <Foto nome="agenzia-scrivania" style={{ marginTop: "1.6em", height: "19em" }} sizes="(max-width: 999px) 90vw, 480px" fuoco="50% 60%" didascalia="Carte di una pratica in corso" />
      <ol className="metodo" style={{ marginTop: "1.4em" }}>
        {METODO.map((m) => (
          <li key={m.titolo}>
            <span className="mono">{m.tempo}</span>
            <div>
              <h3 className="t-3">{m.titolo}</h3>
              <p className="txt-p">{m.testo}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="spinta" />
      <p className="demo-nota">La proposta comprende due revisioni. Il costo della consulenza, 60 €, è scalato dal saldo alla conferma del viaggio.</p>
    </>
  );
}

const RITMI: { id: Ritmo; nome: string; nota: string }[] = [
  { id: "lento", nome: "Lento", nota: "3 notti o più per tappa" },
  { id: "medio", nome: "Medio", nota: "2 notti per tappa" },
  { id: "intenso", nome: "Intenso", nota: "Una tappa al giorno" },
];
const SISTEMAZIONI: { id: Sistemazione; nome: string; nota: string }[] = [
  { id: "essenziale", nome: "Essenziale", nota: "3 stelle, pensioni, rifugi" },
  { id: "comoda", nome: "Comoda", nota: "4 stelle, posizione centrale" },
  { id: "superiore", nome: "Superiore", nota: "5 stelle e dimore storiche" },
];

function prossimiMesi(n = 18) {
  const d = new Date();
  d.setDate(1);
  return Array.from({ length: n }, (_, i) => {
    const x = new Date(d.getFullYear(), d.getMonth() + i + 1, 1);
    return { v: aISO(x).slice(0, 7), n: `${meseNome(x.getMonth())} ${x.getFullYear()}` };
  });
}

export function Preventivo() {
  const b = usaArchivio((s) => s.bozza);
  const aggiorna = usaArchivio((s) => s.aggiornaBozza);
  const salva = usaArchivio((s) => s.salvaPreventivo);
  const [passo, setPasso] = useState(0);
  const [err, setErr] = useState<Record<string, string>>({});
  const [fatto, setFatto] = useState<TPreventivo | null>(null);
  const testa = useRef<HTMLHeadingElement>(null);
  const modulo = useRef<HTMLFormElement>(null);
  const mesi = useMemo(() => prossimiMesi(), []);
  const primo = useRef(true);

  useEffect(() => {
    if (primo.current) {
      primo.current = false;
      return;
    }
    testa.current?.focus({ preventScroll: true });
  }, [passo, fatto]);

  const vaiAvanti = () => {
    const e = errori(b, passo);
    setErr(e);
    if (Object.keys(e).length) {
      alPrimoErrore(modulo.current);
      return;
    }
    if (passo < 5) {
      setPasso(passo + 1);
      return;
    }
    const ora = new Date();
    const p: TPreventivo = { codice: codice("P"), quando: ora.toISOString(), entro: rispostaEntro(ora).toISOString(), bozza: b };
    salva(p);
    suona("timbro");
    setFatto(p);
    setPasso(0);
  };

  if (fatto) {
    const entro = new Date(fatto.entro);
    const d = fatto.bozza;
    const dest = d.destinazione === "consiglio" ? "Destinazione da consigliare" : d.destinazione === "altro" ? d.altraDestinazione : viaggio(d.destinazione).nome;
    return (
      <div className="esito" role="status">
        <p className="eti">Richiesta di preventivo</p>
        <h2 className="t-2" style={{ marginTop: "0.45em" }} tabIndex={-1} ref={testa}>
          Richiesta registrata.
        </h2>
        <div style={{ marginTop: "1.6em" }}>
          <Bollo testo="REGISTRATO" sotto={fatto.codice} />
        </div>
        <dl className="voci" style={{ marginTop: "1.8em" }}>
          <div>
            <dt className="eti">Codice della pratica</dt>
            <dd className="mono codice-grande">{fatto.codice}</dd>
          </div>
          <div>
            <dt className="eti">Risposta scritta entro 48 ore lavorative</dt>
            <dd className="mono">
              Entro {dataLunga(aISO(entro))}, ore {String(entro.getHours()).padStart(2, "0")}:00
            </dd>
          </div>
          <div>
            <dt className="eti">Riepilogo</dt>
            <dd className="mono">
              {dest} · {d.durata} giorni · {d.adulti + d.ragazzi} {d.adulti + d.ragazzi === 1 ? "persona" : "persone"} · {euro(d.budget)} a persona
            </dd>
          </div>
        </dl>
        <p className="txt-p" style={{ marginTop: "1em" }}>
          La proposta arriva dal consulente che seguirà la pratica. Il codice serve per ogni telefonata in agenzia.
        </p>
        <p className="demo-nota" style={{ marginTop: "0.8em" }}>
          Demo: nessun dato viene inviato, nessun pagamento. La richiesta resta in questo browser, a pagina 18.
        </p>
        <div className="spinta" />
        <div className="fila">
          <button type="button" className="casella" onClick={() => setFatto(null)}>
            Nuova richiesta
          </button>
          <button type="button" className="casella piena" style={{ flex: "1 1 auto" }} onClick={() => void vaiAPagina("appuntamento")}>
            Prenota un appuntamento
          </button>
        </div>
      </div>
    );
  }

  const possibili = VIAGGI.filter((v) => v.prezzoDa <= b.budget).map((v) => v.nome);

  return (
    <form
      ref={modulo}
      className="modulo"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        vaiAvanti();
      }}
    >
      <div className="fila fine-riga">
        <p className="eti">Richiesta di preventivo</p>
        <p className="eti" aria-hidden="true">
          {passo < 5 ? `Passo ${passo + 1} di 5` : "Invio"}
        </p>
      </div>
      <div className="passi" role="img" aria-label={passo < 5 ? `Passo ${passo + 1} di 5: ${PASSI[passo]}` : "Ultimo passo: contatti e invio"}>
        {PASSI.slice(0, 5).map((p, i) => (
          <i key={p} data-fatto={i < passo ? "" : undefined} data-ora={i === passo ? "" : undefined} />
        ))}
      </div>
      <h2 className="t-2" style={{ marginTop: "0.7em" }} tabIndex={-1} ref={testa}>
        {
          [
            "Dove andare",
            "Quando e per quanti giorni",
            "Chi parte",
            "Quanto spendere, a persona",
            "Come viaggiare",
            "A chi rispondere",
          ][passo]
        }
      </h2>

      <div className="passo">
        {passo === 0 && (
          <fieldset>
            <legend className="sr">Destinazione</legend>
            <div className="scelte due fitte">
              {VIAGGI.map((v) => (
                <Scelta key={v.slug} nome="dest" valore={v.slug} scelto={b.destinazione === v.slug} onScelta={() => aggiorna({ destinazione: v.slug, durata: v.giorni })}>
                  <b>{v.nome}</b>
                  <span>
                    {v.giorni} gg · da&nbsp;{euro(v.prezzoDa).replace(" ", "\u00a0")}
                  </span>
                </Scelta>
              ))}
            </div>
            <div className="scelte fitte" style={{ marginTop: "1em" }}>
              <Scelta nome="dest" valore="altro" scelto={b.destinazione === "altro"} onScelta={() => aggiorna({ destinazione: "altro" })}>
                <b>Un&apos;altra destinazione</b>
              </Scelta>
              <Scelta nome="dest" valore="consiglio" scelto={b.destinazione === "consiglio"} onScelta={() => aggiorna({ destinazione: "consiglio" })}>
                <b>Consigliatemi voi</b>
                <span>La destinazione si decide al colloquio</span>
              </Scelta>
            </div>
            {err.destinazione && (
              <span className="errore" role="alert">
                {err.destinazione}
              </span>
            )}
            {b.destinazione === "altro" && (
              <div style={{ marginTop: "1em" }}>
                <Campo etichetta="Paese o zona" errore={err.altraDestinazione}>
                  {(p) => <input {...p} type="text" value={b.altraDestinazione} onChange={(e) => aggiorna({ altraDestinazione: e.target.value })} />}
                </Campo>
              </div>
            )}
          </fieldset>
        )}

        {passo === 1 && (
          <>
            <Campo etichetta="Mese di partenza" errore={err.mese}>
              {(p) => (
                <select {...p} value={b.mese} onChange={(e) => aggiorna({ mese: e.target.value, flessibile: e.target.value ? b.flessibile : true })}>
                  <option value="">Da decidere</option>
                  {mesi.map((m) => (
                    <option key={m.v} value={m.v}>
                      {m.n}
                    </option>
                  ))}
                </select>
              )}
            </Campo>
            <div className="scelte" style={{ marginTop: "1.2em" }}>
              <Scelta tipo="checkbox" nome="fless" valore="1" scelto={b.flessibile} onScelta={() => aggiorna({ flessibile: !b.flessibile })}>
                <b>Date libere</b>
                <span>L&apos;agenzia propone il periodo migliore per clima e prezzo</span>
              </Scelta>
            </div>
            <div style={{ marginTop: "1.4em" }}>
              <Conta etichetta="Durata" valore={b.durata} min={2} max={45} onCambia={(n) => aggiorna({ durata: n })} unita="giorni" />
            </div>
            {err.durata && (
              <span className="errore" role="alert">
                {err.durata}
              </span>
            )}
          </>
        )}

        {passo === 2 && (
          <>
            <Conta etichetta="Adulti" valore={b.adulti} min={1} max={24} onCambia={(n) => aggiorna({ adulti: n })} />
            <Conta etichetta="Ragazzi sotto i 12 anni" valore={b.ragazzi} min={0} max={10} onCambia={(n) => aggiorna({ ragazzi: n })} />
            {err.adulti && (
              <span className="errore" role="alert">
                {err.adulti}
              </span>
            )}
            <p className="demo-nota" style={{ marginTop: "1em" }}>
              Da 12 persone in su la richiesta passa al Sig. Ricci, che segue i gruppi.
            </p>
          </>
        )}

        {passo === 3 && (
          <>
            <Campo etichetta="Budget per persona, voli compresi" errore={err.budget}>
              {(p) => (
                <input
                  {...p}
                  onInput={undefined}
                  type="range"
                  min={500}
                  max={8000}
                  step={100}
                  value={b.budget}
                  onChange={(e) => aggiorna({ budget: Number(e.target.value) })}
                  aria-valuetext={`${euro(b.budget)} a persona`}
                />
              )}
            </Campo>
            <output className="mono budget">{euro(b.budget)}</output>
            <p className="txt-p" style={{ marginTop: "1em" }}>
              {possibili.length
                ? `Con questa cifra partono dal catalogo: ${possibili.join(", ")}.`
                : "Sotto i 1.390 € il catalogo non ha partenze: la proposta sarà scritta da zero."}
            </p>
            <p className="demo-nota" style={{ marginTop: "0.6em" }}>
              Totale indicativo per {b.adulti + b.ragazzi} {b.adulti + b.ragazzi === 1 ? "persona" : "persone"}: {euro(b.budget * (b.adulti + b.ragazzi))}.
            </p>
          </>
        )}

        {passo === 4 && (
          <>
            <fieldset>
              <legend className="eti">Ritmo</legend>
              <div className="scelte tre fitte">
                {RITMI.map((r) => (
                  <Scelta key={r.id} nome="ritmo" valore={r.id} scelto={b.ritmo === r.id} onScelta={() => aggiorna({ ritmo: r.id })}>
                    <b>{r.nome}</b>
                    <span>{r.nota}</span>
                  </Scelta>
                ))}
              </div>
            </fieldset>
            <fieldset style={{ marginTop: "1.1em" }}>
              <legend className="eti">Sistemazioni</legend>
              <div className="scelte tre fitte">
                {SISTEMAZIONI.map((r) => (
                  <Scelta key={r.id} nome="sist" valore={r.id} scelto={b.sistemazione === r.id} onScelta={() => aggiorna({ sistemazione: r.id })}>
                    <b>{r.nome}</b>
                    <span>{r.nota}</span>
                  </Scelta>
                ))}
              </div>
            </fieldset>
            <fieldset style={{ marginTop: "1.1em" }}>
              <legend className="eti">Interessi (anche più di uno)</legend>
              <div className="scelte due fitte">
                {INTERESSI.map((x) => (
                  <Scelta
                    key={x}
                    tipo="checkbox"
                    nome="interessi"
                    valore={x}
                    scelto={b.interessi.includes(x)}
                    onScelta={() => aggiorna({ interessi: b.interessi.includes(x) ? b.interessi.filter((y) => y !== x) : [...b.interessi, x] })}
                  >
                    <b>{x}</b>
                  </Scelta>
                ))}
              </div>
            </fieldset>
          </>
        )}

        {passo === 5 && (
          <>
            <Campo etichetta="Nome e cognome" errore={err.nome}>
              {(p) => <input {...p} type="text" autoComplete="name" value={b.nome} onChange={(e) => aggiorna({ nome: e.target.value })} />}
            </Campo>
            <div className="due-campi" style={{ marginTop: "1em" }}>
              <Campo etichetta="Telefono" errore={err.telefono}>
                {(p) => <input {...p} type="tel" autoComplete="tel" inputMode="tel" value={b.telefono} onChange={(e) => aggiorna({ telefono: e.target.value })} />}
              </Campo>
              <Campo etichetta="Email" errore={err.email}>
                {(p) => <input {...p} type="email" autoComplete="email" value={b.email} onChange={(e) => aggiorna({ email: e.target.value })} />}
              </Campo>
            </div>
            <div style={{ marginTop: "1em" }}>
              <Campo etichetta="Note per il consulente (facoltative)">
                {(p) => <textarea {...p} rows={2} maxLength={400} value={b.note} onChange={(e) => aggiorna({ note: e.target.value })} />}
              </Campo>
            </div>
            <div className="scelte" style={{ marginTop: "1.1em" }}>
              <Scelta tipo="checkbox" nome="consenso" valore="1" scelto={b.consenso} onScelta={() => aggiorna({ consenso: !b.consenso })}>
                <b>Acconsento a essere ricontattato per questa richiesta</b>
              </Scelta>
            </div>
            {err.consenso && (
              <span className="errore" role="alert">
                {err.consenso}
              </span>
            )}
          </>
        )}
      </div>

      <div className="spinta" />
      <p className="demo-nota" style={{ marginBottom: "0.8em" }}>
        Demo: nessun dato viene inviato, nessun pagamento.
      </p>
      <div className="fila azione">
        <button type="button" className="casella" onClick={() => setPasso(Math.max(0, passo - 1))} disabled={passo === 0}>
          Indietro
        </button>
        <button type="submit" className="casella piena" style={{ flex: "1 1 auto" }}>
          {passo < 5 ? "Avanti" : "Conferma"}
        </button>
      </div>
    </form>
  );
}
