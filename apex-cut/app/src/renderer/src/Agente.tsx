// La chat con l'agente: richieste, comandi rapidi, tavole da approvare, montaggio in diretta, costi.
import { useEffect, useMemo, useRef, useState } from "react";
import { dollari } from "../../agente/costi";
import { RAPIDI } from "../../agente/istruzioni";
import type { Proposta, RuoloCursore } from "../../agente/strumenti";
import type { MessaggioChat, StatoAgente, Velocita } from "../../motore/agente";
import { TAVOLOZZE } from "../../scena/modelli";
import { Icona } from "./Icona";
import { avvisa, cambiaImpostazioni, chiediAgente, comando, controllaVideo, fermaAgente, pausaAgente, pulisciChat, riprendiAgente, useStato, vaiAlPunto } from "./stato";
import { tempo } from "./util";

/** Un colore per mestiere: lo stesso nel registro e sui cursori della timeline. */
export const COLORE_RUOLO: Record<RuoloCursore, string> = {
  Tagli: "#FF6B5E", Testi: "#FFD84D", Grafica: "#A58BFF", Camera: "#4FC3F7", Colore: "#FF8AD8", Audio: "#58C27D", "Effetti sonori": "#FFA94D", Controllo: "#ECEAE4",
};

const FASE: Record<StatoAgente["fase"], string> = { fermo: "Pronto", pensa: "Sta pensando", monta: "Sta montando", "in pausa": "In pausa", errore: "Fermo per un problema" };
const NOMI_VELOCITA: Record<Velocita, string> = { normale: "Normale", rapida: "Rapida", immediata: "Immediata" };
const PASSI = ["Idea", "Tavole", "Montaggio", "Esporta"] as const;

export const lavora = (a: StatoAgente | null): boolean => a !== null && (a.fase === "pensa" || a.fase === "monta" || a.fase === "in pausa");

function Durata({ da }: { da: number }) {
  const [, giro] = useState(0);
  useEffect(() => { const t = window.setInterval(() => giro((n) => n + 1), 1000); return () => window.clearInterval(t); }, []);
  const s = Math.max(0, Math.round((Date.now() - da) / 1000));
  return <>{Math.floor(s / 60)}:{String(s % 60).padStart(2, "0")}</>;
}

/** Un tasto per sentire un brano della libreria. Ne suona uno alla volta. */
export function Ascolta({ id, titolo }: { id: string; titolo: string }) {
  const base = useStato((s) => s.musica?.ascolto);
  const [suona, setSuona] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  useEffect(() => () => { audio.current?.pause(); }, []);
  if (!base) return null;
  function premi() {
    if (suona) { audio.current?.pause(); return; }
    document.querySelectorAll("audio").forEach((a) => a.pause());
    audio.current ??= Object.assign(new Audio(base + id), { onpause: () => setSuona(false), onplay: () => setSuona(true), onended: () => setSuona(false) });
    audio.current.currentTime = 0;
    void audio.current.play().catch(() => setSuona(false));
  }
  return <button type="button" className={suona ? "tasto-icona ascolta accesa" : "tasto-icona ascolta"} onClick={premi} aria-label={suona ? `Ferma ${titolo}` : `Ascolta ${titolo}`} title={suona ? "Ferma" : "Ascolta"}><Icona nome={suona ? "pausa" : "riproduci"} misura={14} /></button>;
}

