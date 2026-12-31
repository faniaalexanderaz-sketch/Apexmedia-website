"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { appenaEntrato, chiedi, ErroreApi } from "@/lib/client";
import { Margherita } from "./Margherita";

type Arrivo = { id: string; nome: string; locale: string; provenienza: string; quando: string; simulato: boolean };
type Avviso = { id: number; testo: string; tono: "ok" | "errore" | "arrivo"; azione?: { nome: string; fai: () => void }; petalo?: boolean };
type Ctx = {
  ruolo: "sede" | "locale"; massimo: "sede" | "locale"; mio: string; locale: string; scegli: (id: string) => void;
  rev: number; inRete: boolean; arrivi: Arrivo[]; tocca: () => void;
  avvisa: (testo: string, tono?: "ok" | "errore", azione?: Avviso["azione"], ms?: number) => number; togli: (id: number) => void;
};
const C = createContext<Ctx | null>(null);
export const useDemo = () => useContext(C)!;

export function Fornitore({ ruolo, massimo, mio, ogni = 2000, children }: { ruolo: "sede" | "locale"; massimo: "sede" | "locale"; mio: string; ogni?: number; children: React.ReactNode }) {
  const [locale, setLocale] = useState(ruolo === "locale" ? mio : "rete");
  const [rev, setRev] = useState(0);
  const [tocchi, setTocchi] = useState(0);
  const [inRete, setInRete] = useState(true);
  const [arrivi, setArrivi] = useState<Arrivo[]>([]);
  const [avvisi, setAvvisi] = useState<Avviso[]>([]);
  const visti = useRef<Set<string> | null>(null);
  const conta = useRef(0);
  const via = usePathname();

  useEffect(() => {
    if (ruolo !== "sede") return;
    const v = sessionStorage.getItem("pizzaclub-locale");
    if (v) setLocale(v);
  }, [ruolo]);
  const scegli = useCallback((id: string) => {
    if (ruolo !== "sede") return;
    sessionStorage.setItem("pizzaclub-locale", id);
    setLocale(id);
  }, [ruolo]);

  const togli = useCallback((id: number) => setAvvisi((v) => v.filter((x) => x.id !== id)), []);
  const metti = useCallback((a: Omit<Avviso, "id">, ms: number) => {
    const id = ++conta.current;
    setAvvisi((v) => [...v.filter((x) => x.tono === "arrivo" || a.tono === "arrivo").slice(-2), { ...a, id }]);
    setTimeout(() => togli(id), ms);
    return id;
  }, [togli]);
  const avvisa: Ctx["avvisa"] = useCallback((testo, tono = "ok", azione, ms = tono === "errore" ? 7000 : 3500) => metti({ testo, tono, azione }, ms), [metti]);
  const tocca = useCallback(() => setTocchi((n) => n + 1), []);

  /* Battito: ogni due secondi, solo quando la pagina si vede. Se qualcosa è cambiato gli elenchi si rileggono. */
  useEffect(() => {
    let vivo = true, timer = 0, errori = 0, inCorso = false;
    const giro = async () => {
      clearTimeout(timer);
      if (!vivo || document.hidden || inCorso) return;
      inCorso = true;
      try {
        const d = await chiedi<{ rev: number; arrivi: Arrivo[] }>("/api/polso");
        if (!vivo) return;
        errori = 0;
        setInRete(true);
        setRev(d.rev);
        setArrivi((v) => (JSON.stringify(v) === JSON.stringify(d.arrivi) ? v : d.arrivi));
        if (visti.current === null) visti.current = new Set(d.arrivi.map((x) => x.id));
        else
          for (const a of d.arrivi.filter((x) => !visti.current!.has(x.id)).reverse()) {
            visti.current.add(a.id);
            metti({ testo: `${appenaEntrato(a.nome)} da ${a.locale}`, tono: "arrivo", petalo: a.provenienza.startsWith("QR") }, 6500);
          }
      } catch (e) {
        if (!vivo) return;
        if (e instanceof ErroreApi && e.stato === 401) return void location.assign("/entra");
        if (++errori >= 2 || !navigator.onLine) setInRete(false);
      } finally {
        inCorso = false;
      }
      if (vivo) timer = window.setTimeout(giro, ogni);
    };
    void giro();
    const sveglia = () => void giro();
    const giu = () => setInRete(false);
    document.addEventListener("visibilitychange", sveglia);
    addEventListener("online", sveglia);
    addEventListener("offline", giu);
    return () => {
      vivo = false;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", sveglia);
      removeEventListener("online", sveglia);
      removeEventListener("offline", giu);
    };
  }, [ogni, metti]);

  const v = useMemo<Ctx>(() => ({ ruolo, massimo, mio, locale, scegli, rev: rev * 1000 + tocchi, inRete, arrivi, tocca, avvisa, togli }), [ruolo, massimo, mio, locale, scegli, rev, tocchi, inRete, arrivi, tocca, avvisa, togli]);
  return (
    <C.Provider value={v}>
      {children}
      {!inRete && <p className="senza-rete" role="alert">Connessione assente. Riprovo da solo: quello che hai inserito resta qui.</p>}
      <div className="avvisi" role="status" aria-live="polite">
        {avvisi.filter((a) => !(a.tono === "arrivo" && via === "/presenta")).map((a) => (
          <div key={a.id} className={`avviso ${a.tono}`}>
            {a.tono === "arrivo" && <Margherita petali={a.petalo ? 1 : 0} da={0} tono="bianco" ritardo={250} etichetta="" />}
            <span>{a.testo}</span>
            {a.azione && <button onClick={() => { a.azione!.fai(); togli(a.id); }}>{a.azione.nome}</button>}
          </div>
        ))}
      </div>
    </C.Provider>
  );
}

/** Legge un indirizzo e lo rilegge da solo quando i dati cambiano. Tiene quelli vecchi finché arrivano i nuovi. */
export function useDati<T>(via: string | null) {
  const { rev, inRete } = useDemo();
  const [s, setS] = useState<{ via: string | null; dati: T | null; errore: string | null }>({ via: null, dati: null, errore: null });
  useEffect(() => {
    if (!via) return;
    const c = new AbortController();
    chiedi<T>(via, { segnale: c.signal, tentativi: 2 })
      .then((dati) => setS({ via, dati, errore: null }))
      .catch((e) => {
        if (c.signal.aborted) return;
        setS((v) => (v.via === via && v.dati ? v : { via, dati: null, errore: e instanceof ErroreApi ? e.message : "Dati non disponibili." }));
      });
    return () => c.abort();
  }, [via, rev, inRete]);
  return { dati: s.dati, errore: s.via === via ? s.errore : null, vecchi: s.via !== via };
}
