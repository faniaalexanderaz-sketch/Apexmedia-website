// Libreria: i file importati e i tasti per metterli nel montaggio.
import { useState } from "react";
import type { Media } from "../../core/schema";
import { Icona } from "./Icona";
import { annullaLavoro, comando, importaDaFinestra, importaPercorsi, nuovoGruppo, useStato } from "./stato";
import { aggiungiScena } from "./SchedaScena";
import { primoPostoLibero, secondi, tracciaDiTipo } from "./util";

async function allunga(fine: number, gruppo: string): Promise<void> {
  const doc = useStato.getState().progetto?.doc;
  if (doc && fine > doc.impostazioni.durata) await comando({ tipo: "imposta_progetto", modifiche: { durata: fine } }, gruppo);
}

/** Mette un file nel montaggio, nel primo punto libero dopo la testina. Il video porta con se' il suo audio. */
export async function aggiungiAllaTimeline(m: Media): Promise<void> {
  const s = useStato.getState();
  const doc = s.progetto?.doc;
  if (!doc) return;
  const fps = doc.impostazioni.fps;
  const gruppo = nuovoGruppo();
  if (m.tipo === "video") {
    const tv = tracciaDiTipo(doc, "video"), ta = tracciaDiTipo(doc, "voce");
    if (!tv || !ta) return;
    let inizio = primoPostoLibero(doc, tv.id, s.fotogramma, m.durata);
    if (m.haAudio) inizio = primoPostoLibero(doc, ta.id, inizio, m.durata);
    const creati = await comando({ tipo: "aggiungi_clip", traccia: tv.id, clip: "video", inizio, durata: m.durata, nome: m.nome, sorgente: { media: m.id, da: 0 } }, gruppo);
    if (!creati) return;
    if (m.haAudio) await comando({ tipo: "aggiungi_clip", traccia: ta.id, clip: "audio", inizio, durata: m.durata, nome: m.nome, sorgente: { media: m.id, da: 0 } }, gruppo);
    await allunga(inizio + m.durata, gruppo);
    useStato.setState({ selezione: creati[0] ?? null });
  } else if (m.tipo === "audio") {
    const t = tracciaDiTipo(doc, "musica");
    if (!t) return;
    const inizio = primoPostoLibero(doc, t.id, s.fotogramma, m.durata);
    const creati = await comando({ tipo: "aggiungi_clip", traccia: t.id, clip: "audio", inizio, durata: m.durata, nome: m.nome, sorgente: { media: m.id, da: 0 } }, gruppo);
    if (!creati) return;
    await allunga(inizio + m.durata, gruppo);
    useStato.setState({ selezione: creati[0] ?? null });
  } else {
    const t = tracciaDiTipo(doc, "grafica");
    if (!t) return;
    const durata = 3 * fps;
    const inizio = primoPostoLibero(doc, t.id, s.fotogramma, durata);
    const creati = await comando({ tipo: "aggiungi_clip", traccia: t.id, clip: "immagine", inizio, durata, nome: m.nome, sorgente: { media: m.id, da: 0 } }, gruppo);
    if (!creati) return;
    await allunga(inizio + durata, gruppo);
    useStato.setState({ selezione: creati[0] ?? null });
  }
}

export async function aggiungiTesto(): Promise<void> {
  const s = useStato.getState();
  const doc = s.progetto?.doc;
  const t = doc && tracciaDiTipo(doc, "parola");
  if (!doc || !t) return;
  const durata = 3 * doc.impostazioni.fps, gruppo = nuovoGruppo();
  const inizio = primoPostoLibero(doc, t.id, s.fotogramma, durata);
  const creati = await comando({
    tipo: "aggiungi_clip", traccia: t.id, clip: "testo", inizio, durata, nome: "Testo",
    testo: { contenuto: "Scrivi qui", font: "Anton", peso: 400, dimensione: 180, colore: "#5B2EFF", allineamento: "centro", maiuscole: true, interlinea: 1, spaziatura: 0 },
  }, gruppo);
  if (!creati) return;
  await allunga(inizio + durata, gruppo);
  useStato.setState({ selezione: creati[0] ?? null });
}

