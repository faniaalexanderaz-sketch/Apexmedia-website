// Proprieta' di una scena collage: parola, frase, set, camera, entrata, colori, elementi.
import { useEffect, useMemo, useState } from "react";
import { AMBIENTI, CAMERE, ENTRATE_ELEMENTO, MATERIALI, MOTI, SOLIDI, TRAME, type Clip, type ElementoScena, type Scena } from "../../core/schema";
import { numeroNellaParola } from "../../scena/numeri";
import { cameraPerContenuti, coperture, ingombri, proporzioniElementi, tagliati } from "../../scena/disposizione";
import { TAVOLOZZE, scenaPredefinita, tavolozzaDi, type Precedente } from "../../scena/modelli";
import { postoNelVideo, stileDi, vesti } from "../../scena/stili";
import { TRANSIZIONI } from "../../scena/transizioni";
import { NOMI_USI } from "../../scena/transizioni/tipi";
import { Icona } from "./Icona";
import { comando, nuovoGruppo, useStato } from "./stato";
import { primoPostoLibero, tracciaDiTipo } from "./util";

const NOME_AMBIENTE: Record<Scena["ambiente"], string> = { stanza: "Stanza con pareti", fondale: "Fondale da studio", aperto: "All'aperto", buio: "Al buio, con un faro" };
const NOME_TRAMA: Record<Scena["trama"], string> = { liscia: "Lisce", carta: "Carta ruvida", griglia: "Quadretti" };
const NOME_CAMERA: Record<Scena["camera"], string> = { orbita: "Gira attorno", carrello: "Scorre di lato", spinta: "Si avvicina", gru: "Sale dall'alto", dondolo: "Dondola" };
const NOME_MATERIALE: Record<Scena["parola"]["materiale"], string> = { opaco: "Opaco, colore pieno", lucido: "Plastica lucida", metallo: "Metallo" };
const NOME_USO: Record<string, string> = NOMI_USI;
const NOME_SOLIDO: Record<(typeof SOLIDI)[number], string> = { cubo: "Cubo", sfera: "Sfera", cilindro: "Cilindro", cono: "Cono", moneta: "Moneta", anello: "Anello", pillola: "Pillola" };
const NOME_ENTRATA: Record<ElementoScena["entrata"], string> = { cade: "Cade dall'alto", sale: "Sale dal basso", scivola: "Scivola di lato", spunta: "Spunta", gira: "Entra girando", timbro: "Timbro" };
const NOME_MOTO: Record<ElementoScena["moto"], string> = { fermo: "Fermo", ondeggia: "Ondeggia", ruota: "Ruota", galleggia: "Galleggia", pulsa: "Pulsa" };
const NOME_TIPO: Record<ElementoScena["tipo"], string> = { ritaglio: "Ritaglio", solido: "Oggetto", etichetta: "Etichetta", contatore: "Numero che sale", barre: "Grafico", telefono: "Telefono" };

/** Scene gia' sulla traccia prima di un certo punto: servono a non ripetere camera, colori e transizione. */
function precedenti(clip: Clip[], prima: number): Precedente[] {
  return clip.filter((c) => c.tipo === "scena" && c.scena && c.inizio < prima).sort((a, b) => a.inizio - b.inizio)
    .map((c) => ({ camera: c.scena!.camera, entrata: c.scena!.entrata, ambiente: c.scena!.ambiente, tavolozza: tavolozzaDi(c.scena!.colori)?.id ?? "" }));
}

/** Aggiunge una scena collage nel primo punto libero dopo la testina. */
export async function aggiungiScena(): Promise<void> {
  const s = useStato.getState();
  const doc = s.progetto?.doc;
  const t = doc && tracciaDiTipo(doc, "scene");
  if (!doc || !t) return;
  const fps = doc.impostazioni.fps, durata = 2 * fps, gruppo = nuovoGruppo();
  const inizio = primoPostoLibero(doc, t.id, s.fotogramma, durata);
  const seme = (doc.contatore * 7919 + inizio * 31 + 17) % 1000000;
  const libera = scenaPredefinita(seme, "Parola", "Scrivi qui la frase", precedenti(Object.values(doc.clip), inizio), fps);
  // se il video ha uno stile, la scena nuova nasce gia' vestita cosi'
  const stile = stileDi(doc.impostazioni.stile);
  const posto = postoNelVideo(doc, inizio);
  const scena = stile ? vesti(libera, stile, posto.indice, posto.prima, fps, [doc.impostazioni.larghezza, doc.impostazioni.altezza]) : libera;
  const creati = await comando({ tipo: "aggiungi_clip", traccia: t.id, clip: "scena", inizio, durata, nome: "Scena", scena }, gruppo);
  if (!creati) return;
  if (inizio + durata > doc.impostazioni.durata) await comando({ tipo: "imposta_progetto", modifiche: { durata: inizio + durata } }, gruppo);
  useStato.setState({ selezione: creati[0] ?? null });
}