function Tavole({ p, attiva }: { p: Extract<Proposta, { tipo: "tavole" }>; attiva: boolean }) {
  const brani = p.musica ?? []; // le tavole salvate prima della musica non hanno questo campo
  const [scelto, setScelto] = useState<string | null>(brani[0]?.id ?? null);
  function approva() {
    const b = brani.find((x) => x.id === scelto);
    const musica = b ? ` Musica: «${b.titolo}» (${b.id}).` : brani.length ? " Senza musica." : "";
    void chiediAgente(`Le tavole vanno bene: monta il video.${musica}`);
  }
  return (
    <div className="proposta">
      <strong className="proposta-titolo">{p.titolo}</strong>
      <ol className="tavole">
        {p.tavole.map((t, i) => {
          const c = TAVOLOZZE.find((x) => x.id === t.tavolozza)?.colori;
          return (
            <li key={i} className="tavola" style={c ? { background: c.parete, color: c.parola } : undefined}>
              <span className="tavola-n">{i + 1}</span>
              <span className="tavola-parola">{t.parola.toLocaleUpperCase("it")}</span>
              {t.frase && <span className="tavola-frase" style={c ? { background: c.carta, color: c.inchiostro } : undefined}>{t.frase}</span>}
            </li>
          );
        })}
      </ol>
      {brani.length > 0 ? (
        <fieldset className="scelta-musica" disabled={!attiva}>
          <legend>Musica: ascolta e scegli</legend>
          {brani.map((b) => (
            <label key={b.id} className={scelto === b.id ? "brano scelto" : "brano"}>
              <input type="radio" name={`musica-${p.titolo}`} checked={scelto === b.id} onChange={() => setScelto(b.id)} />
              <span className="brano-testo"><strong>{b.titolo}</strong><small>{b.genere}{b.bpm ? ` · ${b.bpm} bpm` : ""}{b.licenza ? "" : " · licenza da scrivere"}</small></span>
              <Ascolta id={b.id} titolo={b.titolo} />
            </label>
          ))}
          <label className={scelto === null ? "brano scelto" : "brano"}>
            <input type="radio" name={`musica-${p.titolo}`} checked={scelto === null} onChange={() => setScelto(null)} />
            <span className="brano-testo"><strong>Nessuna musica</strong></span>
          </label>
        </fieldset>
      ) : attiva && (
        <p className="proposta-nota senza-brani">Nessun brano in libreria: il video esce senza musica. <button className="collegamento" onClick={() => useStato.setState({ impostazioniAperte: true })}>Aggiungi i tuoi brani</button></p>
      )}
      {attiva && (
        <div className="proposta-azioni">
          <button className="tasto principale piccolo" onClick={approva}>Approva e monta</button>
          <span className="proposta-nota">Oppure scrivi qui sotto cosa cambiare.</span>
        </div>
      )}
    </div>
  );
}

