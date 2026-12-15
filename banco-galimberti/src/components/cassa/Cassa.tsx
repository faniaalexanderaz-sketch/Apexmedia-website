"use client";

// La cassa al banco: catalogo a sinistra, carrello al centro, scontrino che si stampa a destra.
// Scorciatoie: F1 contanti, F2 carta, Canc toglie la riga selezionata, Esc svuota (con conferma).

import { Minus, Note, PauseCircle, Percent, Plus, Receipt, Scales, Trash, ClockCounterClockwise, PlayCircle } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Bottone } from "@/components/ui/Bottone";
import { Modale, modaliAperte } from "@/components/ui/Modale";
import { CartaScontrino } from "./CartaScontrino";
import { Catalogo } from "./Catalogo";
import { PannelloPagamento, type EsitoIncasso, type Metodo } from "./Pagamento";
import { PesoModale } from "./PesoModale";
import { ScontoModale } from "./ScontoModale";
import { Archivio } from "./Archivio";
import { calcolaScontrino } from "@/lib/fiscal/calcoli";
import { cifre, euro } from "@/lib/fiscal/importi";
import { dettaglioRiga, testoSconto } from "@/lib/documenti/scontrino";
import { chiusuraDi, nuovoId, registraScontrino, riprendi, scontriniDelGiorno, sospendi } from "@/lib/repo";
import { useDati, useRuolo } from "@/lib/store";
import type { Articolo, RigaBanco, Scontrino, Sconto } from "@/lib/tipi";

type Fase = "vendita" | "pagamento";

