import { useEffect, useMemo, useState } from "react";
import { RAPIDI, leggiRapido } from "../../agente/istruzioni";
import { Icona } from "./Icona";
import { apriProgetto, chiediAgente, importaDaFinestra, nuovoProgetto, useStato } from "./stato";
import { peso } from "./util";

const FORMATI = [
  { nome: "Verticale", sigla: "9:16", l: 1080, a: 1920, dove: "Reel, TikTok, Shorts" },
  { nome: "Feed", sigla: "4:5", l: 1080, a: 1350, dove: "Post Instagram" },
  { nome: "Quadrato", sigla: "1:1", l: 1080, a: 1080, dove: "Post e annunci" },
  { nome: "Orizzontale", sigla: "16:9", l: 1920, a: 1080, dove: "YouTube" },
];
const DURATE = [15, 30, 45, 60];
const NESSUN_CLIENTE: { nome: string }[] = [];

function quando(ms: number): string {
  return new Date(ms).toLocaleString("it-IT", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
}

export function Inizio() {
  const elenco = useStato((s) => s.elenco);
  const sistema = useStato((s) => s.sistema);
  const chiave = useStato((s) => s.chiave);
  const clienti = useStato((s) => s.agente?.impostazioni.clienti) ?? NESSUN_CLIENTE;
  const [nome, setNome] = useState("");
  const [formato, setFormato] = useState(0);
  const [durata, setDurata] = useState(30);
  const [cliente, setCliente] = useState("");
  const [creo, setCreo] = useState(false);
  const menu = useMemo(() => (/^\/[a-zà-ù]*$/i.test(nome) ? RAPIDI.filter((r) => r.comando.startsWith(nome.toLowerCase())) : []), [nome]);

  useEffect(() => window.apex.suMenu((voce) => { if (voce === "nuovo") document.getElementById("campo-video")?.focus(); }), []);

  /** Il nome del progetto viene dall'idea: senza il comando rapido, accorciato. */
  function nomeDa(idea: string): string {
    const { rapido, resto } = leggiRapido(idea);
    const base = resto || (rapido ? `${RAPIDI.find((r) => r.comando === rapido)!.titolo}${cliente ? ` ${cliente}` : ""}` : idea);
    return base.replace(/\s+/g, " ").trim().slice(0, 60) || "Video";
  }

  /** "idea": crea il progetto e passa l'idea all'agente. "mano": progetto vuoto. "file": progetto vuoto e scelta dei video. */
  async function crea(come: "idea" | "mano" | "file") {
    const idea = nome.trim();
    if (!idea || creo) return;
    if (come === "idea" && !chiave?.presente) return void useStato.setState({ impostazioniAperte: true });
    setCreo(true);
    const f = FORMATI[formato]!;
    const fatto = await nuovoProgetto(nomeDa(idea), f.l, f.a, durata, cliente || null, come === "idea" ? "semplice" : "studio");
    setCreo(false);
    if (!fatto) return;
    if (come === "file") void importaDaFinestra();
    // senza comando rapido lo stile di partenza e' il collage
    if (come === "idea") void chiediAgente(leggiRapido(idea).rapido ? idea : `/collage ${idea}`);
  }

  const manca = sistema && (!sistema.ffmpeg || !sistema.ffprobe);

  return (
    <main className="inizio">
      <header className="inizio-testa">
        <span className="marchio">APEX CUT</span>
        <span className="marchio-sotto">Apex Media</span>
        <span className="spazio" />
        <button className="tasto chiaro piccolo" data-prova="torna-crea" onClick={() => useStato.setState({ manuale: false })}><Icona nome="indietro" misura={14} /> Crea il video</button>
        <button className="tasto chiaro piccolo" onClick={() => useStato.setState({ impostazioniAperte: true })}><Icona nome="ingranaggio" misura={14} /> Impostazioni</button>
      </header>

      <section className="inizio-reel">
        <div>
          <strong>Reel veloce, col motore nuovo</strong>
          <p>Testo, voce e clip: il montaggio lo faccio io, con tagli ogni secondo, parole giganti, sottotitoli e suoni. Un reel di 20 secondi in un paio di minuti.</p>
        </div>
        <button className="tasto principale" data-prova="apri-reel" onClick={() => useStato.setState({ reelAperto: true })}>Crea un reel</button>
      </section>

      <section className="inizio-crea">
        <label htmlFor="campo-video" className="inizio-domanda">Che video vuoi creare?</label>
        <form onSubmit={(e) => { e.preventDefault(); void crea(chiave?.presente === false ? "mano" : "idea"); }}>
          <div className="campo-con-menu">
            <input id="campo-video" className="campo-grande" autoFocus maxLength={400} value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="off"
              onKeyDown={(e) => { if (menu.length && (e.key === "Tab" || e.key === "Enter")) { e.preventDefault(); setNome(`${menu[0]!.comando} `); } }}
              placeholder="Scrivi l'idea: es. i like non pagano le fatture. Oppure / per i comandi rapidi" />
            {menu.length > 0 && (
              <ul className="menu-rapidi chiaro" role="listbox" aria-label="Comandi rapidi">
                {menu.map((r) => (
                  <li key={r.comando} role="option" aria-selected={false}>
                    <button type="button" onClick={() => { setNome(`${r.comando} `); document.getElementById("campo-video")?.focus(); }}><code>{r.comando}</code><span>{r.descrizione}</span><small>Serve: {r.serve}</small></button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="inizio-scelte">
            <fieldset>
              <legend>Formato</legend>
              <div className="pasticche">
                {FORMATI.map((f, i) => (
                  <button type="button" key={f.sigla} className={i === formato ? "pasticca attiva" : "pasticca"} aria-pressed={i === formato} onClick={() => setFormato(i)} title={f.dove}>
                    <span className="sagoma" style={{ aspectRatio: `${f.l} / ${f.a}` }} />
                    {f.nome} <small>{f.sigla}</small>
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>Durata</legend>
              <div className="pasticche">
                {DURATE.map((d) => (
                  <button type="button" key={d} className={d === durata ? "pasticca attiva" : "pasticca"} aria-pressed={d === durata} onClick={() => setDurata(d)}>{d} s</button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>Cliente</legend>
              <div className="pasticche">
                <button type="button" className={cliente === "" ? "pasticca attiva" : "pasticca"} aria-pressed={cliente === ""} onClick={() => setCliente("")}>Nessuno</button>
                {clienti.map((c) => (
                  <button type="button" key={c.nome} className={c.nome === cliente ? "pasticca attiva" : "pasticca"} aria-pressed={c.nome === cliente} onClick={() => setCliente(c.nome)}>{c.nome}</button>
                ))}
              </div>
            </fieldset>
          </div>
          <div className="inizio-azioni">
            <button type="button" className="tasto principale" disabled={!nome.trim() || creo} onClick={() => void crea("idea")}>Crea il video</button>
            <button type="button" className="tasto chiaro" disabled={!nome.trim() || creo} onClick={() => void crea("mano")}>Monta a mano</button>
            <button type="button" className="tasto chiaro" disabled={!nome.trim() || creo} onClick={() => void crea("file")}>Parti da un video girato</button>
          </div>
        </form>
        {chiave && !chiave.presente && (
          <p className="inizio-nota">Per «Crea il video» serve la tua chiave API di Claude: <button className="collegamento" onClick={() => useStato.setState({ impostazioniAperte: true })}>inseriscila nelle Impostazioni</button>. Senza chiave puoi montare a mano.</p>
        )}
        {manca && (
          <p className="inizio-nota errore">Manca FFmpeg su questo computer: senza non posso leggere né esportare i video. Apri il Terminale e scrivi <code>brew install ffmpeg</code>, poi riapri Apex Cut.</p>
        )}
      </section>

      <section className="inizio-elenco">
        <h2>I tuoi progetti</h2>
        {elenco.length === 0 ? (
          <p className="inizio-nota">Ancora nessun progetto. Scrivi un'idea qui sopra e premi «Crea il video».</p>
        ) : (
          <ul>
            {elenco.map((p) => (
              <li key={p.cartella}>
                <button className="riga-progetto" onClick={() => void apriProgetto(p.cartella)}>
                  <span className="riga-nome">{p.nome}</span>
                  <span className="riga-info">{quando(p.modificato)} · {peso(p.spazio)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {sistema && <p className="inizio-piede">I progetti stanno in <code>{sistema.cartellaProgetti}</code>{sistema.discoLibero !== null && <> · spazio libero sul disco: {peso(sistema.discoLibero)}</>}</p>}
      </section>
    </main>
  );
}