export async function aggiungiForma(): Promise<void> {
  const s = useStato.getState();
  const doc = s.progetto?.doc;
  const t = doc && tracciaDiTipo(doc, "grafica");
  if (!doc || !t) return;
  const durata = 3 * doc.impostazioni.fps, gruppo = nuovoGruppo();
  const inizio = primoPostoLibero(doc, t.id, s.fotogramma, durata);
  const creati = await comando({ tipo: "aggiungi_clip", traccia: t.id, clip: "forma", inizio, durata, nome: "Forma", forma: { tipo: "cerchio", larghezza: 600, altezza: 600, colore: "#5B2EFF" } }, gruppo);
  if (!creati) return;
  await allunga(inizio + durata, gruppo);
  useStato.setState({ selezione: creati[0] ?? null });
}

const ICONA_TIPO = { video: "video", audio: "nota", immagine: "immagine" } as const;

export function Libreria() {
  const media = useStato((s) => s.progetto!.doc.media);
  const fps = useStato((s) => s.progetto!.doc.impostazioni.fps);
  const lavori = useStato((s) => s.lavori);
  const [sopra, setSopra] = useState(false);
  const presentazione = useStato((s) => s.presentazione);
  const NOMI = { video: "Video", audio: "Audio", immagine: "Immagine" } as const;
  const elenco = Object.values(media);
  const inCorso = lavori.filter((l) => l.tipo === "proxy" && (l.stato === "in coda" || l.stato === "in corso"));

  function lascia(e: React.DragEvent) {
    e.preventDefault();
    setSopra(false);
    const percorsi = [...e.dataTransfer.files].map((f) => window.apex.percorsoDi(f)).filter(Boolean);
    void importaPercorsi(percorsi);
  }

  return (
    <aside className={sopra ? "libreria sopra" : "libreria"} aria-label="Libreria"
      onDragOver={(e) => { e.preventDefault(); setSopra(true); }} onDragLeave={() => setSopra(false)} onDrop={lascia}>
      <div className="pannello-testa">
        <h2>Libreria</h2>
        <button className="tasto piccolo" onClick={() => void importaDaFinestra()}><Icona nome="piu" misura={14} /> Importa</button>
      </div>
      <div className="aggiungi-riga">
        <button className="tasto piccolo viola" onClick={() => void aggiungiScena()} title="Set 3D con parola gigante, frase e oggetti: la camera non sta mai ferma"><Icona nome="scena" misura={14} /> Scena collage</button>
        <button className="tasto piccolo scuro" onClick={() => void aggiungiTesto()}><Icona nome="testo" misura={14} /> Testo</button>
        <button className="tasto piccolo scuro" onClick={() => void aggiungiForma()}><Icona nome="forma" misura={14} /> Forma</button>
      </div>
      <ul className="media-elenco">
        {inCorso.map((l) => (
          <li key={l.id} className="media-voce in-lavoro">
            <div className="media-nome">{presentazione ? "File in arrivo" : l.nome}</div>
            <div className="media-info">{l.stato === "in coda" ? "In attesa…" : `Preparo la copia leggera… ${Math.round(l.avanzamento * 100)}%`}</div>
            <div className="barra"><i style={{ width: `${l.avanzamento * 100}%` }} /></div>
            <button className="tasto-icona media-azione" onClick={() => void annullaLavoro(l.id)} title="Ferma l'importazione" aria-label={`Ferma l'importazione di ${l.nome}`}><Icona nome="chiudi" misura={14} /></button>
          </li>
        ))}
        {elenco.map((m, i) => (
          <li key={m.id} className="media-voce">
            <span className="media-icona"><Icona nome={ICONA_TIPO[m.tipo]} /></span>
            <div className="media-testo">
              <div className="media-nome" title={presentazione ? undefined : m.originale}>{presentazione ? `${NOMI[m.tipo]} ${i + 1}` : m.nome}</div>
              <div className="media-info">{m.tipo === "immagine" ? `${m.larghezza}×${m.altezza}` : secondi(m.durata, fps)}{m.tipo === "video" ? ` · ${m.larghezza}×${m.altezza}` : ""}</div>
            </div>
            <button className="tasto-icona media-azione" onClick={() => void aggiungiAllaTimeline(m)} title="Aggiungi al montaggio, dalla testina" aria-label={`Aggiungi ${m.nome} al montaggio`}><Icona nome="piu" /></button>
          </li>
        ))}
        {elenco.length === 0 && inCorso.length === 0 && (
          <li className="media-vuoto">Trascina qui video, audio o immagini.<br />Oppure premi «Importa».<br /><small>I file originali non vengono mai toccati.</small></li>
        )}
      </ul>
    </aside>
  );
}
