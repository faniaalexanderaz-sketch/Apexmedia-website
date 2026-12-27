// Pannello a destra: le proprieta' della clip scelta, oppure quelle del video.
import { useEffect, useState } from "react";
import { ASPETTO_NEUTRO, type AspettoClip, type Clip } from "../../core/schema";
import { ASPETTI_PRONTI } from "../../core/aspetto";
import { Icona } from "./Icona";
import { TAVOLOZZE } from "../../scena/modelli";
import { STILI } from "../../scena/stili";
import { applicaStile, comando, nuovoGruppo, useStato } from "./stato";
import { SchedaScena } from "./SchedaScena";
import { primoPostoLibero, secondi } from "./util";

function Numero({ etichetta, valore, min, max, passo = 1, unita, suCambio }: { etichetta: string; valore: number; min: number; max: number; passo?: number; unita?: string; suCambio: (v: number) => void }) {
  const [testo, setTesto] = useState(String(valore));
  useEffect(() => setTesto(String(valore)), [valore]);
  const conferma = () => {
    const n = Number(testo.replace(",", "."));
    if (!Number.isFinite(n)) return setTesto(String(valore));
    const v = Math.max(min, Math.min(max, n));
    setTesto(String(v));
    if (v !== valore) suCambio(v);
  };
  return (
    <label className="campo">
      <span>{etichetta}</span>
      <span className="campo-numero">
        <input type="number" inputMode="decimal" value={testo} min={min} max={max} step={passo} onChange={(e) => setTesto(e.target.value)} onBlur={conferma}
          onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }} />
        {unita && <i>{unita}</i>}
      </span>
    </label>
  );
}

function Colore({ etichetta, valore, suCambio }: { etichetta: string; valore: string; suCambio: (v: string) => void }) {
  const [v, setV] = useState(valore);
  useEffect(() => setV(valore), [valore]);
  return (
    <label className="campo">
      <span>{etichetta}</span>
      <span className="campo-colore">
        <input type="color" value={v} onChange={(e) => setV(e.target.value)} onBlur={() => { if (v !== valore) suCambio(v.toUpperCase()); }} />
        {["#111111", "#F6F5F1", "#5B2EFF", "#FFD84D"].map((c) => (
          <button key={c} type="button" className="campione" style={{ background: c }} title={c} aria-label={`Colore ${c}`} onClick={() => { if (c !== valore) suCambio(c); }} />
        ))}
      </span>
    </label>
  );
}

function Scritta({ clip }: { clip: Clip }) {
  const t = clip.testo!;
  const [testo, setTesto] = useState(t.contenuto);
  useEffect(() => setTesto(t.contenuto), [t.contenuto]);
  const imposta = (testo: Partial<NonNullable<Clip["testo"]>>) => void comando({ tipo: "imposta_testo", clip: clip.id, testo });
  return (
    <fieldset>
      <legend>Testo</legend>
      <label className="campo colonna">
        <span>Scritta</span>
        <textarea rows={3} maxLength={2000} value={testo} onChange={(e) => setTesto(e.target.value)} onBlur={() => { if (testo !== t.contenuto) imposta({ contenuto: testo }); }} />
      </label>
      <label className="campo">
        <span>Carattere</span>
        <select value={`${t.font}|${t.peso}`} onChange={(e) => { const [font, peso] = e.target.value.split("|"); imposta({ font: font!, peso: Number(peso) }); }}>
          <option value="Anton|400">Anton (titoli)</option>
          <option value="Plus Jakarta Sans|700">Plus Jakarta grassetto</option>
          <option value="Plus Jakarta Sans|300">Plus Jakarta leggero</option>
        </select>
      </label>
      <Numero etichetta="Grandezza" valore={t.dimensione} min={4} max={2000} unita="px" suCambio={(dimensione) => imposta({ dimensione })} />
      <Colore etichetta="Colore" valore={t.colore} suCambio={(colore) => imposta({ colore })} />
      <label className="campo">
        <span>Allinea</span>
        <select value={t.allineamento} onChange={(e) => imposta({ allineamento: e.target.value as "sinistra" | "centro" | "destra" })}>
          <option value="sinistra">A sinistra</option><option value="centro">Al centro</option><option value="destra">A destra</option>
        </select>
      </label>
      <label className="campo spunta"><input type="checkbox" checked={t.maiuscole} onChange={(e) => imposta({ maiuscole: e.target.checked })} /><span>Tutto maiuscolo</span></label>
    </fieldset>
  );
}

