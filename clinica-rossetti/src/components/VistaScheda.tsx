"use client";

import { useId, useState } from "react";
import { CLINICA, ORARI } from "@data/clinica";
import { TAPPE } from "@data/tappe";
import { dataDa, etaDi, isoDi } from "@/lib/eta";
import { scorriA } from "@/lib/moto";
import { Medaglietta, datiIncisi } from "./Medaglietta";
import { useStato } from "./Stato";

export function VistaScheda() {
  const { pronto, oggi, specie, cambiaSpecie, bozza, aggiornaBozza, scheda, salvaScheda, cancellaScheda, eta, vaiA, prenota, apriCalendario, audio } = useStato();
  const id = useId();
  const [errori, setErrori] = useState<Record<string, string>>({});
  const [salvata, setSalvata] = useState(false);

  const controlla = () => {
    const e: Record<string, string> = {};
    if (!bozza.nome.trim()) e.nome = "Inserire il nome dell'animale.";
    const n = dataDa(bozza.nascita);
    if (!bozza.nascita) e.nascita = "Inserire la data di nascita, anche approssimativa.";
    else if (!n || !oggi || !etaDi(bozza.nascita, oggi)) e.nascita = "La data di nascita non può essere nel futuro.";
    else if (oggi.getFullYear() - n.getFullYear() > 30) e.nascita = "Controllare l'anno di nascita.";
    const peso = Number(bozza.peso.replace(",", "."));
    if (bozza.peso && (!Number.isFinite(peso) || peso <= 0 || peso > 120)) e.peso = "Indicare il peso in chilogrammi, per esempio 24,5.";
    const chip = bozza.microchip.replace(/\s/g, "");
    if (chip && !/^\d{15}$/.test(chip)) e.microchip = "Il microchip ha 15 cifre.";
    return e;
  };

  const invia = (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = controlla();
    setErrori(e);
    if (Object.keys(e).length) {
      const primo = Object.keys(e)[0];
      document.getElementById(`${id}-${primo}`)?.focus();
      return;
    }
    salvaScheda();
    setSalvata(true);
    // Sul telefono il modulo sta sotto la medaglietta: dopo il salvataggio si torna a guardarla incisa.
    const riquadro = document.querySelector<HTMLElement>("#scheda .medaglietta-riquadro");
    if (riquadro && window.matchMedia("(max-width: 820px)").matches) {
      const attivo = document.activeElement;
      if (attivo instanceof HTMLInputElement) attivo.blur();
      const r = riquadro.getBoundingClientRect();
      const testa = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--testa")) || 0;
      if (r.top < testa || r.bottom > window.innerHeight) scorriA(Math.max(0, r.top + window.scrollY - testa - 12));
    }
  };

  const modificata = scheda && (scheda.nome !== bozza.nome.trim() || scheda.nascita !== bozza.nascita || scheda.peso !== bozza.peso || scheda.microchip !== bozza.microchip);
  const campo = (nome: keyof typeof bozza) => ({
    id: `${id}-${nome}`,
    "aria-invalid": errori[nome] ? true : undefined,
    "aria-describedby": errori[nome] ? `${id}-${nome}-errore` : undefined,
  });
  const errore = (nome: string) => errori[nome] && <p className="errore" id={`${id}-${nome}-errore`}>{errori[nome]}</p>;

  return (
    <section className="vista scheda" id="scheda" aria-labelledby="titolo-scheda">
      <div className="scheda-testo">
        <p className="occhiello">Corso Acqui 118, Alessandria</p>
        <h1 className="t-display" id="titolo-scheda" tabIndex={-1}>
          Clinica veterinaria ad Alessandria, dal 1994.
        </h1>
        <p className="t-guida">
          Tre veterinari e due assistenti per cani, gatti e piccoli animali. Ecografia, radiologia digitale e analisi del sangue in sede. Pronto soccorso reperibile 24 ore su 24.
        </p>
        <dl className="scheda-orari">
          {ORARI.map((o) => (
            <div key={o.giorni}>
              <dt>{o.giorni}</dt>
              <dd>{o.orari}</dd>
            </div>
          ))}
          <div>
            <dt>Telefono</dt>
            <dd>
              <a href={`tel:${CLINICA.telefonoLink}`}>{CLINICA.telefono}</a>
            </dd>
          </div>
        </dl>
      </div>

      <div className="scheda-oggetto">
        <Medaglietta specie={specie} dati={datiIncisi(bozza, specie)} attesa={audio === null ? "gesto" : "vista"} />
      </div>

      <form className="scheda-modulo" onSubmit={invia} noValidate aria-labelledby={`${id}-titolo`}>
        <h2 className="t-h3" id={`${id}-titolo`}>
          Scheda dell&apos;animale
        </h2>
        <p className="t-piccolo">I dati si incidono sulla medaglietta e precompilano la prenotazione. Restano in questo browser.</p>

        <div className="campo">
          <label htmlFor={`${id}-nome`}>Nome</label>
          <input {...campo("nome")} type="text" value={bozza.nome} maxLength={12} autoComplete="off" onChange={(e) => aggiornaBozza({ nome: e.target.value })} />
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
          <input {...campo("nascita")} type="date" value={bozza.nascita} max={oggi ? isoDi(oggi) : undefined} onChange={(e) => aggiornaBozza({ nascita: e.target.value })} />
          {errore("nascita")}
        </div>
        <div className="campo-riga">
          <div className="campo">
            <label htmlFor={`${id}-peso`}>Peso in kg</label>
            <input {...campo("peso")} type="text" inputMode="decimal" value={bozza.peso} maxLength={5} autoComplete="off" onChange={(e) => aggiornaBozza({ peso: e.target.value.replace(/[^\d.,]/g, "") })} />
          </div>
          <div className="campo">
            <label htmlFor={`${id}-microchip`}>
              Microchip <span className="facoltativo">facoltativo</span>
            </label>
            <input {...campo("microchip")} type="text" inputMode="numeric" value={bozza.microchip} maxLength={15} autoComplete="off" onChange={(e) => aggiornaBozza({ microchip: e.target.value.replace(/\D/g, "") })} />
          </div>
        </div>
        {errore("peso")}
        {errore("microchip")}

        <div className="scheda-azioni">
          <button type="submit" className="pillola">
            {scheda ? "Aggiorna la scheda" : "Salva la scheda"}
          </button>
          {scheda && (
            <button type="button" className="link" onClick={() => { cancellaScheda(); setSalvata(false); setErrori({}); }}>
              Cancella la scheda
            </button>
          )}
        </div>

        <div className="scheda-esito" role="status" aria-live="polite">
          {pronto && scheda && eta && !modificata && (
            <ul className={salvata ? "esito esito--nuovo" : "esito"}>
              <li>
                <span>Scheda salvata</span>
                <b>{scheda.nome}, {specie}</b>
              </li>
              <li>
                <span>Età attuale</span>
                <b>{eta.testo}, {TAPPE[eta.tappa].nome.toLowerCase()}</b>
              </li>
              <li className="esito-azioni">
                <button type="button" className="link" onClick={() => vaiA(`tappa-${eta.tappa}`)}>
                  Vai alla tappa
                </button>
                <button type="button" className="link" onClick={() => apriCalendario(true)}>
                  Calendario vaccinale
                </button>
                <button type="button" className="link" onClick={() => prenota()}>
                  Prenota una visita
                </button>
              </li>
            </ul>
          )}
        </div>
      </form>
    </section>
  );
}
