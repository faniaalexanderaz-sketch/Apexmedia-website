"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { CLINICA } from "@data/clinica";
import { MOTIVI, cosaPortare, motivoDa } from "@data/prestazioni";
import { VETERINARI, veterinarioDa } from "@data/veterinari";
import { codicePrenotazione, giorniPrenotabili, slotPer, type Slot } from "@/lib/agenda";
import { campanello } from "@/lib/audio";
import { dataDa, dataLunga, etaDi, giornoBreve, isoDi, meseBreve } from "@/lib/eta";
import { scaricaIcs } from "@/lib/ics";
import { gsap, motoRidotto, scorriA } from "@/lib/moto";
import { Medaglietta, datiIncisi } from "../Medaglietta";
import { useStato, type Prenotazione } from "../Stato";

const PASSI = ["Animale", "Motivo", "Veterinario", "Giorno e ora", "Proprietario", "Conferma"];

type Scelte = { motivo: string; vet: string; giorno: string; ora: string; assegnato: string };
type Proprietario = { nome: string; telefono: string; email: string; note: string };

export function Prenota() {
  const { pronto, oggi, specie, cambiaSpecie, scheda, bozza, aggiornaBozza, salvaScheda, eta, prenotazioni, aggiungiPrenotazione, richiesta, vaiA } = useStato();
  const id = useId();
  const foglio = useRef<HTMLDivElement>(null);
  const [passo, setPasso] = useState(0);
  const [scelte, setScelte] = useState<Scelte>({ motivo: "", vet: "primo", giorno: "", ora: "", assegnato: "" });
  const [prop, setProp] = useState<Proprietario>({ nome: "", telefono: "", email: "", note: "" });
  const [errori, setErrori] = useState<Record<string, string>>({});
  const [fatta, setFatta] = useState<Prenotazione | null>(null);
  const [vistoRichiesta, setVistoRichiesta] = useState(0);
  const primaVolta = useRef(true);

  // Arrivo da un bottone del sito: motivo o veterinario già scelti.
  if (richiesta.n !== vistoRichiesta) {
    setVistoRichiesta(richiesta.n);
    setFatta(null);
    setErrori({});
    setScelte((s) => ({ ...s, motivo: richiesta.motivo ?? s.motivo, vet: richiesta.vet ?? s.vet, giorno: "", ora: "", assegnato: "" }));
    setPasso(scheda ? (richiesta.motivo ? 2 : 1) : 0);
  }

  const giorni = useMemo(() => (oggi ? giorniPrenotabili(oggi, 12) : []), [oggi]);
  const presi = useMemo(() => prenotazioni.map((p) => `${p.vetId}|${p.giorno}|${p.ora}`), [prenotazioni]);
  const liberiPerGiorno = useMemo(() => giorni.map((g) => slotPer(scelte.vet, g, presi).filter((s) => s.libero).length), [giorni, scelte.vet, presi]);
  const giornoScelto = scelte.giorno ? dataDa(scelte.giorno) : null;
  const slot: Slot[] = useMemo(() => (giornoScelto ? slotPer(scelte.vet, giornoScelto, presi) : []), [giornoScelto, scelte.vet, presi]);

  const motivo = scelte.motivo ? motivoDa(scelte.motivo) : null;
  const vetScelto = veterinarioDa(scelte.assegnato || scelte.vet);

  // Cambio di passo: il nuovo contenuto si scopre dall'alto, il fuoco va al titolo.
  useEffect(() => {
    if (primaVolta.current) {
      primaVolta.current = false;
      return;
    }
    const el = foglio.current;
    if (!el) return;
    el.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
    // Se il foglio è finito sotto l'header o fuori schermo, si riporta in vista.
    const testa = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--testa")) || 0;
    const cima = (el.parentElement ?? el).getBoundingClientRect().top;
    if (cima < testa + 8 || cima > window.innerHeight * 0.6) scorriA(cima + window.scrollY - testa - 16);
    if (motoRidotto()) return;
    const t = gsap.fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.6, ease: "tenda", clearProps: "clipPath" });
    return () => {
      t.kill();
    };
  }, [passo, fatta]);

  const avanti = () => {
    const e: Record<string, string> = {};
    if (passo === 0) {
      if (!scheda) {
        if (!bozza.nome.trim()) e.nome = "Inserire il nome dell'animale.";
        if (!bozza.nascita || !oggi || !etaDi(bozza.nascita, oggi)) e.nascita = "Inserire una data di nascita valida, non nel futuro.";
        if (!Object.keys(e).length) salvaScheda();
      }
    }
    if (passo === 1 && !scelte.motivo) e.motivo = "Scegliere il motivo della visita.";
    if (passo === 3 && (!scelte.giorno || !scelte.ora)) e.ora = "Scegliere un giorno e un orario libero.";
    if (passo === 4) {
      if (prop.nome.trim().split(/\s+/).length < 2) e.pnome = "Inserire nome e cognome.";
      if (prop.telefono.replace(/\D/g, "").length < 8) e.telefono = "Inserire un numero di telefono, per esempio 333 123 4567.";
      if (prop.email && !/^\S+@\S+\.\S+$/.test(prop.email)) e.email = "Controllare l'indirizzo email.";
    }
    setErrori(e);
    if (Object.keys(e).length) {
      requestAnimationFrame(() => foglio.current?.querySelector<HTMLElement>("[aria-invalid='true'], .errore")?.focus?.());
      return;
    }
    if (passo === 4) conferma();
    else setPasso((p) => p + 1);
  };

  const conferma = () => {
    if (!motivo || !scheda) return;
    const p: Prenotazione = {
      codice: codicePrenotazione(`${scheda.nome}|${scelte.giorno}|${scelte.ora}|${prop.telefono}|${prenotazioni.length}`),
      giorno: scelte.giorno,
      ora: scelte.ora,
      minuti: motivo.minuti,
      motivoId: motivo.id,
      vetId: scelte.assegnato || scelte.vet,
      animale: scheda.nome,
      specie,
      proprietario: prop.nome.trim(),
      telefono: prop.telefono.trim(),
    };
    aggiungiPrenotazione(p);
    setFatta(p);
    setPasso(5);
    campanello();
  };

  const ics = () => {
    if (!fatta) return;
    const m = motivoDa(fatta.motivoId);
    scaricaIcs({
      codice: fatta.codice,
      giorno: fatta.giorno,
      ora: fatta.ora,
      minuti: fatta.minuti,
      motivo: m.nome,
      veterinario: veterinarioDa(fatta.vetId)?.nome ?? "",
      animale: fatta.animale,
      portare: cosaPortare(m, fatta.specie),
    });
  };

  const nuova = () => {
    setFatta(null);
    setScelte({ motivo: "", vet: "primo", giorno: "", ora: "", assegnato: "" });
    setPasso(1);
  };

  const riepilogo: { etichetta: string; valore: string; passo: number }[] = [];
  if (scheda && passo > 0) riepilogo.push({ etichetta: "Animale", valore: `${scheda.nome}, ${specie}${eta ? `, ${eta.testo}` : ""}`, passo: 0 });
  if (motivo && passo > 1) riepilogo.push({ etichetta: "Motivo", valore: `${motivo.nome}, ${motivo.prezzo}`, passo: 1 });
  if (passo > 2) riepilogo.push({ etichetta: "Veterinario", valore: vetScelto?.nome ?? "Primo disponibile", passo: 2 });
  if (scelte.ora && giornoScelto && passo > 3) riepilogo.push({ etichetta: "Giorno e ora", valore: `${dataLunga(giornoScelto)}, ore ${scelte.ora}`, passo: 3 });
  if (passo > 4 && fatta) riepilogo.push({ etichetta: "Proprietario", valore: `${fatta.proprietario}, ${fatta.telefono}`, passo: 4 });

  const errore = (nome: string) =>
    errori[nome] && (
      <p className="errore" id={`${id}-${nome}-errore`} tabIndex={-1}>
        {errori[nome]}
      </p>
    );
  const attr = (nome: string) => ({ id: `${id}-${nome}`, "aria-invalid": errori[nome] ? (true as const) : undefined, "aria-describedby": errori[nome] ? `${id}-${nome}-errore` : undefined });
  const giornoFatto = fatta ? dataDa(fatta.giorno) : null;
  const motivoFatto = fatta ? motivoDa(fatta.motivoId) : null;

  return (
    <section className="vista prenota" id="prenota" aria-labelledby="titolo-prenota">
      <div className="prenota-lato">
        <p className="occhiello">Prenotazione online</p>
        <h2 className="t-h2" id="titolo-prenota" tabIndex={-1}>
          Prenota una visita
        </h2>
        <p className="prenota-guida">Sei passi, circa due minuti. Per le urgenze non usare questo modulo: telefonare al {CLINICA.prontoSoccorso}.</p>
        <ol className="riepilogo" aria-label="Scelte fatte">
          {riepilogo.map((r) => (
            <li key={r.etichetta}>
              <span>{r.etichetta}</span>
              <b>{r.valore}</b>
              {!fatta && (
                <button type="button" className="link" onClick={() => setPasso(r.passo)}>
                  Modifica<span className="visuallyhidden"> {r.etichetta.toLowerCase()}</span>
                </button>
              )}
            </li>
          ))}
        </ol>
        <p className="prenota-demo">Demo: nessun dato viene inviato, nessun pagamento.</p>
      </div>

      <div className="prenota-foglio">
        <p className="passi" aria-hidden="true">
          {PASSI.map((p, i) => (
            <span key={p} data-stato={i === passo ? "ora" : i < passo ? "fatto" : "dopo"}>
              {p}
            </span>
          ))}
        </p>
        <div
          className="foglio"
          ref={foglio}
          onInput={(e) => {
            // L'errore di un campo sparisce appena lo si corregge.
            const t = e.target as HTMLInputElement;
            const nome = t.type === "radio" ? "motivo" : t.id.slice(id.length + 1);
            if (errori[nome]) setErrori((v) => Object.fromEntries(Object.entries(v).filter(([k]) => k !== nome)));
          }}
          onClick={() => {
            if (errori.ora) setErrori((v) => Object.fromEntries(Object.entries(v).filter(([k]) => k !== "ora")));
          }}
        >
          {passo === 0 && (
            <div className="passo">
              <h3 className="t-h3" tabIndex={-1}>
                <span className="passo-numero">Passo 1 di 6</span>Per quale animale
              </h3>
              {pronto && scheda ? (
                <div className="animale-scheda">
                  <p>
                    <b>{scheda.nome}</b>, {specie}
                    {eta ? `, ${eta.testo}` : ""}
                    {scheda.peso ? `, ${scheda.peso.replace(".", ",")} kg` : ""}.
                  </p>
                  <p className="t-piccolo">Dati presi dalla scheda dell&apos;animale.</p>
                  <button type="button" className="link" onClick={() => vaiA("scheda")}>
                    Modifica la scheda
                  </button>
                </div>
              ) : (
                <div className="passo-campi">
                  <p className="t-piccolo">Bastano nome, specie e data di nascita. I dati vengono salvati nella scheda dell&apos;animale, in questo browser.</p>
                  <div className="campo">
                    <label htmlFor={`${id}-nome`}>Nome dell&apos;animale</label>
                    <input {...attr("nome")} type="text" maxLength={12} value={bozza.nome} autoComplete="off" onChange={(e) => aggiornaBozza({ nome: e.target.value })} />
                    {errore("nome")}
                  </div>
                  <fieldset className="campo">
                    <legend>Specie</legend>
                    <div className="scelta-doppia">
                      {(["cane", "gatto"] as const).map((s) => (
                        <label key={s}>
                          <input type="radio" name={`${id}-specie`} checked={specie === s} onChange={() => cambiaSpecie(s)} />
                          <span>{s === "cane" ? "Cane" : "Gatto"}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <div className="campo">
                    <label htmlFor={`${id}-nascita`}>Data di nascita</label>
                    <input {...attr("nascita")} type="date" value={bozza.nascita} max={oggi ? isoDi(oggi) : undefined} onChange={(e) => aggiornaBozza({ nascita: e.target.value })} />
                    {errore("nascita")}
                  </div>
                </div>
              )}
            </div>
          )}

          {passo === 1 && (
            <fieldset className="passo">
              <legend>
                <h3 className="t-h3" tabIndex={-1}>
                  <span className="passo-numero">Passo 2 di 6</span>Motivo della visita
                </h3>
              </legend>
              <div className="opzioni">
                {MOTIVI.map((m) => (
                  <label className="opzione" key={m.id}>
                    <input type="radio" name={`${id}-motivo`} checked={scelte.motivo === m.id} onChange={() => setScelte((s) => ({ ...s, motivo: m.id }))} />
                    <span className="opzione-nome">{m.nome}</span>
                    <span className="opzione-nota">
                      {m.nota} {m.minuti} minuti.
                    </span>
                    <span className="opzione-prezzo">{m.prezzo}</span>
                  </label>
                ))}
              </div>
              {errore("motivo")}
            </fieldset>
          )}

          {passo === 2 && (
            <fieldset className="passo">
              <legend>
                <h3 className="t-h3" tabIndex={-1}>
                  <span className="passo-numero">Passo 3 di 6</span>Con quale veterinario
                </h3>
              </legend>
              <div className="opzioni">
                <label className="opzione">
                  <input type="radio" name={`${id}-vet`} checked={scelte.vet === "primo"} onChange={() => setScelte((s) => ({ ...s, vet: "primo", giorno: "", ora: "", assegnato: "" }))} />
                  <span className="opzione-nome">Primo disponibile</span>
                  <span className="opzione-nota">Più orari liberi. Il nome del veterinario compare quando si sceglie l&apos;orario.</span>
                </label>
                {VETERINARI.map((v) => (
                  <label className="opzione" key={v.id}>
                    <input type="radio" name={`${id}-vet`} checked={scelte.vet === v.id} onChange={() => setScelte((s) => ({ ...s, vet: v.id, giorno: "", ora: "", assegnato: "" }))} />
                    <span className="opzione-nome">{v.nome}</span>
                    <span className="opzione-nota">
                      {v.ruolo}. {v.ambiti.join(". ")}.
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {passo === 3 && (
            <div className="passo">
              <h3 className="t-h3" tabIndex={-1}>
                <span className="passo-numero">Passo 4 di 6</span>Giorno e ora
              </h3>
              <div className="giorni" role="radiogroup" aria-label="Giorno">
                {giorni.map((g, i) => {
                  const iso = isoDi(g);
                  return (
                    <button key={iso} type="button" role="radio" className="giorno" aria-checked={scelte.giorno === iso} disabled={liberiPerGiorno[i] === 0} onClick={() => setScelte((s) => ({ ...s, giorno: iso, ora: "", assegnato: "" }))}>
                      <span>{giornoBreve(g)}</span>
                      <b>{g.getDate()}</b>
                      <span>{meseBreve(g)}</span>
                      <span className="visuallyhidden">{liberiPerGiorno[i] === 0 ? ", nessun orario libero" : `, ${liberiPerGiorno[i]} orari liberi`}</span>
                    </button>
                  );
                })}
              </div>
              {giornoScelto ? (
                <>
                  <p className="slot-giorno">
                    {dataLunga(giornoScelto)}
                    {giornoScelto.getDay() === 6 ? ". Il sabato si riceve solo al mattino." : "."}
                  </p>
                  {(["Mattino", "Pomeriggio"] as const).map((parte) => {
                    const lista = slot.filter((s) => (Number(s.ora.split(":")[0]) < 13) === (parte === "Mattino"));
                    if (!lista.length) return null;
                    return (
                      <div className="slot-gruppo" key={parte} role="radiogroup" aria-label={parte}>
                        <span className="gruppo-titolo">{parte}</span>
                        <div className="slot">
                          {lista.map((s) => (
                            <button key={s.ora} type="button" role="radio" aria-checked={scelte.ora === s.ora} disabled={!s.libero} onClick={() => setScelte((x) => ({ ...x, ora: s.ora, assegnato: s.veterinario }))}>
                              {s.ora}
                              {!s.libero && <span className="visuallyhidden"> occupato</span>}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                  <p className="slot-esito" role="status">
                    {scelte.ora && vetScelto ? `Ore ${scelte.ora} con ${vetScelto.nome}.` : "Gli orari barrati sono già occupati."}
                  </p>
                </>
              ) : (
                <p className="slot-esito">Scegliere un giorno per vedere gli orari liberi. I giorni senza orari liberi non sono selezionabili.</p>
              )}
              {errore("ora")}
            </div>
          )}

          {passo === 4 && (
            <div className="passo">
              <h3 className="t-h3" tabIndex={-1}>
                <span className="passo-numero">Passo 5 di 6</span>Dati del proprietario
              </h3>
              <div className="passo-campi">
                <div className="campo">
                  <label htmlFor={`${id}-pnome`}>Nome e cognome</label>
                  <input {...attr("pnome")} type="text" autoComplete="name" value={prop.nome} onChange={(e) => setProp((p) => ({ ...p, nome: e.target.value }))} />
                  {errore("pnome")}
                </div>
                <div className="campo-riga">
                  <div className="campo">
                    <label htmlFor={`${id}-telefono`}>Telefono</label>
                    <input {...attr("telefono")} type="tel" autoComplete="tel" value={prop.telefono} onChange={(e) => setProp((p) => ({ ...p, telefono: e.target.value }))} />
                  </div>
                  <div className="campo">
                    <label htmlFor={`${id}-email`}>
                      Email <span className="facoltativo">facoltativa</span>
                    </label>
                    <input {...attr("email")} type="email" autoComplete="email" value={prop.email} onChange={(e) => setProp((p) => ({ ...p, email: e.target.value }))} />
                  </div>
                </div>
                {errore("telefono")}
                {errore("email")}
                <div className="campo">
                  <label htmlFor={`${id}-note`}>
                    Note per il veterinario <span className="facoltativo">facoltative</span>
                  </label>
                  <textarea id={`${id}-note`} rows={3} value={prop.note} maxLength={300} onChange={(e) => setProp((p) => ({ ...p, note: e.target.value }))} />
                </div>
              </div>
            </div>
          )}

          {passo === 5 && fatta && giornoFatto && motivoFatto && (
            <div className="passo conferma">
              <div className="conferma-testo">
                <h3 className="t-h3" tabIndex={-1}>
                  <span className="passo-numero">Passo 6 di 6</span>Prenotazione registrata
                </h3>
                <p className="conferma-codice">
                  Codice <b>{fatta.codice}</b>
                </p>
                <p>
                  {motivoFatto.nome} per {fatta.animale}, {dataLunga(giornoFatto)} alle {fatta.ora}, con {veterinarioDa(fatta.vetId)?.nome}. Durata prevista {fatta.minuti} minuti. Prezzo: {motivoFatto.prezzo.toLowerCase()}.
                </p>
                <h4 className="gruppo-titolo">Cosa portare</h4>
                <ul className="portare">
                  {cosaPortare(motivoFatto, fatta.specie).map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
                <p className="t-piccolo">
                  Presentarsi in accettazione 10 minuti prima, in {CLINICA.via}. Per spostare o annullare: {CLINICA.telefono}.
                </p>
                <div className="passo-azioni">
                  <button type="button" className="pillola" onClick={ics}>
                    Aggiungi al calendario (.ics)
                  </button>
                  <button type="button" className="pillola pillola--bordo" onClick={nuova}>
                    Nuova prenotazione
                  </button>
                </div>
              </div>
              {scheda && (
                <div className="conferma-oggetto">
                  <Medaglietta specie={fatta.specie} dati={datiIncisi(scheda, fatta.specie)} immediata compatta />
                </div>
              )}
            </div>
          )}
        </div>

        {passo < 5 && (
          <div className="passo-azioni">
            {passo > 0 && (
              <button type="button" className="pillola pillola--bordo" onClick={() => { setErrori({}); setPasso((p) => p - 1); }}>
                Indietro
              </button>
            )}
            <button type="button" className="pillola" onClick={avanti}>
              {passo === 4 ? "Conferma la prenotazione" : "Continua"}
            </button>
          </div>
        )}
      </div>

      <footer className="piede">
        <p>
          {CLINICA.nome} · {CLINICA.via}, {CLINICA.cap} {CLINICA.citta} · {CLINICA.telefono}
        </p>
        <p>Sito dimostrativo realizzato da Apex Media. Attività, persone e prodotti non reali.</p>
      </footer>
    </section>
  );
}
