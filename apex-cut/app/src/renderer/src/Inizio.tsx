import { useEffect, useState } from "react";
import { apriProgetto, importaDaFinestra, nuovoProgetto, useStato } from "./stato";
import { peso } from "./util";

const FORMATI = [
  { nome: "Verticale", sigla: "9:16", l: 1080, a: 1920, dove: "Reel, TikTok, Shorts" },
  { nome: "Feed", sigla: "4:5", l: 1080, a: 1350, dove: "Post Instagram" },
  { nome: "Quadrato", sigla: "1:1", l: 1080, a: 1080, dove: "Post e annunci" },
  { nome: "Orizzontale", sigla: "16:9", l: 1920, a: 1080, dove: "YouTube" },
];
const DURATE = [15, 30, 45, 60];

function quando(ms: number): string {
  return new Date(ms).toLocaleString("it-IT", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
}

export function Inizio() {
  const elenco = useStato((s) => s.elenco);
  const sistema = useStato((s) => s.sistema);
  const [nome, setNome] = useState("");
  const [formato, setFormato] = useState(0);
  const [durata, setDurata] = useState(30);
  const [creo, setCreo] = useState(false);

  useEffect(() => window.apex.suMenu((voce) => { if (voce === "nuovo") document.getElementById("campo-video")?.focus(); }), []);

  async function crea(apriFile: boolean) {
    if (!nome.trim() || creo) return;
    setCreo(true);
    const f = FORMATI[formato]!;
    await nuovoProgetto(nome.trim(), f.l, f.a, durata);
    setCreo(false);
    if (apriFile && useStato.getState().progetto) void importaDaFinestra();
  }

  const manca = sistema && (!sistema.ffmpeg || !sistema.ffprobe);

  return (
    <main className="inizio">
      <header className="inizio-testa">
        <span className="marchio">APEX CUT</span>
        <span className="marchio-sotto">Apex Media</span>
      </header>

      <section className="inizio-crea">
        <label htmlFor="campo-video" className="inizio-domanda">Che video vuoi creare?</label>
        <form onSubmit={(e) => { e.preventDefault(); void crea(false); }}>
          <input id="campo-video" className="campo-grande" autoFocus maxLength={80} value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Dagli un nome: es. Reel fatture dentista" />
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
          </div>
          <div className="inizio-azioni">
            <button type="submit" className="tasto principale" disabled={!nome.trim() || creo}>Crea progetto</button>
            <button type="button" className="tasto chiaro" disabled={!nome.trim() || creo} onClick={() => void crea(true)}>Crea e importa un video</button>
          </div>
        </form>
        {manca && (
          <p className="inizio-nota errore">Manca FFmpeg su questo computer: senza non posso leggere né esportare i video. Apri il Terminale e scrivi <code>brew install ffmpeg</code>, poi riapri Apex Cut.</p>
        )}
      </section>

      <section className="inizio-elenco">
        <h2>I tuoi progetti</h2>
        {elenco.length === 0 ? (
          <p className="inizio-nota">Ancora nessun progetto. Scrivi un nome qui sopra e premi «Crea progetto».</p>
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