function Testo({ etichetta, valore, max, righe, suCambio }: { etichetta: string; valore: string; max: number; righe?: number; suCambio: (v: string) => void }) {
  const [v, setV] = useState(valore);
  useEffect(() => setV(valore), [valore]);
  const conferma = () => { if (v !== valore) suCambio(v); };
  return (
    <label className="campo colonna">
      <span>{etichetta}</span>
      {righe
        ? <textarea rows={righe} maxLength={max} value={v} onChange={(e) => setV(e.target.value)} onBlur={conferma} />
        : <input type="text" maxLength={max} value={v} onChange={(e) => setV(e.target.value)} onBlur={conferma} onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }} />}
    </label>
  );
}

function Scelta<T extends string>({ etichetta, valore, voci, suCambio }: { etichetta: string; valore: T; voci: ReadonlyArray<readonly [T, string]>; suCambio: (v: T) => void }) {
  return (
    <label className="campo">
      <span>{etichetta}</span>
      <select value={valore} onChange={(e) => suCambio(e.target.value as T)}>{voci.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>
    </label>
  );
}

function Cursore({ etichetta, valore, min, max, passo, suCambio }: { etichetta: string; valore: number; min: number; max: number; passo: number; suCambio: (v: number) => void }) {
  const [v, setV] = useState(valore);
  useEffect(() => setV(valore), [valore]);
  const conferma = () => { if (v !== valore) suCambio(v); };
  return (
    <label className="campo">
      <span>{etichetta}</span>
      <input type="range" min={min} max={max} step={passo} value={v} onChange={(e) => setV(Number(e.target.value))} onPointerUp={conferma} onKeyUp={conferma} onBlur={conferma} />
    </label>
  );
}

function Numero({ etichetta, valore, min, max, passo, suCambio }: { etichetta: string; valore: number; min?: number; max?: number; passo?: number; suCambio: (v: number) => void }) {
  const [v, setV] = useState(String(valore));
  useEffect(() => setV(String(valore)), [valore]);
  const conferma = () => { const n = Number(v.replace(",", ".")); if (v.trim() !== "" && Number.isFinite(n) && n !== valore && (min === undefined || n >= min) && (max === undefined || n <= max)) suCambio(n); else setV(String(valore)); };
  return (
    <label className="campo">
      <span>{etichetta}</span>
      <input className="numero" type="text" inputMode="decimal" value={v} step={passo} onChange={(e) => setV(e.target.value)} onBlur={conferma} onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }} />
    </label>
  );
}

function Tinta({ etichetta, valore, suCambio }: { etichetta: string; valore: string; suCambio: (v: string) => void }) {
  const [v, setV] = useState(valore);
  useEffect(() => setV(valore), [valore]);
  return (
    <label className="campo">
      <span>{etichetta}</span>
      <input className="tinta" type="color" value={v} onChange={(e) => setV(e.target.value)} onBlur={() => { if (v.toUpperCase() !== valore.toUpperCase()) suCambio(v.toUpperCase()); }} />
    </label>
  );
}