/** Aspetto di un video girato, di una persona scontornata o di un'immagine: preimpostazioni a un clic e ritocchi fini. */
function Aspetto({ clip }: { clip: Clip }) {
  const a = clip.aspetto ?? ASPETTO_NEUTRO;
  const persona = clip.tipo === "persona";
  const cambia = (aspetto: Partial<AspettoClip> | null) => void comando({ tipo: "imposta_aspetto", clip: clip.id, aspetto });
  const pronti = ASPETTI_PRONTI.filter((p) => (p.per === "persona") === persona);
  const scelto = pronti.find((p) => JSON.stringify(p.aspetto) === JSON.stringify(a))?.id ?? null;
  const cento = (v: number) => Math.round(v * 100);
  return (
    <fieldset>
      <legend>Aspetto</legend>
      <div className="aspetti-pronti">
        {pronti.map((p) => (
          <button key={p.id} type="button" className={`aspetto-pronto${scelto === p.id ? " scelto" : ""}`} aria-pressed={scelto === p.id} onClick={() => cambia(p.aspetto)}>{p.nome}</button>
        ))}
      </div>
      <details className="ritocchi">
        <summary>Ritocchi</summary>
        {!persona && <Numero etichetta="Bianco e nero" valore={cento(a.biancoNero)} min={0} max={100} unita="%" suCambio={(v) => cambia({ biancoNero: v / 100 })} />}
        <Numero etichetta="Contrasto" valore={cento(a.contrasto)} min={50} max={200} unita="%" suCambio={(v) => cambia({ contrasto: v / 100 })} />
        <Numero etichetta="Luminosità" valore={cento(a.luminosita)} min={50} max={150} unita="%" suCambio={(v) => cambia({ luminosita: v / 100 })} />
        <Numero etichetta="Colore" valore={cento(a.saturazione)} min={0} max={200} unita="%" suCambio={(v) => cambia({ saturazione: v / 100 })} />
        <Numero etichetta="Sfocatura" valore={a.sfocatura} min={0} max={40} unita="px" suCambio={(sfocatura) => cambia({ sfocatura })} />
        {!persona && <Numero etichetta="Bordi scuri" valore={cento(a.vignettatura)} min={0} max={100} unita="%" suCambio={(v) => cambia({ vignettatura: v / 100 })} />}
        {!persona && <Numero etichetta="Grana" valore={cento(a.grana)} min={0} max={100} unita="%" suCambio={(v) => cambia({ grana: v / 100 })} />}
        {!persona && (
          <label className="campo spunta">
            <input type="checkbox" checked={a.dueColori !== null} onChange={(e) => cambia({ dueColori: e.target.checked ? { scuro: "#1B1464", chiaro: "#FFD84D" } : null })} />
            <span>Due colori</span>
          </label>
        )}
        {!persona && a.dueColori && <Colore etichetta="Ombre" valore={a.dueColori.scuro} suCambio={(scuro) => cambia({ dueColori: { ...a.dueColori!, scuro } })} />}
        {!persona && a.dueColori && <Colore etichetta="Luci" valore={a.dueColori.chiaro} suCambio={(chiaro) => cambia({ dueColori: { ...a.dueColori!, chiaro } })} />}
        <Numero etichetta="Zoom lento" valore={cento(a.zoomLento)} min={-30} max={30} unita="%" suCambio={(v) => cambia({ zoomLento: v / 100 })} />
        <Numero etichetta="Tremolio" valore={cento(a.tremolio)} min={0} max={100} unita="%" suCambio={(v) => cambia({ tremolio: v / 100 })} />
        {clip.tipo !== "video" && (
          <label className="campo spunta" title="Un bordo pieno attorno alla sagoma, come un adesivo ritagliato">
            <input type="checkbox" checked={a.contorno !== null} onChange={(e) => cambia({ contorno: e.target.checked ? { colore: "#FFFFFF", spessore: 10 } : null })} />
            <span>Bordo da adesivo</span>
          </label>
        )}
        {clip.tipo !== "video" && a.contorno && <Colore etichetta="Colore del bordo" valore={a.contorno.colore} suCambio={(colore) => cambia({ contorno: { ...a.contorno!, colore } })} />}
        {clip.tipo !== "video" && a.contorno && <Numero etichetta="Spessore" valore={a.contorno.spessore} min={2} max={40} unita="px" suCambio={(spessore) => cambia({ contorno: { ...a.contorno!, spessore } })} />}
        {clip.tipo !== "video" && (
          <label className="campo spunta">
            <input type="checkbox" checked={a.ombra} onChange={(e) => cambia({ ombra: e.target.checked })} />
            <span>Ombra sotto</span>
          </label>
        )}
        {persona && (
          <label className="campo spunta" title="Un cerchio pieno dietro la persona: la stacca dallo sfondo">
            <input type="checkbox" checked={a.cerchio !== null} onChange={(e) => cambia({ cerchio: e.target.checked ? { colore: "#5B2EFF", grandezza: 0.92 } : null })} />
            <span>Cerchio dietro</span>
          </label>
        )}
        {persona && a.cerchio && <Colore etichetta="Colore del cerchio" valore={a.cerchio.colore} suCambio={(colore) => cambia({ cerchio: { ...a.cerchio!, colore } })} />}
        {persona && a.cerchio && <Numero etichetta="Grandezza" valore={cento(a.cerchio.grandezza)} min={20} max={160} unita="%" suCambio={(v) => cambia({ cerchio: { ...a.cerchio!, grandezza: v / 100 } })} />}
      </details>
    </fieldset>
  );
}