function Scelte({ p, attiva }: { p: Extract<Proposta, { tipo: "scelte" }>; attiva: boolean }) {
  return (
    <div className="proposta">
      <strong className="proposta-titolo">{p.domanda}</strong>
      <ul className="scelte">
        {p.scelte.map((s, i) => (
          <li key={i}>
            <div><strong>{s.titolo}</strong>{s.descrizione && <p>{s.descrizione}</p>}</div>
            <button className="tasto piccolo scuro" disabled={!attiva} onClick={() => void chiediAgente(`Scelgo: ${s.titolo}${s.descrizione ? ` — ${s.descrizione}` : ""}`)}>Crea</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Messaggio({ m, attiva, presentazione }: { m: MessaggioChat; attiva: boolean; presentazione: boolean }) {
  return (
    <li className={`msg msg-${m.chi}`}>
      {/* il codice del brano serve all'agente, non a chi legge */}
      {m.testo && <p>{m.chi === "utente" ? m.testo.replace(/ \(b[0-9a-f]{10}\)/g, "") : m.testo}</p>}
      {m.proposta?.tipo === "tavole" && <Tavole p={m.proposta} attiva={attiva} />}
      {m.proposta?.tipo === "scelte" && <Scelte p={m.proposta} attiva={attiva} />}
      {m.chi === "agente" && m.costo !== null && m.costo > 0 && !presentazione && <span className="msg-costo">{dollari(m.costo)}</span>}
    </li>
  );
}

export function Agente() {
  const a = useStato((s) => s.agente);
  const chiave = useStato((s) => s.chiave);
  const presentazione = useStato((s) => s.presentazione);
  const cliente = useStato((s) => s.progetto!.doc.impostazioni.cliente);
  const fps = useStato((s) => s.progetto!.doc.impostazioni.fps);
  const scene = useStato((s) => Object.values(s.progetto!.doc.clip).filter((c) => c.tipo === "scena").length);
  const problemi = useStato((s) => s.problemi);
  const [testo, setTesto] = useState("");
  const [voce, setVoce] = useState(0);
  const [registroAperto, setRegistroAperto] = useState(true);
  const fondo = useRef<HTMLDivElement>(null);
  const campo = useRef<HTMLTextAreaElement>(null);

  const alLavoro = lavora(a);
  const messaggi = a?.messaggi ?? [];
  const ultimo = messaggi[messaggi.length - 1];
  const menu = useMemo(() => (/^\/[a-zà-ù]*$/i.test(testo) ? RAPIDI.filter((r) => r.comando.startsWith(testo.toLowerCase())) : []), [testo]);
  const passo = alLavoro ? 2 : ultimo?.proposta?.tipo === "tavole" ? 1 : scene > 0 ? 3 : 0;

  useEffect(() => { fondo.current?.scrollIntoView({ block: "end" }); }, [messaggi.length, ultimo?.testo, a?.registro.length, a?.fase]);
  useEffect(() => { setVoce(0); }, [menu.length]);

  async function manda(t = testo): Promise<void> {
    const pulito = t.trim();
    if (!pulito || alLavoro) return;
    setTesto("");
    if (!(await chiediAgente(pulito))) setTesto(pulito);
  }

  function tasto(e: React.KeyboardEvent<HTMLTextAreaElement>): void {
    if (menu.length) {
      if (e.key === "ArrowDown") { e.preventDefault(); return setVoce((v) => (v + 1) % menu.length); }
      if (e.key === "ArrowUp") { e.preventDefault(); return setVoce((v) => (v + menu.length - 1) % menu.length); }
      if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); return setTesto(`${menu[voce]!.comando} `); }
      if (e.key === "Escape") { e.preventDefault(); return setTesto(""); }
    }
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void manda(); }
  }

  return (
    <aside className="agente" aria-label="Agente">
      <div className="pannello-testa">
        <h2>Agente</h2>
        <span className={`agente-fase fase-${a?.fase.replace(" ", "-") ?? "fermo"}`} role="status">{a ? FASE[a.fase] : "…"}</span>
        <button className="tasto-icona" onClick={() => useStato.setState({ impostazioniAperte: true })} title="Impostazioni: chiave, limiti di spesa, clienti" aria-label="Impostazioni"><Icona nome="ingranaggio" /></button>
      </div>

      <ol className="passi" aria-label="A che punto sei">
        {PASSI.map((nome, i) => <li key={nome} className={i === passo ? "attivo" : i < passo ? "fatto" : ""} aria-current={i === passo ? "step" : undefined}><i>{i + 1}</i>{nome}</li>)}
      </ol>

      {!presentazione && a && (
        <label className="agente-cliente">Cliente
          <select value={cliente ?? ""} disabled={alLavoro} onChange={(e) => void comando({ tipo: "imposta_progetto", modifiche: { cliente: e.target.value || null } })}>
            <option value="">Nessuno</option>
            {a.impostazioni.clienti.map((c) => <option key={c.nome} value={c.nome}>{c.nome}</option>)}
            {cliente && !a.impostazioni.clienti.some((c) => c.nome === cliente) && <option value={cliente}>{cliente}</option>}
          </select>
        </label>
      )}

      <div className="agente-scorri">
        {messaggi.length === 0 && (
          <div className="agente-vuoto">
            <p><strong>Scrivi che video vuoi</strong> oppure parti da un comando rapido:</p>
            <ul>
              {RAPIDI.map((r) => (
                <li key={r.comando}><button className="rapido" onClick={() => { setTesto(`${r.comando} `); campo.current?.focus(); }}><code>{r.comando}</code><span>{r.descrizione}</span></button></li>
              ))}
            </ul>
          </div>
        )}
        <ul className="messaggi">
          {messaggi.map((m, i) => <Messaggio key={m.n} m={m} attiva={!alLavoro && i === messaggi.length - 1} presentazione={presentazione} />)}
        </ul>

        {a && a.registro.length > 0 && (
          <section className="registro" aria-label="Montaggio in diretta">
            <button className="registro-testa" aria-expanded={registroAperto} onClick={() => setRegistroAperto((v) => !v)}>
              Montaggio in diretta <span>{a.azioni} {a.azioni === 1 ? "modifica" : "modifiche"}</span>
            </button>
            {registroAperto && (
              <ol>
                {a.registro.slice(-60).map((r) => (
                  <li key={r.n}>
                    <button onClick={() => vaiAlPunto(r.clip, r.fotogramma)} title="Vai a questo punto della timeline">
                      <i style={{ background: COLORE_RUOLO[r.ruolo] }} /><b>{r.ruolo}</b><span>{r.testo}</span><time>{tempo(r.fotogramma, fps).slice(0, 5)}</time>
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </section>
        )}

        {a?.errore && (
          <div className="agente-errore" role="alert">
            <strong>{a.errore.messaggio}</strong>
            <p>{a.errore.cosaFare}</p>
            <div>
              {a.errore.riprendibile && <button className="tasto principale piccolo" onClick={() => void riprendiAgente()}>Riprendi</button>}
              <button className="tasto piccolo scuro" onClick={() => void fermaAgente()}>Lascia perdere</button>
              <button className="tasto piccolo scuro" onClick={() => void window.apex.copiaErrori().then(() => avvisa("Dettagli copiati.", "Non contengono chiavi né contenuti dei clienti.", "info"))}>Copia dettagli errore</button>
            </div>
          </div>
        )}

        {problemi && (
          <section className="controllo" aria-label="Controllo del video">
            <div className="controllo-testa">
              <strong>{problemi.length === 0 ? "Controllo: tutto a posto" : `Controllo: ${problemi.length} ${problemi.length === 1 ? "cosa da vedere" : "cose da vedere"}`}</strong>
              <button className="tasto-icona" onClick={() => useStato.setState({ problemi: null })} aria-label="Chiudi il controllo">×</button>
            </div>
            <ul>
              {problemi.map((p, i) => (
                <li key={i} className={`voce-${p.gravita}`}>
                  <button onClick={() => vaiAlPunto(p.clip, p.fotogramma)}><b>{p.gravita === "errore" ? "Da correggere" : "Consiglio"}</b> {p.testo}<small>{p.rimedio}</small></button>
                </li>
              ))}
            </ul>
            <p className="controllo-nota">Non ancora controllati da soli: livelli dell'audio dentro il video (il volume finale si regola da solo all'esportazione), parole a schermo diverse da quelle dette, testi sopra il viso.</p>
          </section>
        )}
        <div ref={fondo} />
      </div>

      <div className="agente-stato">
        {alLavoro && a ? (
          <>
            <span className="agente-conta">{a.azioni} {a.azioni === 1 ? "modifica" : "modifiche"} · {a.iniziata ? <Durata da={a.iniziata} /> : "0:00"}{!presentazione && <> · {dollari(a.costo.richiesta)}{a.costo.stima && <small> (stima {dollari(a.costo.stima.minimo)}–{dollari(a.costo.stima.massimo)})</small>}</>}</span>
            {a.fase === "in pausa"
              ? <button className="tasto piccolo scuro" onClick={() => void riprendiAgente()}><Icona nome="riproduci" misura={12} pieno /> Riprendi</button>
              : <button className="tasto piccolo scuro" onClick={() => void pausaAgente()}><Icona nome="pausa" misura={12} pieno /> Pausa</button>}
            <button className="tasto piccolo scuro pericolo" onClick={() => void fermaAgente()}>Ferma</button>
          </>
        ) : (
          <>
            <button className="tasto piccolo scuro" onClick={() => void controllaVideo()} title="Controlla testi, contrasto, schermo vuoto, transizioni">Controlla il video</button>
            {a && !presentazione && <span className="agente-conta" title={`Prezzi verificati il ${a.prezziVerificati}`}>Questo video {dollari(a.costo.video)} · mese {dollari(a.costo.mese)}</span>}
            {messaggi.length > 0 && <button className="tasto piccolo scuro" onClick={() => void pulisciChat()} title="Svuota la chat. Il video non cambia.">Svuota</button>}
          </>
        )}
        <label className="agente-velocita" title="Quanto in fretta vedi comparire le modifiche">
          <span className="solo-lettori">Velocità del montaggio in diretta</span>
          <select value={a?.impostazioni.velocita ?? "normale"} onChange={(e) => void cambiaImpostazioni({ velocita: e.target.value as Velocita })}>
            {(Object.keys(NOMI_VELOCITA) as Velocita[]).map((v) => <option key={v} value={v}>{NOMI_VELOCITA[v]}</option>)}
          </select>
        </label>
      </div>

      {chiave && !chiave.presente ? (
        <div className="agente-senza-chiave">
          <p>Per far lavorare l'agente serve la tua chiave API di Claude. Senza, puoi comunque montare a mano.</p>
          <button className="tasto principale piccolo" onClick={() => useStato.setState({ impostazioniAperte: true })}>Inserisci la chiave</button>
        </div>
      ) : (
        <form className="agente-scrivi" onSubmit={(e) => { e.preventDefault(); void manda(); }}>
          {menu.length > 0 && (
            <ul className="menu-rapidi" role="listbox" aria-label="Comandi rapidi">
              {menu.map((r, i) => (
                <li key={r.comando} role="option" aria-selected={i === voce}>
                  <button type="button" className={i === voce ? "attiva" : ""} onMouseEnter={() => setVoce(i)} onClick={() => { setTesto(`${r.comando} `); campo.current?.focus(); }}>
                    <code>{r.comando}</code><span>{r.descrizione}</span><small>Serve: {r.serve}</small>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <textarea ref={campo} id="campo-agente" rows={2} maxLength={4000} value={testo} disabled={alLavoro} onChange={(e) => setTesto(e.target.value)} onKeyDown={tasto}
            placeholder={alLavoro ? "Sto lavorando… puoi mettere in pausa o fermare." : "Scrivi cosa vuoi, oppure / per i comandi rapidi"} aria-label="Scrivi all'agente" />
          <button type="submit" className="tasto principale piccolo" disabled={!testo.trim() || alLavoro}>Invia</button>
        </form>
      )}
    </aside>
  );
}