function Elemento({ clip, e, copre, esce, immagini }: { clip: Clip; e: ElementoScena; copre: boolean; esce: boolean; immagini: Array<readonly [string, string]> }) {
  const cambia = (modifiche: Partial<Omit<ElementoScena, "id" | "tipo">>) => void comando({ tipo: "imposta_elemento_scena", clip: clip.id, elemento: e.id, modifiche });
  const fps = useStato((s) => s.progetto!.doc.impostazioni.fps);
  const nome = e.tipo === "etichetta" ? `Etichetta «${e.testo}»` : e.tipo === "solido" ? NOME_SOLIDO[e.solido ?? "cubo"]
    : e.tipo === "contatore" && e.numero ? `Numero ${e.numero.prefisso}${e.numero.a}${e.numero.suffisso}` : NOME_TIPO[e.tipo];
  const numero = e.numero, voci = e.valori;
  return (
    <details className="elemento">
      <summary>
        <span className="pallino" style={{ background: e.colore }} />
        <span className="elemento-nome">{nome}</span>
        {copre && <span className="avviso-piccolo" title="A metà scena questo elemento passa davanti alla parola o alla frase">copre la parola</span>}
        {esce && !copre && <span className="avviso-piccolo" title="Mentre la camera si muove questo elemento esce dai bordi del video: avvicinalo al centro o rimpiccioliscilo">esce dal bordo</span>}
      </summary>
      {e.tipo === "etichetta" && <Testo etichetta="Scritta" valore={e.testo ?? ""} max={60} suCambio={(testo) => { if (testo.trim()) cambia({ testo }); }} />}
      {e.tipo === "solido" && <Scelta etichetta="Forma" valore={e.solido ?? "cubo"} voci={SOLIDI.map((x) => [x, NOME_SOLIDO[x]] as const)} suCambio={(solido) => cambia({ solido })} />}
      {e.tipo === "ritaglio" && <Scelta etichetta="Immagine" valore={e.media ?? ""} voci={immagini} suCambio={(media) => cambia({ media })} />}
      {e.tipo === "telefono" && <Scelta etichetta="Sullo schermo" valore={e.media ?? ""} voci={[["", "Niente (schermo colorato)"] as const, ...immagini]} suCambio={(media) => cambia({ media: media || null })} />}
      {e.tipo === "contatore" && numero && (
        <>
          <Numero etichetta="Parte da" valore={numero.da} suCambio={(da) => cambia({ numero: { ...numero, da } })} />
          <Numero etichetta="Arriva a" valore={numero.a} suCambio={(a) => cambia({ numero: { ...numero, a } })} />
          <Scelta etichetta="Decimali" valore={String(numero.decimali) as "0" | "1" | "2"} voci={[["0", "Nessuno"], ["1", "Uno"], ["2", "Due"]] as const} suCambio={(d) => cambia({ numero: { ...numero, decimali: Number(d) } })} />
          <Testo etichetta="Scritto prima (+, €…)" valore={numero.prefisso} max={4} suCambio={(prefisso) => cambia({ numero: { ...numero, prefisso } })} />
          <Testo etichetta="Scritto dopo (%, clienti…)" valore={numero.suffisso} max={8} suCambio={(suffisso) => cambia({ numero: { ...numero, suffisso } })} />
        </>
      )}
      {e.tipo === "barre" && voci && (
        <div className="voci-grafico">
          {voci.map((v, i) => (
            <div className="voce-grafico" key={i}>
              <Testo etichetta={`Voce ${i + 1}`} valore={v.etichetta} max={12} suCambio={(etichetta) => cambia({ valori: voci.map((x, k) => (k === i ? { ...x, etichetta } : x)) })} />
              <Numero etichetta="Valore" valore={v.valore} min={0} suCambio={(valore) => cambia({ valori: voci.map((x, k) => (k === i ? { ...x, valore } : x)) })} />
              {voci.length > 2 && <button className="tasto icona scuro" title="Togli questa voce" aria-label={`Togli la voce ${i + 1}`} onClick={() => cambia({ valori: voci.filter((_, k) => k !== i) })}><Icona nome="cestino" misura={13} /></button>}
            </div>
          ))}
          {voci.length < 6 && <button className="tasto piccolo scuro" onClick={() => cambia({ valori: [...voci, { etichetta: "", valore: 0 }] })}><Icona nome="piu" misura={13} /> Voce</button>}
        </div>
      )}
      {e.tipo !== "ritaglio" && <Tinta etichetta="Colore" valore={e.colore} suCambio={(colore) => cambia({ colore })} />}
      <Cursore etichetta="Sinistra ↔ destra" valore={e.x} min={-1} max={1} passo={0.02} suCambio={(x) => cambia({ x })} />
      <Cursore etichetta="Pavimento ↔ alto" valore={e.y} min={-1} max={1} passo={0.02} suCambio={(y) => cambia({ y })} />
      <Cursore etichetta="Parete ↔ primo piano" valore={e.z} min={0} max={1} passo={0.01} suCambio={(z) => cambia({ z })} />
      <Cursore etichetta="Grandezza" valore={e.scala} min={0.2} max={3} passo={0.05} suCambio={(scala) => cambia({ scala })} />
      <Cursore etichetta="Inclinazione" valore={e.rotazione} min={-45} max={45} passo={1} suCambio={(rotazione) => cambia({ rotazione })} />
      <Scelta etichetta="Entra" valore={e.entrata} voci={ENTRATE_ELEMENTO.map((x) => [x, NOME_ENTRATA[x]] as const)} suCambio={(entrata) => cambia({ entrata })} />
      <Cursore etichetta={`Entra dopo ${(e.ritardo / fps).toFixed(1)} s`} valore={e.ritardo} min={0} max={Math.max(1, clip.durata - 1)} passo={1} suCambio={(ritardo) => cambia({ ritardo })} />
      <Scelta etichetta="Poi" valore={e.moto} voci={MOTI.map((x) => [x, NOME_MOTO[x]] as const)} suCambio={(moto) => cambia({ moto })} />
      <button className="tasto piccolo scuro pericolo" onClick={() => void comando({ tipo: "rimuovi_elemento_scena", clip: clip.id, elemento: e.id })}><Icona nome="cestino" misura={14} /> Togli</button>
    </details>
  );
}