function DatiClip({ clip }: { clip: Clip }) {
  const doc = useStato((s) => s.progetto!.doc);
  const fps = doc.impostazioni.fps;
  const tr = clip.trasformazione;
  const sposta = (trasformazione: Partial<Clip["trasformazione"]>) => void comando({ tipo: "imposta_trasformazione", clip: clip.id, trasformazione });
  const traccia = doc.tracce.find((t) => t.id === clip.traccia);
  const visiva = clip.tipo !== "audio" && clip.tipo !== "scena"; // la scena riempie il fotogramma: si muove la camera, non il riquadro
  const suona = clip.tipo === "audio";
  return (
    <>
      <div className="pannello-testa"><h2>{clip.tipo === "scena" ? "Scena collage" : clip.tipo === "testo" ? "Testo" : clip.tipo === "forma" ? "Forma" : clip.tipo === "audio" ? "Audio" : clip.tipo === "immagine" ? "Immagine" : "Video"}</h2></div>
      <p className="ispettore-info">{traccia?.nome} · da {secondi(clip.inizio, fps)} · dura {secondi(clip.durata, fps)}</p>
      {clip.tipo === "scena" && clip.scena && <SchedaScena clip={clip} />}
      {clip.tipo === "testo" && clip.testo && <Scritta clip={clip} />}
      {clip.tipo === "forma" && clip.forma && (
        <fieldset>
          <legend>Forma</legend>
          <label className="campo">
            <span>Tipo</span>
            <select value={clip.forma.tipo} onChange={(e) => void comando({ tipo: "imposta_forma", clip: clip.id, forma: { tipo: e.target.value as "rettangolo" | "cerchio" } })}>
              <option value="cerchio">Cerchio</option><option value="rettangolo">Rettangolo</option>
            </select>
          </label>
          <Numero etichetta="Larghezza" valore={clip.forma.larghezza} min={1} max={10000} unita="px" suCambio={(larghezza) => void comando({ tipo: "imposta_forma", clip: clip.id, forma: { larghezza } })} />
          <Numero etichetta="Altezza" valore={clip.forma.altezza} min={1} max={10000} unita="px" suCambio={(altezza) => void comando({ tipo: "imposta_forma", clip: clip.id, forma: { altezza } })} />
          <Colore etichetta="Colore" valore={clip.forma.colore} suCambio={(colore) => void comando({ tipo: "imposta_forma", clip: clip.id, forma: { colore } })} />
        </fieldset>
      )}
      {(clip.tipo === "video" || clip.tipo === "persona" || clip.tipo === "immagine") && <Aspetto clip={clip} />}
      {visiva && (
        <fieldset>
          <legend>Posizione</legend>
          <Numero etichetta="Orizzontale" valore={tr.x} min={-10000} max={10000} unita="px" suCambio={(x) => sposta({ x })} />
          <Numero etichetta="Verticale" valore={tr.y} min={-10000} max={10000} unita="px" suCambio={(y) => sposta({ y })} />
          <Numero etichetta="Grandezza" valore={Math.round(tr.scala * 100)} min={1} max={5000} unita="%" suCambio={(v) => sposta({ scala: v / 100 })} />
          <Numero etichetta="Rotazione" valore={tr.rotazione} min={-3600} max={3600} unita="°" suCambio={(rotazione) => sposta({ rotazione })} />
          <Numero etichetta="Opacità" valore={Math.round(tr.opacita * 100)} min={0} max={100} unita="%" suCambio={(v) => sposta({ opacita: v / 100 })} />
        </fieldset>
      )}
      {suona && (
        <fieldset>
          <legend>Suono</legend>
          <Numero etichetta="Volume" valore={Math.round(clip.volume * 100)} min={0} max={200} unita="%" suCambio={(v) => void comando({ tipo: "imposta_volume", clip: clip.id, volume: v / 100 })} />
          {clip.tipo === "audio" && (
            <label className="campo spunta" title="Quando sulla traccia Voce c'è qualcuno che parla, questa clip scende da sola e poi torna su">
              <input type="checkbox" checked={clip.abbassa} onChange={(e) => void comando({ tipo: "imposta_abbassa", clip: clip.id, abbassa: e.target.checked })} />
              <span>Si abbassa quando si parla</span>
            </label>
          )}
        </fieldset>
      )}
      <div className="ispettore-azioni">
        <button className="tasto piccolo scuro" onClick={() => void comando({ tipo: "blocca_clip", clip: clip.id, bloccata: !clip.bloccata })} title="Una clip bloccata non può essere toccata dall'agente">
          <Icona nome={clip.bloccata ? "lucchetto" : "aperto"} misura={14} /> {clip.bloccata ? "Sblocca" : "Blocca"}
        </button>
        <button className="tasto piccolo scuro" onClick={() => void comando({ tipo: "duplica_clip", clip: clip.id, inizio: primoPostoLibero(doc, clip.traccia, clip.inizio + clip.durata, clip.durata) })}>
          <Icona nome="copia" misura={14} /> Duplica
        </button>
        <button className="tasto piccolo scuro pericolo" onClick={() => void comando({ tipo: "rimuovi_clip", clip: clip.id })}><Icona nome="cestino" misura={14} /> Elimina</button>
      </div>
    </>
  );
}