export function Cassa() {
  const dati = useDati()!;
  const ruolo = useRuolo()!;
  const riduci = useReducedMotion();
  const [righe, setRighe] = useState<RigaBanco[]>([]);
  const [scontoTotale, setScontoTotale] = useState<Sconto | undefined>();
  const [nota, setNota] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const [fase, setFase] = useState<Fase>("vendita");
  const [metodo, setMetodo] = useState<Metodo>("contanti");
  const [peso, setPeso] = useState<{ a: Articolo; rigaId?: string; g?: number } | null>(null);
  const [scontoDi, setScontoDi] = useState<"totale" | string | null>(null);
  const [notaAperta, setNotaAperta] = useState(false);
  const [svuota, setSvuota] = useState(false);
  const [sospesiAperti, setSospesiAperti] = useState(false);
  const [ricerca, setRicerca] = useState("");
  const [avviso, setAvviso] = useState<string | null>(null);
  const [stampato, setStampato] = useState<Scontrino | null>(null); // scontrino appena chiuso, prima dello strappo
  const [strappo, setStrappo] = useState(false);
  const [ultimo, setUltimo] = useState<Scontrino | null>(null);
  const [vista, setVista] = useState<"articoli" | "carrello" | "scontrino">("articoli"); // sotto i 1100px: un pannello alla volta

  const conto = useMemo(() => calcolaScontrino(righe, scontoTotale), [righe, scontoTotale]);
  const rotolo = useRef<HTMLDivElement>(null);
  // Lo scontrino segue la stampa: si vede sempre l'ultima riga uscita.
  useEffect(() => {
    const el = rotolo.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: riduci ? "auto" : "smooth" });
  }, [righe.length, stampato, riduci]);
  const chiusa = !!chiusuraDi(dati);
  const oggiScontrini = scontriniDelGiorno(dati).filter((s) => ruolo === "titolare" || s.operatore === "commessa");
  const prossimoNumero = (scontriniDelGiorno(dati).at(-1)?.numero ?? 0) + 1;

  const mostraAvviso = useCallback((t: string) => {
    setAvviso(t);
    window.setTimeout(() => setAvviso((x) => (x === t ? null : x)), 2600);
  }, []);

  const aggiungi = useCallback((a: Articolo, grammi?: number) => {
    if (a.unita === "peso" && !grammi) {
      setPeso({ a });
      return;
    }
    setRighe((rs) => {
      // Lo stesso articolo a pezzo si somma alla riga esistente; a peso è sempre una riga nuova (pesata diversa).
      const esiste = a.unita === "pezzo" ? rs.find((r) => r.articoloId === a.id && !r.sconto) : undefined;
      if (esiste) {
        setSel(esiste.id);
        return rs.map((r) => (r === esiste ? { ...r, quantita: r.quantita + 1 } : r));
      }
      const r: RigaBanco = { id: nuovoId("r"), articoloId: a.id, descrizione: a.nome, unita: a.unita, quantita: grammi ?? 1, prezzo: a.prezzo, aliquota: a.aliquota, natura: a.natura };
      setSel(r.id);
      return [...rs, r];
    });
  }, []);

  const leggiCodice = useCallback(
    (ean: string) => {
      const a = dati.articoli.find((x) => x.ean === ean);
      if (!a) mostraAvviso(`Codice ${ean} non trovato. Cerca l'articolo per nome.`);
      else {
        aggiungi(a);
        setRicerca("");
        if (a.unita === "pezzo") mostraAvviso(`Letto: ${a.nome}`);
      }
    },
    [dati.articoli, aggiungi, mostraAvviso],
  );

  const togli = useCallback((id: string) => {
    setRighe((rs) => rs.filter((r) => r.id !== id));
    setSel(null);
  }, []);
  const cambiaQuantita = (id: string, d: number) => setRighe((rs) => rs.map((r) => (r.id === id ? { ...r, quantita: Math.max(1, r.quantita + d) } : r)));
  const vuota = () => {
    setRighe([]);
    setScontoTotale(undefined);
    setNota("");
    setSel(null);
    setFase("vendita");
  };
  const apriPagamento = useCallback(
    (m: Metodo) => {
      if (!righe.length || chiusa) return;
      setMetodo(m);
      setFase("pagamento");
      setVista("articoli");
    },
    [righe.length, chiusa],
  );

  // Lettore di codici a barre: digita velocemente le cifre e Invio, ovunque tranne nei campi di testo.
  const buffer = useRef<{ s: string; t: number }>({ s: "", t: 0 });
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const inCampo = el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT";
      if (modaliAperte()) return;
      if (e.key === "F1") { e.preventDefault(); apriPagamento("contanti"); return; }
      if (e.key === "F2") { e.preventDefault(); apriPagamento("carta"); return; }
      if (fase !== "vendita" || inCampo) return;
      if (e.key === "Delete" && sel) { e.preventDefault(); togli(sel); return; }
      if (e.key === "Escape" && righe.length) { e.preventDefault(); setSvuota(true); return; }
      const ora = Date.now();
      if (/^\d$/.test(e.key)) {
        buffer.current = { s: (ora - buffer.current.t < 80 ? buffer.current.s : "") + e.key, t: ora };
      } else if (e.key === "Enter" && buffer.current.s.length >= 8 && ora - buffer.current.t < 200) {
        leggiCodice(buffer.current.s);
        buffer.current = { s: "", t: 0 };
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [apriPagamento, fase, sel, righe.length, togli, leggiCodice]);

  const incassa = (e: EsitoIncasso) => {
    const s = registraScontrino({ righe, scontoTotale, nota, ...e });
    if (!s) return;
    setFase("vendita");
    setStampato(s);
    setVista("scontrino");
    // Il totale si stampa, poi lo scontrino si strappa e scivola nell'archivio del giorno.
    window.setTimeout(() => setStrappo(true), riduci ? 50 : 1300);
    window.setTimeout(() => {
      setStampato(null);
      setStrappo(false);
      setUltimo(s);
      vuota();
      setVista("articoli");
    }, riduci ? 100 : 1950);
  };

  const sospendiAttuale = () => {
    if (!righe.length) return;
    sospendi({ etichetta: `Cliente delle ${new Date().toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })}`, righe, scontoTotale, nota: nota || undefined });
    vuota();
    mostraAvviso("Scontrino sospeso. Lo riprendi da «In attesa».");
  };
  const riprendiSospeso = (id: string) => {
    if (righe.length) sospendiAttuale();
    const s = riprendi(id);
    if (s) {
      setRighe(s.righe);
      setScontoTotale(s.scontoTotale);
      setNota(s.nota ?? "");
    }
    setSospesiAperti(false);
  };

  const rigaSel = righe.find((r) => r.id === sel);
  const contoSel = conto.righe.find((r) => r.id === sel);

  return (
    <div className="grid h-[calc(100dvh-56px)] grid-rows-[auto_1fr] md:h-dvh md:grid-cols-[minmax(0,1fr)_320px] md:grid-rows-[1fr] banco:grid-cols-[minmax(0,1fr)_290px_310px] largo:grid-cols-[minmax(0,1fr)_340px_318px]">
      {/* Telefono: un pannello alla volta */}
      <div role="tablist" aria-label="Sezioni della cassa" className="grid grid-cols-3 gap-1 border-b border-riga bg-carta-2 p-1.5 md:hidden">
        {(["articoli", "carrello", "scontrino"] as const).map((v) => (
          <button key={v} role="tab" aria-selected={vista === v} onClick={() => setVista(v)} className={`h-12 rounded-m text-[14.5px] font-medium capitalize ${vista === v ? "bg-inchiostro text-bianco" : "text-nero"}`}>
            {v === "carrello" ? `Carrello${righe.length ? ` · ${cifre(conto.totale)}` : ""}` : v}
          </button>
        ))}
      </div>
      {/* ---------- Sinistra: articoli o incasso ---------- */}
      <div className={`min-h-0 border-r border-riga ${vista !== "articoli" ? "max-md:hidden" : ""} ${vista === "scontrino" ? "md:max-banco:hidden" : ""}`}>
        {fase === "pagamento" ? (
          <PannelloPagamento totale={conto.totale} metodoIniziale={metodo} annulla={() => setFase("vendita")} conferma={incassa} />
        ) : (
          <Catalogo articoli={dati.articoli} scegli={(a) => aggiungi(a)} onCodice={leggiCodice} ricerca={ricerca} setRicerca={setRicerca} />
        )}
      </div>

      {/* ---------- Centro: carrello ---------- */}
      <section aria-label="Carrello" className={`flex min-h-0 flex-col bg-carta ${vista !== "carrello" ? "max-md:hidden" : ""}`}>
        <header className="flex items-center justify-between gap-2 border-b border-riga px-4 py-3">
          <div>
            <h2 className="text-[16px] font-semibold text-inchiostro">Scontrino n. {prossimoNumero}</h2>
            <p className="text-[12.5px] text-grafite">
              {righe.length ? `${righe.length} ${righe.length === 1 ? "riga" : "righe"}` : "Vuoto"} · al banco: <span className="capitalize">{ruolo}</span>
            </p>
          </div>
          <div className="flex gap-1">
            <Bottone variante="quieto" taglia="s" onClick={() => setSospesiAperti(true)} icona={<ClockCounterClockwise size={18} />} className="relative">
              In attesa
              {dati.sospesi.length > 0 && <span className="num ml-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-bordeaux px-1 text-[11px] text-bianco">{dati.sospesi.length}</span>}
            </Bottone>
            <Bottone variante="quieto" taglia="s" className="banco:hidden" onClick={() => setVista("scontrino")} icona={<Receipt size={18} />}>Scontrino</Bottone>
          </div>
        </header>

        {chiusa && <p className="m-4 rounded-m bg-bordeaux-velo px-3 py-2.5 text-[13.5px] text-bordeaux">La giornata è chiusa: per vendere ancora il titolare deve riaprirla da Chiusura.</p>}

        <ol className="scrollbar-sottile min-h-0 flex-1 overflow-y-auto" aria-label="Righe nel carrello">
          {righe.map((r, i) => {
            const c = conto.righe[i];
            const on = r.id === sel;
            return (
              <li key={r.id} className={`border-b border-riga ${on ? "bg-inchiostro-velo/60" : ""}`}>
                <button onClick={() => setSel(on ? null : r.id)} aria-expanded={on} className="flex min-h-[60px] w-full items-start gap-3 px-4 py-2.5 text-left">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14.5px] font-medium leading-snug">{r.descrizione}</span>
                    <span className="num block text-[12.5px] text-grafite">
                      {dettaglioRiga(r) ?? `1 × ${cifre(r.prezzo)}`} · IVA {r.aliquota}%
                      {r.sconto && <span className="ml-1 text-bordeaux">sconto {testoSconto(r.sconto)}</span>}
                    </span>
                  </span>
                  <span className="num shrink-0 text-[16px] font-semibold">{cifre(c.lordo - c.scontoRiga)}</span>
                </button>
                {on && (
                  <div className="flex flex-wrap items-center gap-2 px-4 pb-3">
                    {r.unita === "pezzo" ? (
                      <div className="flex items-center rounded-m bg-bianco ring-1 ring-riga-forte">
                        <button className="grid h-14 w-14 place-items-center" onClick={() => cambiaQuantita(r.id, -1)} aria-label="Uno in meno" disabled={r.quantita <= 1}><Minus size={20} /></button>
                        <span className="num w-8 text-center text-[18px]" aria-live="polite">{r.quantita}</span>
                        <button className="grid h-14 w-14 place-items-center" onClick={() => cambiaQuantita(r.id, 1)} aria-label="Uno in più"><Plus size={20} /></button>
                      </div>
                    ) : (
                      <Bottone taglia="cassa" className="!min-h-14 !px-4 !text-[15px]" icona={<Scales size={20} />} onClick={() => { const a = dati.articoli.find((x) => x.id === r.articoloId); if (a) setPeso({ a, rigaId: r.id, g: r.quantita }); }}>
                        Peso
                      </Bottone>
                    )}
                    <Bottone taglia="cassa" className="!min-h-14 !px-4 !text-[15px]" icona={<Percent size={20} />} onClick={() => setScontoDi(r.id)}>Sconto</Bottone>
                    <Bottone taglia="cassa" variante="pericolo" className="!min-h-14 !px-4 !text-[15px]" icona={<Trash size={20} />} onClick={() => togli(r.id)} title="Canc">Togli</Bottone>
                  </div>
                )}
              </li>
            );
          })}
          {!righe.length && (
            <li className="px-5 py-10 text-[14.5px] text-grafite">
              <p className="font-medium text-nero">Tocca un articolo per iniziare.</p>
              <p className="mt-1">Per gli articoli a peso si apre il tastierino dei grammi. Puoi anche leggere un codice a barre.</p>
              <p className="mt-4 text-[13px]">
                <kbd className="num rounded bg-carta-3 px-1.5 py-0.5">F1</kbd> contanti · <kbd className="num rounded bg-carta-3 px-1.5 py-0.5">F2</kbd> carta · <kbd className="num rounded bg-carta-3 px-1.5 py-0.5">Canc</kbd> togli riga · <kbd className="num rounded bg-carta-3 px-1.5 py-0.5">Esc</kbd> svuota
              </p>
            </li>
          )}
        </ol>

        <footer className="border-t border-riga bg-carta-2 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3">
          <div className="grid grid-cols-3 gap-2">
            <Bottone taglia="m" className="!h-12 !gap-1.5 !px-2" disabled={!righe.length} onClick={() => setScontoDi("totale")} icona={<Percent size={18} />}>
              {scontoTotale ? testoSconto(scontoTotale) : "Sconto"}
            </Bottone>
            <Bottone taglia="m" className="!h-12 !gap-1.5 !px-2" onClick={() => setNotaAperta(true)} icona={<Note size={18} />}>{nota ? "Nota ✓" : "Nota"}</Bottone>
            <Bottone taglia="m" className="!h-12 !gap-1.5 !px-2" disabled={!righe.length} onClick={sospendiAttuale} icona={<PauseCircle size={18} />}>Sospendi</Bottone>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-[15px] font-medium">
              Totale
              {conto.scontoTotale > 0 && <span className="num ml-2 text-[12.5px] text-grafite">sconto −{cifre(conto.scontoTotale)}</span>}
            </span>
            <span className="num text-[34px] font-semibold tracking-[-0.02em] text-inchiostro" aria-live="polite">{euro(conto.totale)}</span>
          </div>
          <div className="mt-2 grid grid-cols-[1fr_auto] gap-2">
            <Bottone variante="primario" taglia="cassa" disabled={!righe.length || chiusa || fase === "pagamento"} onClick={() => apriPagamento("contanti")}>
              Incassa
            </Bottone>
            <Bottone taglia="cassa" disabled={!righe.length || chiusa} onClick={() => apriPagamento("carta")} aria-label="Incassa con carta (F2)" className="!px-4">
              <span className="text-[14px]">Carta</span>
            </Bottone>
          </div>
          {righe.length > 0 && (
            <button onClick={() => setSvuota(true)} className="mt-2 h-10 w-full text-[13.5px] text-rosso-testo hover:underline">Svuota il carrello (Esc)</button>
          )}
        </footer>
      </section>

      {/* ---------- Destra: stampante, scontrino live, archivio del giorno ---------- */}
      <section aria-label="Scontrino" className={`relative flex min-h-0 flex-col bg-[#e7e1d2] md:max-banco:col-start-1 md:max-banco:row-start-1 ${vista !== "scontrino" ? "max-banco:hidden" : ""}`}>
        <div className="hidden items-center justify-between px-4 pt-3 md:flex banco:hidden">
          <Bottone variante="secondario" taglia="s" onClick={() => setVista("articoli")}>Torna agli articoli</Bottone>
        </div>
        <div className="mx-3 mt-3 h-4 rounded-t-[6px] bg-[#2b2f3c] shadow-[inset_0_-3px_0_#11131a]" aria-hidden />
        <div ref={rotolo} className="scrollbar-sottile relative mx-5 min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
          <AnimatePresence mode="popLayout">
            <motion.div
              key={stampato?.id ?? "corrente"}
              className="drop-shadow-[0_8px_10px_rgb(25_29_43/0.16)]"
              initial={riduci ? false : { y: -24, opacity: 0.4 }}
              animate={strappo && !riduci ? { y: 520, rotate: -4, opacity: 0 } : { y: 0, rotate: 0, opacity: 1 }}
              exit={riduci ? undefined : { opacity: 0 }}
              transition={strappo ? { duration: 0.6, ease: [0.5, 0, 0.8, 0.4] } : { duration: 0.25 }}
            >
              <div key={righe.length} className="avanza">
                <CartaScontrino negozio={dati.negozio} righe={stampato ? stampato.righe : righe} scontoTotale={stampato ? stampato.scontoTotale : scontoTotale} nota={stampato ? stampato.nota : nota} chiuso={stampato} />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
        <Archivio scontrini={oggiScontrini} ultimo={ultimo} chiudiUltimo={() => setUltimo(null)} />
      </section>


      <AnimatePresence>
        {avviso && (
          <motion.p role="status" className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 rounded-l bg-nero px-4 py-3 text-[14.5px] text-bianco shadow-[var(--ombra-pop)]" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}>
            {avviso}
          </motion.p>
        )}
      </AnimatePresence>

      <PesoModale
        articolo={peso?.a ?? null}
        iniziale={peso?.g}
        chiudi={() => setPeso(null)}
        conferma={(g) => {
          if (peso?.rigaId) setRighe((rs) => rs.map((r) => (r.id === peso.rigaId ? { ...r, quantita: g } : r)));
          else if (peso) aggiungi(peso.a, g);
          setPeso(null);
        }}
      />
      <ScontoModale
        aperta={!!scontoDi}
        titolo={scontoDi === "totale" ? "Sconto sul totale" : `Sconto su ${rigaSel?.descrizione ?? "riga"}`}
        base={scontoDi === "totale" ? conto.subtotale : contoSel?.lordo ?? 0}
        attuale={scontoDi === "totale" ? scontoTotale : rigaSel?.sconto}
        chiudi={() => setScontoDi(null)}
        conferma={(s) => {
          if (scontoDi === "totale") setScontoTotale(s);
          else setRighe((rs) => rs.map((r) => (r.id === scontoDi ? { ...r, sconto: s } : r)));
          setScontoDi(null);
        }}
      />
      <Modale aperta={notaAperta} chiudi={() => setNotaAperta(false)} titolo="Nota sullo scontrino" piede={<Bottone variante="primario" taglia="l" onClick={() => setNotaAperta(false)}>Salva nota</Bottone>}>
        <label className="block text-[13px] font-medium" htmlFor="nota">Esce stampata sullo scontrino (max 60 caratteri)</label>
        <input id="nota" value={nota} maxLength={60} onChange={(e) => setNota(e.target.value)} className="mt-1.5 h-12 w-full rounded-m bg-bianco px-3 ring-1 ring-riga-forte outline-none focus:ring-2 focus:ring-inchiostro" placeholder="Es. Ritiro vassoio venerdì" />
      </Modale>
      <Modale
        aperta={svuota}
        chiudi={() => setSvuota(false)}
        titolo="Svuotare il carrello?"
        larghezza={400}
        piede={
          <>
            <Bottone variante="quieto" taglia="l" onClick={() => setSvuota(false)}>Tieni</Bottone>
            <Bottone variante="pericolo" taglia="l" onClick={() => { vuota(); setSvuota(false); }} data-autofocus>Svuota</Bottone>
          </>
        }
      >
        <p className="text-[15px]">Togli {righe.length} {righe.length === 1 ? "riga" : "righe"} per <span className="num font-semibold">{euro(conto.totale)}</span>. Lo scontrino non è ancora stato emesso, quindi non serve un annullo.</p>
      </Modale>
      <Modale aperta={sospesiAperti} chiudi={() => setSospesiAperti(false)} titolo="Scontrini in attesa">
        {dati.sospesi.length ? (
          <ul className="grid gap-2 pb-2">
            {dati.sospesi.map((s) => (
              <li key={s.id}>
                <button onClick={() => riprendiSospeso(s.id)} className="flex min-h-16 w-full items-center gap-3 rounded-l bg-bianco px-4 text-left ring-1 ring-riga hover:ring-inchiostro">
                  <PlayCircle size={26} className="text-inchiostro" />
                  <span className="flex-1">
                    <span className="block font-medium">{s.etichetta}</span>
                    <span className="text-[13px] text-grafite">{s.righe.length} righe</span>
                  </span>
                  <span className="num font-semibold">{euro(calcolaScontrino(s.righe, s.scontoTotale).totale)}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="pb-3 text-[15px] text-grafite">Nessuno scontrino in attesa. Usa «Sospendi» quando devi servire un altro cliente a metà conto.</p>
        )}
      </Modale>
    </div>
  );
}