export function SchedaScena({ clip }: { clip: Clip }) {
  const s = clip.scena!;
  const doc = useStato((x) => x.progetto!.doc);
  const { fps, larghezza, altezza } = doc.impostazioni;
  const cambia = (scena: Parameters<typeof imposta>[0]) => imposta(scena);
  function imposta(scena: Partial<Omit<Scena, "elementi" | "colori" | "parola" | "modello">> & { colori?: Partial<Scena["colori"]>; parola?: Partial<Scena["parola"]> }) {
    void comando({ tipo: "imposta_scena", clip: clip.id, scena });
  }
  const tav = tavolozzaDi(s.colori);
  const immagini = Object.values(doc.media).filter((m) => m.tipo === "immagine");
  const vociImmagini = immagini.map((m) => [m.id, m.nome] as const);
  const proporzioni = useMemo(() => proporzioniElementi(s, doc.media), [s, doc.media]);
  const coperti = useMemo(() => new Set(coperture(s, larghezza, altezza, proporzioni)), [s, larghezza, altezza, proporzioni]);
  const fuori = useMemo(() => new Set(tagliati(s, larghezza, altezza, proporzioni)), [s, larghezza, altezza, proporzioni]);
  const perUso = useMemo(() => {
    const gruppi = new Map<string, typeof TRANSIZIONI[number][]>();
    for (const t of TRANSIZIONI) gruppi.set(t.uso, [...(gruppi.get(t.uso) ?? []), t]);
    return [...gruppi.entries()];
  }, []);
  const nuovo = (tipo: ElementoScena["tipo"]): Omit<ElementoScena, "id"> => ({
    tipo, media: tipo === "ritaglio" || tipo === "telefono" ? (immagini[0]?.id ?? null) : null, solido: tipo === "solido" ? "sfera" : null, testo: tipo === "etichetta" ? "Scrivi qui" : null,
    colore: tipo === "etichetta" || tipo === "contatore" ? s.colori.carta : (tav?.accenti[s.elementi.length % 3] ?? s.colori.parola),
    // grafici e telefoni: in verticale stanno sotto la parola, in primo piano; negli altri formati li' non c'e' posto e vanno contro la parete, di lato
    ...(tipo === "barre" || tipo === "telefono"
      ? (altezza > larghezza * 1.2 ? { x: s.elementi.length % 2 === 0 ? -0.5 : 0.5, y: -1, z: 0.8 } : { x: s.elementi.length % 2 === 0 ? -0.85 : 0.85, y: 0, z: 0.1 })
      : tipo === "contatore" ? { x: s.elementi.length % 2 === 0 ? -0.7 : 0.7, y: 0.9, z: 0.1 } : { x: s.elementi.length % 2 === 0 ? -0.7 : 0.7, y: -1, z: 0.93 }),
    scala: tipo === "solido" ? 0.6 : tipo === "contatore" ? 1 : tipo === "barre" ? 0.5 : tipo === "telefono" ? 0.45 : 0.7, rotazione: tipo === "etichetta" || tipo === "contatore" ? -4 : 0,
    entrata: tipo === "etichetta" || tipo === "contatore" ? "timbro" : tipo === "barre" || tipo === "telefono" ? "sale" : "cade",
    ritardo: Math.min(clip.durata - 1, Math.round(fps * 0.3) * (s.elementi.length + 1)), moto: tipo === "solido" ? "ruota" : tipo === "barre" ? "fermo" : tipo === "telefono" ? "galleggia" : "ondeggia",
    // numeri di partenza da sostituire con quelli veri
    ...(tipo === "contatore" ? { numero: { da: 0, a: 100, decimali: 0, prefisso: "", suffisso: "" } } : {}),
    ...(tipo === "barre" ? { valori: [{ etichetta: "Prima", valore: 1 }, { etichetta: "Dopo", valore: 2 }] } : {}),
  });
  // un contenuto nuovo si fa posto: gli oggetti di contorno che gli passerebbero davanti escono, nello stesso Annulla
  const aggiungi = (tipo: ElementoScena["tipo"]) => void (async () => {
    const gruppo = nuovoGruppo();
    const creati = await comando({ tipo: "aggiungi_elemento_scena", clip: clip.id, elemento: nuovo(tipo) }, gruppo);
    const ora = useStato.getState().progetto?.doc.clip[clip.id]?.scena;
    if (!creati || !ora || tipo === "solido") return;
    for (const id of ingombri(ora, larghezza, altezza, proporzioniElementi(ora, doc.media))) await comando({ tipo: "rimuovi_elemento_scena", clip: clip.id, elemento: id }, gruppo);
    // una camera che gira o sale porterebbe il contenuto fuori dai bordi: se ne prende una che resta davanti
    const dopo = useStato.getState().progetto?.doc.clip[clip.id]?.scena;
    const altra = dopo ? cameraPerContenuti(dopo, larghezza, altezza, proporzioniElementi(dopo, doc.media)) : null;
    if (altra) await comando({ tipo: "imposta_scena", clip: clip.id, scena: { camera: altra } }, gruppo);
  })();
  const rimescola = () => {
    const seme = (s.seme * 7 + 13) % 1000000;
    const base = scenaPredefinita(seme, s.parola.testo, s.frase, precedenti(Object.values(doc.clip), clip.inizio), fps);
    const gruppo = nuovoGruppo();
    void (async () => {
      await comando({ tipo: "imposta_scena", clip: clip.id, scena: { seme, ambiente: base.ambiente, camera: base.camera, entrata: base.entrata, colori: base.colori } }, gruppo);
    })();
  };

  return (
    <>
      <fieldset>
        <legend>Parole</legend>
        <Testo etichetta="Parola gigante" valore={s.parola.testo} max={24} suCambio={(testo) => cambia({ parola: { testo } })} />
        {s.parola.testo.trim().length > 10 && <p className="ispettore-nota stretta">Oltre 10 lettere la parola diventa piccola: meglio una più corta.</p>}
        {numeroNellaParola(s.parola.testo) && (
          <label className="campo spunta">
            <input type="checkbox" checked={s.parola.conta} onChange={(e) => cambia({ parola: { conta: e.target.checked } })} />
            <span>Il numero sale da zero (non nella prima scena: la copertina mostra il numero vero)</span>
          </label>
        )}
        <Testo etichetta="Frase piccola" valore={s.frase} max={120} righe={2} suCambio={(frase) => cambia({ frase })} />
      </fieldset>
      <fieldset>
        <legend>Set</legend>
        <label className="campo">
          <span>Colori</span>
          <select value={tav?.id ?? ""} onChange={(e) => { const t = TAVOLOZZE.find((x) => x.id === e.target.value); if (t) cambia({ colori: t.colori }); }}>
            {!tav && <option value="">Su misura</option>}
            {TAVOLOZZE.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
          </select>
        </label>
        <div className="tavolozza" aria-hidden="true">{(["parete", "pavimento", "parola", "fianco", "carta", "inchiostro"] as const).map((k) => <i key={k} style={{ background: s.colori[k] }} />)}</div>
        <Scelta etichetta="Ambiente" valore={s.ambiente} voci={AMBIENTI.map((x) => [x, NOME_AMBIENTE[x]] as const)} suCambio={(ambiente) => cambia({ ambiente })} />
        <Scelta etichetta="Superfici" valore={s.trama} voci={TRAME.map((x) => [x, NOME_TRAMA[x]] as const)} suCambio={(trama) => cambia({ trama })} />
        <Scelta etichetta="Camera" valore={s.camera} voci={CAMERE.map((x) => [x, NOME_CAMERA[x]] as const)} suCambio={(camera) => cambia({ camera })} />
        <Cursore etichetta={`Movimento ${Math.round(s.energia * 100)}%`} valore={s.energia} min={0.3} max={2} passo={0.05} suCambio={(energia) => cambia({ energia })} />
        <button className="tasto piccolo scuro largo" onClick={rimescola} title="Cambia colori, ambiente, camera e transizione, tenendo parole ed elementi">Prova un altro aspetto</button>
      </fieldset>
      <fieldset>
        <legend>Entrata</legend>
        <label className="campo">
          <span>Arriva con</span>
          <select value={s.entrata} onChange={(e) => cambia({ entrata: e.target.value })}>
            {perUso.map(([uso, lista]) => <optgroup key={uso} label={NOME_USO[uso] ?? uso}>{lista.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}</optgroup>)}
          </select>
        </label>
        <Cursore etichetta={`Dura ${(s.durataEntrata / fps).toFixed(2)} s`} valore={s.durataEntrata} min={0} max={40} passo={2} suCambio={(durataEntrata) => cambia({ durataEntrata })} />
        <p className="ispettore-nota stretta">La transizione si vede solo se subito prima c'è un'altra scena attaccata.</p>
      </fieldset>
      <fieldset>
        <legend>Parola in 3D</legend>
        <Cursore etichetta="Spessore" valore={s.parola.spessore} min={0} max={1} passo={0.05} suCambio={(spessore) => cambia({ parola: { spessore } })} />
        <Scelta etichetta="Materiale" valore={s.parola.materiale} voci={MATERIALI.map((x) => [x, NOME_MATERIALE[x]] as const)} suCambio={(materiale) => cambia({ parola: { materiale } })} />
        <details className="elemento">
          <summary><span className="elemento-nome">Colori uno per uno</span></summary>
          <Tinta etichetta="Parete" valore={s.colori.parete} suCambio={(parete) => cambia({ colori: { parete } })} />
          <Tinta etichetta="Pavimento" valore={s.colori.pavimento} suCambio={(pavimento) => cambia({ colori: { pavimento } })} />
          <Tinta etichetta="Parola" valore={s.colori.parola} suCambio={(parola) => cambia({ colori: { parola } })} />
          <Tinta etichetta="Fianco della parola" valore={s.colori.fianco} suCambio={(fianco) => cambia({ colori: { fianco } })} />
          <Tinta etichetta="Carta" valore={s.colori.carta} suCambio={(carta) => cambia({ colori: { carta } })} />
          <Tinta etichetta="Inchiostro" valore={s.colori.inchiostro} suCambio={(inchiostro) => cambia({ colori: { inchiostro } })} />
        </details>
      </fieldset>
      <fieldset>
        <legend>Elementi ({s.elementi.length} di 12)</legend>
        {s.elementi.map((e) => <Elemento key={e.id} clip={clip} e={e} copre={coperti.has(e.id)} esce={fuori.has(e.id)} immagini={vociImmagini} />)}
        {s.elementi.length === 0 && <p className="ispettore-nota stretta">Nessun elemento: la scena ha solo parola e frase.</p>}
        {s.elementi.length < 12 && (
          <div className="aggiungi-riga stretta">
            <button className="tasto piccolo scuro" onClick={() => aggiungi("solido")}><Icona nome="piu" misura={13} /> {NOME_TIPO.solido}</button>
            <button className="tasto piccolo scuro" onClick={() => aggiungi("etichetta")}><Icona nome="piu" misura={13} /> {NOME_TIPO.etichetta}</button>
            <button className="tasto piccolo scuro" onClick={() => aggiungi("ritaglio")} disabled={immagini.length === 0} title={immagini.length === 0 ? "Importa prima un'immagine nella libreria" : "Aggiunge un'immagine della libreria come ritaglio di carta"}><Icona nome="piu" misura={13} /> {NOME_TIPO.ritaglio}</button>
            <button className="tasto piccolo scuro" onClick={() => aggiungi("contatore")} title="Un numero che sale su un cartellino: metti solo numeri veri"><Icona nome="piu" misura={13} /> {NOME_TIPO.contatore}</button>
            <button className="tasto piccolo scuro" onClick={() => aggiungi("barre")} title="Colonne che crescono, da 2 a 6 voci: metti solo numeri veri"><Icona nome="piu" misura={13} /> {NOME_TIPO.barre}</button>
            <button className="tasto piccolo scuro" onClick={() => aggiungi("telefono")} title="Un telefono con una tua immagine sullo schermo"><Icona nome="piu" misura={13} /> {NOME_TIPO.telefono}</button>
          </div>
        )}
      </fieldset>
    </>
  );
}