const FORMATI = [["Verticale 9:16", 1080, 1920], ["Feed 4:5", 1080, 1350], ["Quadrato 1:1", 1080, 1080], ["Orizzontale 16:9", 1920, 1080]] as const;

function DatiVideo() {
  const doc = useStato((s) => s.progetto!.doc);
  const imp = doc.impostazioni;
  const [nome, setNome] = useState(doc.nome);
  useEffect(() => setNome(doc.nome), [doc.nome]);
  const fine = Object.values(doc.clip).reduce((m, c) => Math.max(m, c.inizio + c.durata), 0);
  const [vestendo, setVestendo] = useState<string | null>(null);
  return (
    <>
      <div className="pannello-testa"><h2>Il video</h2></div>
      <fieldset>
        <legend>Stile</legend>
        <div className="stili-video" role="radiogroup" aria-label="Stile del video">
          {STILI.map((s) => {
            const t = TAVOLOZZE.find((x) => x.id === s.tavolozze[0])!;
            const scelto = imp.stile === s.id;
            return (
              <button key={s.id} role="radio" aria-checked={scelto} className={scelto ? "stile-video scelto" : "stile-video"} title={s.uso} disabled={vestendo !== null}
                onClick={() => { setVestendo(s.id); void applicaStile(s.id).finally(() => setVestendo(null)); }}>
                <span className="stile-video-colori" aria-hidden="true"><i style={{ background: t.colori.parete }} /><i style={{ background: t.colori.parola }} /><i style={{ background: t.accenti[0] }} /></span>
                <span className="stile-video-nome">{s.nome}</span>
                <span className="stile-video-cosa">{s.descrizione}</span>
              </button>
            );
          })}
        </div>
        <p className="ispettore-nota stretta">Un clic riveste tutte le scene: colori, set, camera, entrate, sottotitoli e suoni. Parole, tagli, immagini e numeri restano dove sono. Si annulla con ⌘Z.</p>
      </fieldset>
      <fieldset>
        <legend>Impostazioni</legend>
        <label className="campo colonna">
          <span>Nome</span>
          <input type="text" maxLength={120} value={nome} onChange={(e) => setNome(e.target.value)}
            onBlur={() => { const n = nome.trim(); if (n && n !== doc.nome) void comando({ tipo: "imposta_progetto", modifiche: { nome: n } }); else setNome(doc.nome); }}
            onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }} />
        </label>
        <label className="campo">
          <span>Formato</span>
          <select value={`${imp.larghezza}x${imp.altezza}`} onChange={(e) => { const [l, a] = e.target.value.split("x").map(Number); void comando({ tipo: "imposta_progetto", modifiche: { larghezza: l!, altezza: a! } }); }}>
            {FORMATI.map(([n, l, a]) => <option key={n} value={`${l}x${a}`}>{n}</option>)}
            {!FORMATI.some(([, l, a]) => l === imp.larghezza && a === imp.altezza) && <option value={`${imp.larghezza}x${imp.altezza}`}>{imp.larghezza}×{imp.altezza}</option>}
          </select>
        </label>
        <Numero etichetta="Durata" valore={Number((imp.durata / imp.fps).toFixed(2))} min={0.1} max={3600} passo={0.5} unita="s"
          suCambio={(s) => void comando({ tipo: "imposta_progetto", modifiche: { durata: Math.max(1, Math.round(s * imp.fps)) } })} />
        <Colore etichetta="Sfondo" valore={imp.sfondo} suCambio={(sfondo) => void comando({ tipo: "imposta_progetto", modifiche: { sfondo } })} />
        <label className="campo spunta" title="Un suono breve e discreto su ogni cambio di scena con una transizione. Si regolano dalla traccia Effetti sonori.">
          <input type="checkbox" checked={imp.effettiSonori} onChange={(e) => void comando({ tipo: "imposta_progetto", modifiche: { effettiSonori: e.target.checked } })} />
          <span>Effetti sonori sui cambi di scena</span>
        </label>
        {fine > 0 && fine !== imp.durata && (
          <button className="tasto piccolo scuro largo" onClick={() => void comando({ tipo: "imposta_progetto", modifiche: { durata: fine } }, nuovoGruppo())}>Fai finire il video con l'ultima clip ({secondi(fine, imp.fps)})</button>
        )}
      </fieldset>
      <p className="ispettore-nota">Scegli una clip nella timeline per cambiarne posizione, grandezza, testo o volume.</p>
    </>
  );
}

export function Ispettore() {
  const clip = useStato((s) => (s.selezione ? s.progetto!.doc.clip[s.selezione] : undefined));
  return <aside className="ispettore" aria-label="Proprietà">{clip ? <DatiClip key={clip.id} clip={clip} /> : <DatiVideo />}</aside>;
}
