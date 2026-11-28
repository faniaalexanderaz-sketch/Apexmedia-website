"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { euro } from "@/lib/studio/calcoli";
import { PACCHETTI, type Cliente, type DatiFatturazione, type Fattura } from "@/lib/studio/tipi";
import { useStudio } from "./StudioApp";

/* =============================================================
   Nuova ricevuta, pensata per il telefono davanti al cliente:
   1. per chi (cliente esistente o nuovo: dalla partita IVA si
      compila da solo), 2. cosa (i tuoi pacchetti con un tocco,
      il sito col prezzo deciso all'ultimo), 3. crea: esce il PDF
      Apex da mandare su WhatsApp o per email in un tocco.
   ============================================================= */

type Voce = { chiave: string; titolo: string; punti: string[]; importo: string; pacchetto?: string };
type Dati = Required<Pick<DatiFatturazione, "ragioneSociale" | "piva" | "cf" | "indirizzo" | "cap" | "citta" | "provincia" | "pec" | "email">>;
const VUOTI: Dati = { ragioneSociale: "", piva: "", cf: "", indirizzo: "", cap: "", citta: "", provincia: "", pec: "", email: "" };

const numero = (s: string) => { const n = Number(s.replace(/\s|€/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".")); return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0; };
const meseNome = (oggi: string) => new Intl.DateTimeFormat("it-IT", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(oggi.slice(0, 7) + "-15T12:00:00Z"));
const minuscola = (s: string) => (s && !/^[A-Z]{2}/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
let conta = 0;
const nuovaChiave = () => `v${++conta}`;

function datiCompleti(d: DatiFatturazione): boolean {
  return Boolean((d.ragioneSociale || "").trim() && (d.piva || d.cf || "").trim() && (d.indirizzo || "").trim() && (d.citta || "").trim());
}

/** "Sito web Bagnarino Coworking e dominio" oppure "Gestione social Bagnarino · dicembre 2026". */
function oggettoAuto(voci: Voce[], cliente: string, oggi: string): string {
  if (!voci.length) return "";
  const [prima, ...altre] = voci;
  const base = prima.titolo.replace(/ · .+$/, "");
  const mensile = PACCHETTI.find((p) => p.id === prima.pacchetto)?.mensile;
  const resto = altre.map((v) => minuscola(v.titolo.replace(/ · .+$/, "")));
  const nome = cliente ? ` ${cliente}` : "";
  const coda = resto.length > 1 ? `, ${resto.slice(0, -1).join(", ")} e ${resto.at(-1)}` : resto.length ? ` e ${resto[0]}` : "";
  return `${base}${nome}${coda}${mensile ? ` · ${meseNome(oggi)}` : ""}`.slice(0, 160);
}

export function ModuloRicevuta({ clienteId: iniziale, fattura, chiudi }: { clienteId?: number; fattura?: Fattura; chiudi: () => void }) {
  const { dati, azione, avvisa } = useStudio();
  const mese = meseNome(dati.oggi);
  const [clienteId, setClienteId] = useState<number | "nuovo" | null>(fattura?.clienteId ?? iniziale ?? null);
  const cliente: Cliente | undefined = typeof clienteId === "number" ? dati.clienti.find((c) => c.id === clienteId) : undefined;
  const [nomeNuovo, setNomeNuovo] = useState("");
  const [privato, setPrivato] = useState(false);
  const [fatt, setFatt] = useState<Dati>({ ...VUOTI, ...(cliente?.fatturazione ?? {}) } as Dati);
  const [modifica, setModifica] = useState(() => clienteId === "nuovo" || (cliente !== undefined && !datiCompleti(cliente.fatturazione)));
  const [cerca, setCerca] = useState<{ stato: "fermo" | "cerco" | "trovata" | "no"; testo?: string }>({ stato: "fermo" });
  const [voci, setVoci] = useState<Voce[]>(() => fattura
    ? (fattura.righe.length ? fattura.righe : [{ titolo: fattura.descrizione, punti: [], importo: fattura.importo }]).map((r) => ({ chiave: nuovaChiave(), titolo: r.titolo, punti: r.punti, importo: String(r.importo).replace(".", ",") }))
    : []);
  const [oggetto, setOggetto] = useState(fattura?.descrizione ?? "");
  const [oggettoTuo, setOggettoTuo] = useState(Boolean(fattura));
  const [sottotitolo, setSottotitolo] = useState(fattura?.sottotitolo ?? "");
  const [pagata, setPagata] = useState(Boolean(fattura?.pagataIl));
  const [occupato, setOccupato] = useState(false);
  const [fatta, setFatta] = useState<{ id: number; numero: string; file: File | null; errore?: boolean } | null>(null);
  const prezzoRef = useRef<HTMLInputElement | null>(null);
  const [fuoco, setFuoco] = useState<string | null>(null);

  // il campo del prezzo del sito si apre già pronto da scrivere
  useEffect(() => { if (fuoco) { prezzoRef.current?.focus(); prezzoRef.current?.select(); } }, [fuoco]);

  const scegliCliente = (id: number | "nuovo") => {
    setClienteId(id);
    const c = typeof id === "number" ? dati.clienti.find((x) => x.id === id) : undefined;
    const f = { ...VUOTI, ...(c?.fatturazione ?? {}) } as Dati;
    setFatt(f);
    setPrivato(Boolean(f.cf && !f.piva));
    setModifica(id === "nuovo" || !datiCompleti(f));
    setCerca({ stato: "fermo" });
  };
  const nomeCliente = clienteId === "nuovo" ? nomeNuovo.trim() || fatt.ragioneSociale.replace(/\s+(S\.r\.l|S\.p\.A|S\.n\.c|S\.a\.s)\.?s?$/i, "").trim() : cliente?.nome ?? "";
  const oggettoVisto = oggettoTuo ? oggetto : oggettoAuto(voci, nomeCliente, dati.oggi);
  const totale = voci.reduce((t, v) => t + numero(v.importo), 0);
  const prossimo = useMemo(() => {
    const max = dati.fatture.reduce((m, f) => (/^\d+$/.test(f.numero ?? "") ? Math.max(m, Number(f.numero)) : m), 0);
    return String(Math.max(max + 1, dati.modelloFattura.primoNumero || 1));
  }, [dati.fatture, dati.modelloFattura.primoNumero]);

  const tocca = (id: string) => {
    const p = PACCHETTI.find((x) => x.id === id)!;
    const gia = voci.find((v) => v.pacchetto === id);
    if (gia) { setVoci((vv) => vv.filter((v) => v !== gia)); return; }
    // i tre pacchetti di gestione sono alternativi: se ne scegli uno, l'altro si toglie
    const chiave = nuovaChiave();
    setVoci((vv) => [...vv.filter((v) => !(p.mensile && PACCHETTI.find((x) => x.id === v.pacchetto)?.mensile)), {
      chiave, pacchetto: id, titolo: p.mensile ? `${p.nome} · ${mese}` : p.nome, punti: p.punti, importo: p.importo === null ? "" : String(p.importo),
    }]);
    if (p.importo === null) setFuoco(chiave);
  };
  const cambia = (k: string, campo: "titolo" | "importo", v: string) => setVoci((vv) => vv.map((x) => (x.chiave === k ? { ...x, [campo]: v } : x)));

  const cercaPiva = async () => {
    setCerca({ stato: "cerco" });
    try {
      const r = await fetch(`/api/studio/piva?n=${encodeURIComponent(fatt.piva)}`);
      const j = (await r.json()) as { trovata: boolean; motivo?: string; ragioneSociale?: string; indirizzo?: string; cap?: string; citta?: string; provincia?: string };
      if (!j.trovata) { setCerca({ stato: "no", testo: j.motivo }); return; }
      setFatt((f) => ({ ...f, ragioneSociale: j.ragioneSociale ?? f.ragioneSociale, indirizzo: j.indirizzo ?? f.indirizzo, cap: j.cap ?? f.cap, citta: j.citta ?? f.citta, provincia: j.provincia ?? f.provincia }));
      setCerca({ stato: "trovata", testo: "Trovata: controlla e aggiungi la PEC se ce l'hai." });
    } catch { setCerca({ stato: "no", testo: "Non riesco a cercarla adesso: scrivi i dati a mano." }); }
  };

  const mancaCliente = clienteId === null || (clienteId === "nuovo" && !nomeCliente);
  const mancaPrezzo = voci.some((v) => !numero(v.importo) || !v.titolo.trim());
  const pronto = !mancaCliente && voci.length > 0 && !mancaPrezzo && !occupato;
  const perche = clienteId === null ? "Scegli il cliente" : mancaCliente ? "Scrivi il nome del cliente" : !voci.length ? "Scegli cosa hai fatto" : mancaPrezzo ? "Scrivi il prezzo" : "";

  const crea = async () => {
    if (!pronto) return;
    setOccupato(true);
    try {
      const datiCliente = modifica || clienteId === "nuovo" ? { ...fatt, ...(privato ? { piva: "" } : {}) } : undefined;
      const r = await azione("ricevuta.crea", {
        id: fattura?.id, clienteId: typeof clienteId === "number" ? clienteId : undefined, nomeCliente: clienteId === "nuovo" ? nomeCliente : undefined,
        fatturazione: datiCliente, oggetto: oggettoVisto || voci[0].titolo, sottotitolo, pagata,
        righe: voci.map((v) => ({ titolo: v.titolo.trim(), punti: v.punti, importo: numero(v.importo) })),
      });
      if (!r.ok || !r.nuovoId) return;
      const id = r.nuovoId;
      const num = r.dati.fatture.find((f) => f.id === id)?.numero ?? prossimo;
      setFatta({ id, numero: num, file: null });
      // il PDF si prepara subito, così "Invia" lo condivide al primo tocco (il telefono vuole il file già pronto)
      try {
        const res = await fetch(`/api/studio/fatture/${id}/pdf`);
        if (!res.ok) throw new Error();
        const nome = /filename="([^"]+)"/.exec(res.headers.get("content-disposition") ?? "")?.[1] ?? `Ricevuta_${num}.pdf`;
        setFatta({ id, numero: num, file: new File([await res.blob()], nome, { type: "application/pdf" }) });
      } catch { setFatta({ id, numero: num, file: null, errore: true }); }
    } finally { setOccupato(false); }
  };

  const invia = async () => {
    if (!fatta?.file) return;
    const testo = `Ciao! Ti mando la ricevuta n. ${fatta.numero} di Apex Media (${euro(totale)}). Grazie!`;
    if (navigator.canShare?.({ files: [fatta.file] })) {
      try { await navigator.share({ files: [fatta.file], title: fatta.file.name, text: testo }); } catch { /* chiusa senza mandare */ }
      return;
    }
    // computer o browser senza condivisione: scarica il file
    const url = URL.createObjectURL(fatta.file);
    const a = document.createElement("a");
    a.href = url; a.download = fatta.file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  if (fatta) {
    return (
      <div className="st-ric" role="dialog" aria-modal="true" aria-label={`Ricevuta n. ${fatta.numero} pronta`}>
        <div className="st-ric-fatta">
          <div className="st-ric-spunta" aria-hidden="true"><svg viewBox="0 0 24 24" width="38" height="38"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
          <h2>Ricevuta n. {fatta.numero} pronta</h2>
          <p><b>{euro(totale)}</b> · {nomeCliente}{pagata ? " · già pagata" : ""}</p>
          <div className="st-ric-azioni">
            <button type="button" className="st-ric-grande" onClick={invia} disabled={!fatta.file}>
              {fatta.file ? "Invia al cliente" : fatta.errore ? "PDF non pronto" : "Preparo il PDF…"}
              <small>{fatta.file ? "WhatsApp, email o dove vuoi" : fatta.errore ? "aprilo dal tasto qui sotto" : "un attimo"}</small>
            </button>
            <a className="st-btn" href={`/api/studio/fatture/${fatta.id}/pdf`} target="_blank" rel="noopener">Guarda il PDF</a>
            <button type="button" className="st-btn st-btn-testo" onClick={() => { avvisa(`Ricevuta n. ${fatta.numero} salvata in Conti.`, pagata ? "soldi" : "ok"); chiudi(); }}>Fatto</button>
          </div>
        </div>
      </div>
    );
  }

  const campo = (k: keyof Dati, etichetta: string, o: { placeholder?: string; mode?: React.HTMLAttributes<HTMLInputElement>["inputMode"]; max?: number; classe?: string; maiuscole?: boolean } = {}) => (
    <label className={`st-campo${o.classe ? ` ${o.classe}` : ""}`}>{etichetta}
      <input value={fatt[k]} onChange={(e) => setFatt((f) => ({ ...f, [k]: e.target.value }))} placeholder={o.placeholder} inputMode={o.mode} maxLength={o.max ?? 120} autoCapitalize={o.maiuscole ? "characters" : undefined} />
    </label>
  );

  return (
    <div className="st-ric" role="dialog" aria-modal="true" aria-labelledby="st-ric-titolo">
      <header className="st-ric-testa">
        <button type="button" className="st-x" onClick={chiudi} aria-label="Chiudi">×</button>
        <div><h2 id="st-ric-titolo">{fattura ? `Ricevuta n. ${fattura.numero ?? ""}` : "Nuova ricevuta"}</h2><p>{fattura ? "Cambia quello che serve: il numero resta uguale" : `Sarà la n. ${prossimo} · ${new Intl.DateTimeFormat("it-IT").format(new Date(dati.oggi + "T12:00:00"))}`}</p></div>
      </header>

      <div className="st-ric-corpo">
        <section className="st-ric-blocco">
          <h3><span>1</span> Per chi</h3>
          {fattura ? null : (
            <div className="st-ric-clienti" role="radiogroup" aria-label="Cliente">
              <button type="button" role="radio" aria-checked={clienteId === "nuovo"} className="st-ric-cliente st-ric-nuovo" onClick={() => scegliCliente("nuovo")}><i>+</i>Nuovo</button>
              {dati.clienti.filter((c) => c.attivo || c.id === clienteId).map((c) => (
                <button key={c.id} type="button" role="radio" aria-checked={clienteId === c.id} className="st-ric-cliente" onClick={() => scegliCliente(c.id)}>
                  <i style={{ background: c.colore }}>{c.nome.slice(0, 1).toUpperCase()}</i>{c.nome}
                </button>
              ))}
            </div>
          )}
          {clienteId === "nuovo" ? (
            <label className="st-campo">Nome dell&apos;attività<input value={nomeNuovo} onChange={(e) => setNomeNuovo(e.target.value)} placeholder="Es. Bagnarino Coworking" maxLength={80} autoFocus /></label>
          ) : null}
          {clienteId !== null && !modifica ? (
            <div className="st-ric-scheda">
              <div><b>{fatt.ragioneSociale || nomeCliente}</b><small>{[fatt.piva || fatt.cf, [fatt.indirizzo, [fatt.cap, fatt.citta].filter(Boolean).join(" ")].filter(Boolean).join(", ")].filter(Boolean).join(" · ")}</small></div>
              <button type="button" className="st-btn st-btn-mini" onClick={() => setModifica(true)}>Modifica</button>
            </div>
          ) : null}
          {clienteId !== null && modifica ? (
            <div className="st-ric-dati">
              {clienteId !== "nuovo" && !datiCompleti(cliente?.fatturazione ?? {}) ? <p className="st-ric-avviso">Mancano i dati per la ricevuta: li scrivi una volta e restano salvati.</p> : null}
              <div className="st-segmento st-ric-tipo" role="radiogroup" aria-label="Tipo di cliente">
                <button type="button" role="radio" aria-checked={!privato} onClick={() => setPrivato(false)}>Azienda</button>
                <button type="button" role="radio" aria-checked={privato} onClick={() => setPrivato(true)}>Privato</button>
              </div>
              {privato ? (
                <>
                  {campo("ragioneSociale", "Nome e cognome")}
                  {campo("cf", "Codice fiscale", { max: 16, maiuscole: true })}
                </>
              ) : (
                <>
                  <div className="st-ric-piva">
                    {campo("piva", "Partita IVA", { mode: "numeric", max: 13, placeholder: "11 cifre" })}
                    <button type="button" className="st-btn st-btn-pieno" onClick={cercaPiva} disabled={fatt.piva.replace(/\D/g, "").length !== 11 || cerca.stato === "cerco"}>{cerca.stato === "cerco" ? "Cerco…" : "Compila"}</button>
                  </div>
                  {cerca.testo ? <p className={`st-ric-esito st-ric-esito-${cerca.stato}`}>{cerca.testo}</p> : null}
                  {campo("ragioneSociale", "Ragione sociale", { placeholder: "Es. Bagnarino S.r.l." })}
                </>
              )}
              {campo("indirizzo", "Indirizzo", { placeholder: "Via e numero" })}
              <div className="st-ric-riga3">
                {campo("cap", "CAP", { mode: "numeric", max: 5 })}
                {campo("citta", "Città", { classe: "st-ric-largo" })}
                {campo("provincia", "Prov.", { max: 2, maiuscole: true })}
              </div>
              {privato ? campo("email", "Email", { mode: "email" }) : campo("pec", "PEC o email", { mode: "email" })}
            </div>
          ) : null}
        </section>

        <section className="st-ric-blocco">
          <h3><span>2</span> Cosa hai fatto</h3>
          <div className="st-ric-pacchetti">
            {PACCHETTI.map((p) => {
              const scelto = voci.some((v) => v.pacchetto === p.id);
              return (
                <button key={p.id} type="button" className="st-ric-pacchetto" aria-pressed={scelto} data-mensile={p.mensile || undefined} onClick={() => tocca(p.id)}>
                  <b>{p.nome}</b><small>{p.sotto}</small>
                  <em>{p.importo === null ? "prezzo tuo" : `${euro(p.importo)}${p.mensile ? "/mese" : ""}`}</em>
                </button>
              );
            })}
            <button type="button" className="st-ric-pacchetto st-ric-libera" onClick={() => { const k = nuovaChiave(); setVoci((vv) => [...vv, { chiave: k, titolo: "", punti: [], importo: "" }]); setFuoco(k); }}>
              <b>+ Altro</b><small>Scrivi tu voce e prezzo</small>
            </button>
          </div>
          {voci.length ? (
            <ul className="st-ric-voci">
              {voci.map((v, i) => (
                <li key={v.chiave}>
                  <span className="st-ric-n">{i + 1}</span>
                  <input className="st-ric-titolo" value={v.titolo} onChange={(e) => cambia(v.chiave, "titolo", e.target.value)} placeholder="Cosa (es. Shooting foto)" maxLength={80} aria-label={`Voce ${i + 1}`} ref={!v.pacchetto && fuoco === v.chiave ? prezzoRef : undefined} />
                  <span className="st-ric-prezzo"><i>€</i><input value={v.importo} onChange={(e) => cambia(v.chiave, "importo", e.target.value)} inputMode="decimal" placeholder="0" aria-label={`Prezzo di ${v.titolo || `voce ${i + 1}`}`} ref={v.pacchetto && fuoco === v.chiave ? prezzoRef : undefined} /></span>
                  <button type="button" className="st-ric-togli" onClick={() => setVoci((vv) => vv.filter((x) => x.chiave !== v.chiave))} aria-label={`Togli ${v.titolo || "voce"}`}>×</button>
                </li>
              ))}
            </ul>
          ) : null}
        </section>

        <section className="st-ric-blocco">
          <h3><span>3</span> Sulla ricevuta</h3>
          <label className="st-campo">Oggetto<small> si scrive da solo, cambialo se vuoi</small>
            <textarea rows={2} value={oggettoVisto} onChange={(e) => { setOggetto(e.target.value); setOggettoTuo(true); }} maxLength={160} placeholder="Si scrive da solo quando scegli cosa hai fatto" />
          </label>
          <label className="st-campo">Nota sotto<small> facoltativa</small><input value={sottotitolo} onChange={(e) => setSottotitolo(e.target.value)} maxLength={160} placeholder="Es. Sito consegnato e funzionante." /></label>
          <button type="button" className="st-ric-pagata" aria-pressed={pagata} onClick={() => setPagata((p) => !p)}>
            <i aria-hidden="true">{pagata ? "✓" : ""}</i><span><b>Mi ha già pagato</b><small>{pagata ? "la segno incassata oggi" : "resta tra quelle da incassare"}</small></span>
          </button>
        </section>
      </div>

      <footer className="st-ric-piede">
        <div><small>Totale</small><b>{euro(totale)}</b></div>
        <button type="button" className="st-ric-crea" onClick={crea} disabled={!pronto}>{occupato ? "Creo…" : perche || (fattura ? "Salva e rifai il PDF" : "Crea ricevuta")}</button>
      </footer>
    </div>
  );
}
