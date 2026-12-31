"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent } from "react";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { MEZZI, esigenzaValida, esigenzeDaMostrare, testoEsigenze, type EsigenzaId, type MezzoId } from "@/data/videocall";
import { site } from "@/data/site";
import {
  giorniLiberi,
  giornoDa,
  maiuscola,
  meseDi,
  meseVicino,
  nomeMese,
  oggiRoma,
  orariLiberi,
  ORARI_VIDEOCALL,
  piuGiorni,
  settimane,
  type Giorno,
} from "@/lib/pacchetto/giorni";
import { EVENTO_ESIGENZA, type DettaglioEsigenza } from "@/lib/esigenza";
import { invia, vaiAllaConferma } from "@/lib/pacchetto/invio";
import { track } from "@/lib/track";
import { IconaEsigenza } from "./IconeEsigenze";
import { SenzaScript } from "./SenzaScript";
import "./prenota.css";

/* =============================================================
   La prenotazione della videochiamata, uguale in home e su /pacchetto-2027.
   In home: 1 di cosa hai bisogno (più scelte, facoltativo), 2 giorno e orario, 3 chi sei, poi la conferma.
   Sulla landing si parte dal giorno (l'offerta è già scelta) e i bisogni restano nel passo "chi sei".
   Gli orari presi arrivano dal database (GET .../orari) e il server ricontrolla tutto all'invio:
   due persone non possono avere lo stesso orario. La conferma si vede solo se il server ha risposto sì.
   Il mese, il primo giorno libero e gli orari si ricavano sempre dalla data di oggi: niente da aggiornare a mano.
   ============================================================= */

type Passo = "cosa" | "quando" | "chi" | "fatto";
const PASSI: { id: Passo; nome: string }[] = [
  { id: "cosa", nome: "Cosa" },
  { id: "quando", nome: "Quando" },
  { id: "chi", nome: "Chi sei" },
];
type Campo = "nome" | "telefono" | "attivita";
type Dati = Record<Campo, string>;

const GIORNI_SETTIMANA = ["lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato", "domenica"];
const calma = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const CONTROLLI: Record<Campo, (v: string) => string> = {
  nome: (v) => (v.trim().length < 2 ? "Scrivi il tuo nome." : ""),
  telefono: (v) => {
    const cifre = v.replace(/\D/g, "").length;
    if (!v.trim()) return "Scrivi il tuo numero: ci serve per confermarti l'orario.";
    return /^\+?[\d\s./()-]+$/.test(v.trim()) && cifre >= 6 && cifre <= 15 ? "" : "Controlla il numero: sembra incompleto o contiene lettere.";
  },
  attivita: (v) => (v.trim().length < 2 ? "Scrivi il nome della tua attività." : ""),
};

/** Le cifre girano come in un calendario da tavolo: solo quelle che cambiano. */
function Scatta({ testo }: { testo: string }) {
  return (
    <span className="pr-scatta">
      {[...testo].map((c, i) => (
        <span key={`${i}${c}`}>{c}</span>
      ))}
    </span>
  );
}

function Freccia({ verso }: { verso: "sx" | "dx" }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
      <path d={verso === "sx" ? "M13.5 4.5 7 11l6.5 6.5" : "M8.5 4.5 15 11l-6.5 6.5"} />
    </svg>
  );
}

export function Prenota({
  oggi: oggiServer,
  riserva,
  pagina,
  offerta = true,
}: {
  /** La data di oggi a Roma quando il server ha scritto la pagina */
  oggi: string;
  /** Primi giorni prenotabili, per il modulo senza JavaScript */
  riserva: Giorno[];
  pagina: "home" | "landing";
  /** Finché l'offerta è attiva si può scegliere */
  offerta?: boolean;
}) {
  const uid = useId();
  const [oggi, setOggi] = useState(oggiServer);
  const [presi, setPresi] = useState<ReadonlySet<string>>(new Set());
  const [orari, setOrari] = useState<"cerco" | "pronti" | "senza">("cerco");
  const [scelto, setScelto] = useState<string | null>(null);
  const [meseAperto, setMeseAperto] = useState<string | null>(null);
  const [verso, setVerso] = useState<"" | "sx" | "dx">("");
  const [ora, setOra] = useState("");
  /** Giorno e ora portati al passo 2: da lì non cambiano da soli, neanche se gli orari si rileggono */
  const [fissato, setFissato] = useState<{ giorno: string; ora: string } | null>(null);
  const [mezzo, setMezzo] = useState<MezzoId>("meet");
  const [passo, setPasso] = useState<Passo>(pagina === "home" ? "cosa" : "quando");
  const [dati, setDati] = useState<Dati>({ nome: "", telefono: "", attivita: "" });
  const [esigenze, setEsigenze] = useState<EsigenzaId[]>(pagina === "landing" ? ["offerta"] : []);
  const [nota, setNota] = useState("");
  const [trappola, setTrappola] = useState("");
  const [errori, setErrori] = useState<Partial<Dati>>({});
  const [avviso, setAvviso] = useState("");
  const [guasto, setGuasto] = useState("");
  const [invio, setInvio] = useState(false);

  const pannello = useRef<HTMLDivElement>(null);
  const calendario = useRef<HTMLDivElement>(null);
  const griglia = useRef<HTMLDivElement>(null);
  const uscita = useRef<HTMLDivElement>(null);
  const zonaOrari = useRef<HTMLDivElement>(null);
  const riepilogo = useRef<HTMLDivElement>(null);
  const titolo = useRef<HTMLHeadingElement>(null);
  const partenza = useRef<{ cella?: DOMRect; calendario?: DOMRect; copia?: HTMLElement } | null>(null);
  const daMettereAFuoco = useRef<string | null>(null);
  const spostaFuoco = useRef(false);
  const bloccato = useRef(false);
  const letti = useRef(0);
  const iniziati = useRef(false);

  const liberi = useMemo(() => giorniLiberi(oggi, presi), [oggi, presi]);
  const insieme = useMemo(() => new Set(liberi), [liberi]);
  // Il giorno scelto resta valido finché ha orari liberi; altrimenti si torna al primo giorno libero
  const fermo = passo === "chi" || passo === "fatto" ? fissato : null;
  const giorno = fermo?.giorno ?? (scelto && insieme.has(scelto) ? scelto : (liberi[0] ?? null));
  const g = giorno ? giornoDa(giorno) : null;
  const mese = meseAperto ?? meseDi(giorno ?? oggi);
  const primoMese = meseDi(liberi[0] ?? oggi);
  const ultimoMese = meseDi(liberi.at(-1) ?? oggi);
  const righe = useMemo(() => settimane(mese), [mese]);
  const disponibili = giorno ? orariLiberi(giorno, presi) : [];
  const oraScelta = fermo?.ora ?? (disponibili.includes(ora) ? ora : "");
  const bisogni = esigenzeDaMostrare(offerta);
  const fraseMezzo = MEZZI.find((m) => m.id === mezzo)!.frase;
  // Un solo giorno del mese si raggiunge con Tab, gli altri con le frecce
  const conTab = giorno && meseDi(giorno) === mese ? giorno : liberi.find((x) => meseDi(x) === mese);

  /** Rilegge gli orari presi. `seVecchi`: solo se l'ultima lettura ha più di 45 secondi. */
  const leggiOrari = useCallback(async (seVecchi = false) => {
    if (seVecchi && Date.now() - letti.current < 45_000) return;
    letti.current = Date.now();
    try {
      const r = await fetch("/api/pacchetto-2027/orari", { signal: AbortSignal.timeout(8000) });
      const j = (await r.json()) as { presi?: string[] };
      if (!r.ok || !Array.isArray(j.presi)) throw new Error("orari");
      setPresi(new Set(j.presi));
      setOrari("pronti");
    } catch {
      setOrari((o) => (o === "pronti" ? o : "senza"));
    }
  }, []);

  useEffect(() => {
    // La pagina è già scritta quando arriva: data e orari presi si rileggono qui, con l'ora di adesso
    const aggiorna = () => {
      setOggi(oggiRoma());
      void leggiOrari(true);
    };
    aggiorna();
    const torna = () => document.visibilityState === "visible" && aggiorna();
    document.addEventListener("visibilitychange", torna);
    return () => document.removeEventListener("visibilitychange", torna);
  }, [leggiOrari]);

  useEffect(() => {
    if (pagina !== "home") return;
    // ?offerta=2027: chi arriva dall'offerta la trova già segnata
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (new URLSearchParams(window.location.search).get("offerta") === "2027") setEsigenze((v) => [...new Set<EsigenzaId>([...v, "offerta"])]);
    const segna = (e: Event) => {
      const d = (e as CustomEvent<DettaglioEsigenza>).detail;
      if (!d) return;
      setEsigenze(d.esigenze.filter(esigenzaValida));
      if (d.nota !== undefined) setNota(d.nota);
      // Dal test si va dritti al giorno; da un servizio si vede la voce già scelta e se ne possono aggiungere altre
      setPasso(d.nota ? "quando" : "cosa");
    };
    window.addEventListener(EVENTO_ESIGENZA, segna);
    return () => window.removeEventListener(EVENTO_ESIGENZA, segna);
  }, [pagina]);

  /* ---------------------------------------------------------------- calendario */

  const cambiaMese = (v: 1 | -1, fuoco?: string) => {
    const nuovo = meseVicino(mese, v);
    if (nuovo < primoMese || nuovo > ultimoMese) return;
    const vecchia = griglia.current;
    if (vecchia && uscita.current && !calma()) {
      const copia = vecchia.cloneNode(true) as HTMLElement;
      copia.className = `pr-settimane pr-esce-${v > 0 ? "sx" : "dx"}`;
      uscita.current.replaceChildren(copia);
      window.setTimeout(() => copia.remove(), 280);
    }
    daMettereAFuoco.current = fuoco ?? null;
    setVerso(v > 0 ? "dx" : "sx");
    setMeseAperto(nuovo);
  };

  useEffect(() => {
    const id = daMettereAFuoco.current;
    if (!id) return;
    daMettereAFuoco.current = null;
    griglia.current?.querySelector<HTMLElement>(`[data-g="${id}"]`)?.focus();
  });

  const vaiA = (id: string | undefined) => {
    if (!id) return;
    if (meseDi(id) === mese) griglia.current?.querySelector<HTMLElement>(`[data-g="${id}"]`)?.focus();
    else cambiaMese(id > mese ? 1 : -1, id);
  };

  const tasti = (e: KeyboardEvent<HTMLDivElement>) => {
    const da = (e.target as HTMLElement).dataset.g;
    if (!da) return;
    const ultimo = liberi.at(-1) ?? da;
    // Su e giù: stesso giorno della settimana, saltando quelli chiusi
    const salta = (n: number) => {
      for (let id = piuGiorni(da, n); id > oggi && id <= ultimo; id = piuGiorni(id, n)) if (insieme.has(id)) return id;
    };
    const nelMese = (m: string) => liberi.find((x) => meseDi(x) === m);
    const settimana = righe.find((r) => r.includes(da))!.filter((x): x is string => Boolean(x && insieme.has(x)));
    const dove: Record<string, () => string | undefined> = {
      ArrowRight: () => liberi.find((x) => x > da),
      ArrowLeft: () => liberi.findLast((x) => x < da),
      ArrowDown: () => salta(7),
      ArrowUp: () => salta(-7),
      Home: () => settimana[0],
      End: () => settimana.at(-1),
      PageDown: () => nelMese(meseVicino(mese, 1)),
      PageUp: () => nelMese(meseVicino(mese, -1)),
    };
    if (!dove[e.key]) return;
    e.preventDefault();
    vaiA(dove[e.key]());
  };

  const segnaBisogno = (id: EsigenzaId, si: boolean) => setEsigenze((v) => (si ? [...v, id] : v.filter((y) => y !== id)));

  const scegliGiorno = (id: string) => {
    setVerso("");
    setScelto(id);
    setMeseAperto(meseDi(id));
    setAvviso("");
    if (!orariLiberi(id, presi).includes(ora)) setOra("");
    track("giorno_scelto");
    void leggiOrari(true);
    // Sul telefono gli orari stanno sotto: ci si arriva da soli, ma solo se non si vedono già
    window.setTimeout(() => {
      const z = zonaOrari.current;
      if (!z || window.matchMedia("(min-width: 1024px)").matches) return;
      if (z.getBoundingClientRect().top > window.innerHeight * 0.62)
        window.scrollBy({ top: z.getBoundingClientRect().top - window.innerHeight * 0.4, behavior: calma() ? "auto" : "smooth" });
    }, 60);
  };

  const scegliOra = (o: string) => {
    setOra(o);
    setAvviso("");
    track("orario_scelto");
    // Sul computer "Continua" sta in fondo al pannello: se non si vede, la pagina scende quanto basta
    if (window.matchMedia("(max-width: 1023px)").matches) return;
    window.setTimeout(() => {
      const manca = (pannello.current?.getBoundingClientRect().bottom ?? 0) + 16 - window.innerHeight;
      if (manca > 0) window.scrollBy({ top: manca, behavior: calma() ? "auto" : "smooth" });
    }, 60);
  };

  /* ---------------------------------------------------------------- passaggi */

  const inQuadro = () => {
    const p = pannello.current;
    if (!p) return;
    const { top: cima, bottom: fondo } = p.getBoundingClientRect();
    if (cima < 60 || (fondo > window.innerHeight && cima > 90)) window.scrollBy({ top: cima - 84, behavior: calma() ? "auto" : "smooth" });
  };

  const continua = () => {
    if (!giorno || !oraScelta) return;
    // Da dove parte la trasformazione: il quadrato giallo diventa il riepilogo, il calendario si stringe lì dentro
    if (!calma() && calendario.current)
      partenza.current = {
        cella: griglia.current?.querySelector("[data-scelto]")?.getBoundingClientRect(),
        calendario: calendario.current.getBoundingClientRect(),
        copia: calendario.current.cloneNode(true) as HTMLElement,
      };
    spostaFuoco.current = true;
    setGuasto("");
    setFissato({ giorno, ora: oraScelta });
    setPasso("chi");
    if (pagina === "landing") track("inizio_prenotazione", { tipo: "videocall" });
  };

  /** Indietro o avanti fra i passi già visti, dalle linguette in alto. Quello che hai scelto resta. */
  const vai = (dove: "cosa" | "quando") => {
    if (dove === "quando" && passo === "chi") return cambia();
    spostaFuoco.current = true;
    setGuasto("");
    if (passo === "cosa") track("esigenze_scelte", { scelte: esigenze.join(",") || "nessuna" });
    setPasso(dove);
  };

  const cambia = () => {
    spostaFuoco.current = true;
    setGuasto("");
    if (giorno) {
      setScelto(giorno);
      setMeseAperto(meseDi(giorno));
    }
    setVerso("");
    setPasso("quando");
  };

  useLayoutEffect(() => {
    if (spostaFuoco.current) {
      spostaFuoco.current = false;
      titolo.current?.focus({ preventScroll: true });
      inQuadro();
    }
    const da = partenza.current;
    const box = riepilogo.current;
    const p = pannello.current;
    partenza.current = null;
    if (passo !== "chi" || !da?.calendario || !box || !p) return;
    const a = box.getBoundingClientRect();
    const verso = (r: DOMRect) => `translate(${r.left - a.left}px, ${r.top - a.top}px) scale(${r.width / a.width}, ${r.height / a.height})`;
    const tempo = { duration: 450, easing: "cubic-bezier(.3,.8,.2,1)" };
    box.querySelector(".pr-fondo")?.animate([{ transform: verso(da.cella ?? da.calendario) }, { transform: "none" }], tempo);
    if (!da.copia) return;
    const q = p.getBoundingClientRect();
    const c = da.calendario;
    const copia = da.copia;
    copia.setAttribute("aria-hidden", "true");
    copia.inert = true;
    copia.classList.add("pr-copia");
    copia.style.cssText = `left:${c.left - q.left}px;top:${c.top - q.top}px;width:${c.width}px;height:${c.height}px`;
    p.append(copia);
    const via = copia.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: `translate(${a.left - c.left}px, ${a.top - c.top}px) scale(${a.width / c.width}, ${a.height / c.height})`, opacity: 0 },
      ],
      { ...tempo, fill: "forwards" },
    );
    const togli = () => copia.remove();
    via.finished.then(togli, togli);
    return togli;
  }, [passo]);

  /* ---------------------------------------------------------------- invio */

  const scrivi = (campo: Campo, v: string) => {
    setDati((d) => ({ ...d, [campo]: v }));
    if (errori[campo] && !CONTROLLI[campo](v)) setErrori((e) => ({ ...e, [campo]: undefined }));
  };

  const manda = async (e?: FormEvent) => {
    e?.preventDefault();
    if (bloccato.current || !giorno || !oraScelta) return;
    const sbagliati = Object.fromEntries((Object.keys(CONTROLLI) as Campo[]).map((k) => [k, CONTROLLI[k](dati[k])]).filter(([, v]) => v)) as Partial<Dati>;
    setErrori(sbagliati);
    const primo = (["nome", "telefono", "attivita"] as const).find((k) => sbagliati[k]);
    if (primo) return document.getElementById(`${uid}-${primo}`)?.focus();

    bloccato.current = true;
    setInvio(true);
    setGuasto("");
    const esito = await invia({
      tipo: "videocall",
      nome: dati.nome.trim(),
      telefono: dati.telefono.trim(),
      attivita: dati.attivita.trim(),
      giorno,
      ora: oraScelta,
      mezzo,
      esigenze,
      pagina,
      nota,
      sito_web: trappola,
    });
    if (esito.ok) {
      track("prenotazione_inviata", { posizione: pagina });
      if (pagina === "landing") {
        // La landing ha la sua pagina di conferma, dove si contano le conversioni degli annunci
        track("prenotazione_completata", { tipo: "videocall" });
        return vaiAllaConferma();
      }
      track("videochiamata_prenotata", { mezzo });
      track("form_submit", { tipo: "videochiamata" });
      bloccato.current = false;
      setInvio(false);
      spostaFuoco.current = true;
      return setPasso("fatto");
    }
    bloccato.current = false;
    setInvio(false);
    track("prenotazione_errore", { motivo: esito.motivo });
    if (esito.motivo === "occupato" || esito.campi?.quando) {
      // L'orario è saltato: si torna al calendario con gli orari nuovi. Quello che hai scritto resta.
      setAvviso(esito.messaggio === "Controlla i dati." ? esito.campi!.quando : esito.messaggio);
      if (esito.motivo === "occupato") setPresi((v) => new Set([...v, `${giorno}|${oraScelta}`]));
      setOra("");
      setMeseAperto(null);
      void leggiOrari();
      spostaFuoco.current = true;
      return setPasso("quando");
    }
    if (esito.campi) setErrori(esito.campi as Partial<Dati>);
    setGuasto(esito.messaggio);
  };

  const messaggioWhatsapp = g
    ? `Ciao Apex, sono ${dati.nome.trim() || "..."}${dati.attivita.trim() ? ` di ${dati.attivita.trim()}` : ""}. ${passo === "fatto" ? "Ho prenotato" : "Vorrei prenotare"} la videochiamata di ${g.lungo} alle ${oraScelta}, ${fraseMezzo}.${esigenze.length ? ` Mi interessa: ${testoEsigenze(esigenze)}.` : ""}`
    : "";
  const linkWhatsapp = `${site.whatsappUrl}?text=${encodeURIComponent(messaggioWhatsapp)}`;

  /* ---------------------------------------------------------------- pezzi */

  const campo = (nome: Campo, etichetta: string, altro: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div className="pr-campo">
      <label htmlFor={`${uid}-${nome}`}>{etichetta}</label>
      <input
        id={`${uid}-${nome}`}
        name={nome}
        value={dati[nome]}
        onChange={(e) => scrivi(nome, e.target.value)}
        required
        aria-invalid={errori[nome] ? true : undefined}
        aria-describedby={errori[nome] ? `${uid}-${nome}-errore` : undefined}
        {...altro}
      />
      {errori[nome] && (
        <p id={`${uid}-${nome}-errore`} className="pr-errore">
          {errori[nome]}
        </p>
      )}
    </div>
  );

  const fascia = (nome: string, lista: string[], da: number) =>
    lista.length > 0 && (
      <div role="group" aria-label={nome}>
        <p className="pr-fascia">{nome}</p>
        <div className="pr-orari">
          {lista.map((o, i) => (
            <button key={o} type="button" aria-pressed={oraScelta === o} onClick={() => scegliOra(o)} className="pr-ora" style={{ "--i": da + i } as CSSProperties}>
              {o}
            </button>
          ))}
        </div>
      </div>
    );

  const mattina = disponibili.filter((o) => Number(o.split(":")[0]) < 13);
  const pomeriggio = disponibili.filter((o) => Number(o.split(":")[0]) >= 13);

  /* ---------------------------------------------------------------- pagina */

  return (
    <div ref={pannello} className="pr" data-passo={passo} data-prenota>
      <noscript>
        <SenzaScript giorni={riserva} pagina={pagina} />
      </noscript>

      {pagina === "home" && passo !== "fatto" && (
        <ol className="pr-passi" aria-label="Passaggi della prenotazione">
          {PASSI.map((x, i) => {
            const ora = PASSI.findIndex((y) => y.id === passo);
            const dentro = (
              <>
                <span className="pr-passo-n">{i + 1}</span> {x.nome}
              </>
            );
            return (
              <li key={x.id} data-stato={i === ora ? "ora" : i < ora ? "fatto" : undefined}>
                {i < ora ? (
                  <button type="button" onClick={() => vai(x.id as "cosa" | "quando")}>
                    {dentro}
                  </button>
                ) : (
                  <span aria-current={i === ora ? "step" : undefined}>{dentro}</span>
                )}
              </li>
            );
          })}
        </ol>
      )}

      {passo === "cosa" && (
        <div className="pr-cosa">
          <fieldset>
            <legend>
              <h3 ref={titolo} tabIndex={-1} className="pr-mese">
                Di cosa hai bisogno?
              </h3>
              <span>Scegli anche più cose insieme.</span>
            </legend>
            <div className="pr-scelte">
              {bisogni.map((x) => (
                <label key={x.id} data-cosa={x.id}>
                  <input type="checkbox" checked={esigenze.includes(x.id)} onChange={(e) => segnaBisogno(x.id, e.target.checked)} />
                  <span className="pr-scelta">
                    <IconaEsigenza id={x.id} />
                    <span className="pr-spunta" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 26 26">
                        <path d="M4 13.5 10.5 20 22 6.500" fill="none" stroke="currentColor" strokeWidth="5" />
                      </svg>
                    </span>
                    <span className="pr-scelta-nome">
                      {x.testo}
                      {x.sotto && <small>{x.sotto}</small>}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="pr-barra" data-pronta="true">
            <p className="pr-frase" aria-live="polite">
              {esigenze.length ? `${esigenze.length === 1 ? "Una scelta" : `${esigenze.length} scelte`}` : "Gratis, 20 minuti"}
            </p>
            <button type="button" onClick={() => vai("quando")} className="pr-tasto">
              Scegli il giorno
            </button>
          </div>
        </div>
      )}

      {passo === "quando" && (
        <div className="pr-quando">
          {avviso && (
            <p role="alert" className="pr-avviso">
              {avviso}
            </p>
          )}
          <div ref={calendario} className="pr-calendario">
            <div className="pr-testa">
              <h3 ref={titolo} tabIndex={-1} className="pr-mese">
                <span className="sr-only">Scegli il giorno: </span>
                {nomeMese(mese)}
              </h3>
              <div className="pr-frecce">
                <button type="button" onClick={() => cambiaMese(-1)} aria-disabled={mese <= primoMese} aria-label="Mese precedente">
                  <Freccia verso="sx" />
                </button>
                <button type="button" onClick={() => cambiaMese(1)} aria-disabled={mese >= ultimoMese} aria-label="Mese successivo">
                  <Freccia verso="dx" />
                </button>
              </div>
            </div>
            <div className="pr-tabella" role="grid" aria-label={`Giorni di ${nomeMese(mese)}`} onKeyDown={tasti}>
              <div role="row" className="pr-nomi">
                {GIORNI_SETTIMANA.map((n) => (
                  <span key={n} role="columnheader" aria-label={n}>
                    {n.slice(0, 3)}
                  </span>
                ))}
              </div>
              <div className="pr-finestra" role="presentation">
                <div ref={uscita} className="pr-uscita" aria-hidden="true" inert />
                <div
                  ref={griglia}
                  key={mese}
                  role="rowgroup"
                  className={`pr-settimane ${verso ? `pr-entra-${verso}` : ""}`}
                  style={{ "--righe": righe.length } as CSSProperties}
                >
                  {giorno && meseDi(giorno) === mese && (
                    <span
                      className="pr-quadrato"
                      aria-hidden="true"
                      style={{ "--r": righe.findIndex((r) => r.includes(giorno)), "--c": righe.find((r) => r.includes(giorno))!.indexOf(giorno) } as CSSProperties}
                    />
                  )}
                  {righe.map((r, n) => (
                    <div role="row" key={n} className="pr-riga">
                      {r.map((id, c) => {
                        if (!id) return <span key={c} role="gridcell" />;
                        const d = giornoDa(id)!;
                        const nome = `${d.completo}${id === oggi ? ", oggi" : ""}`;
                        return (
                          <span key={c} role="gridcell" aria-selected={id === giorno}>
                            {insieme.has(id) ? (
                              <button
                                type="button"
                                data-g={id}
                                data-scelto={id === giorno || undefined}
                                tabIndex={id === conTab ? 0 : -1}
                                onClick={() => scegliGiorno(id)}
                                aria-label={nome}
                                aria-pressed={id === giorno}
                                className="pr-giorno"
                              >
                                {d.numero}
                              </button>
                            ) : (
                              <span className="pr-giorno" data-chiuso data-oggi={id === oggi || undefined}>
                                <span aria-hidden="true">{d.numero}</span>
                                <span className="sr-only">{nome}, non prenotabile</span>
                              </span>
                            )}
                          </span>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div ref={zonaOrari} className="pr-lato">
            <div className="pr-blocco" aria-busy={orari === "cerco"} data-orari={orari}>
              <h4 className="pr-titoletto" aria-live="polite">
                {g ? maiuscola(g.lungo) : "Nessun giorno libero"}
              </h4>
              <div key={giorno} className="pr-elenco">
                {fascia("Mattina", mattina, 0)}
                {fascia("Pomeriggio", pomeriggio, mattina.length)}
              </div>
              {disponibili.length > 0 && disponibili.length < ORARI_VIDEOCALL.length && orari === "pronti" && <p className="pr-nota">Vedi solo gli orari ancora liberi.</p>}
              {orari === "senza" && <p className="pr-nota">In questo momento non riusciamo a controllare gli orari già presi. Scegline uno: te lo confermiamo noi.</p>}
            </div>
            <fieldset className="pr-mezzi">
              <legend className="pr-titoletto">Come preferisci sentirci</legend>
              {MEZZI.map((m) => (
                <label key={m.id}>
                  <input type="radio" name={`${uid}-mezzo`} value={m.id} checked={mezzo === m.id} onChange={() => setMezzo(m.id)} />
                  <span>{m.testo}</span>
                </label>
              ))}
            </fieldset>
          </div>

          <div className="pr-barra" data-pronta={Boolean(oraScelta)}>
            <p className="pr-frase">
              <span className="sr-only" aria-live="polite">
                {g && oraScelta ? `${maiuscola(g.lungo)} alle ${oraScelta}, ${fraseMezzo}` : ""}
              </span>
              {g && oraScelta ? (
                <span aria-hidden="true">
                  {maiuscola(g.lungo.split(" ")[0])} <Scatta testo={g.numero} /> {g.lungo.split(" ")[2]} alle <Scatta testo={oraScelta} />, {fraseMezzo}
                </span>
              ) : (
                "Scegli un orario per continuare."
              )}
            </p>
            {oraScelta && (
              <button type="button" onClick={continua} className="pr-tasto">
                Continua
              </button>
            )}
          </div>
        </div>
      )}

      {passo === "chi" && g && (
        <div className="pr-chi">
          <form onSubmit={manda} noValidate className="pr-modulo" onFocus={() => {
              if (iniziati.current) return;
              iniziati.current = true;
              track("dati_iniziati");
            }}>
            <h3 ref={titolo} tabIndex={-1} className="pr-mese">
              Chi sei
            </h3>
            <div className="pr-campi">
              {campo("nome", "Nome", { autoComplete: "given-name", maxLength: 80 })}
              {campo("telefono", "Telefono", { type: "tel", inputMode: "tel", autoComplete: "tel", maxLength: 30 })}
              {campo("attivita", "Nome della tua attività", { autoComplete: "organization", maxLength: 120 })}
            </div>
            {pagina === "landing" && (
              <fieldset className="pr-esigenze">
                <legend>
                  Di cosa hai bisogno? <span>Facoltativo, anche più di una risposta</span>
                </legend>
                <div>
                  {bisogni.map((x) => (
                    <label key={x.id}>
                      <input
                        type="checkbox"
                        checked={esigenze.includes(x.id)}
                        onChange={(e) => segnaBisogno(x.id, e.target.checked)}
                      />
                      <span>{x.testo}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            {/* Campo per i robot: chi usa il sito non lo vede e non lo raggiunge */}
            <div className="pr-miele" aria-hidden="true">
              <label>
                Sito web (lascia vuoto)
                <input name="sito_web" tabIndex={-1} autoComplete="off" value={trappola} onChange={(e) => setTrappola(e.target.value)} />
              </label>
            </div>
            <p className="pr-nota">
              Usiamo i dati solo per risponderti. Leggi l&apos;
              <Link href="/privacy">informativa sulla privacy</Link>.
            </p>
            {guasto && (
              <div role="alert" className="pr-guasto">
                <p>{guasto}</p>
                <div>
                  <button type="submit" className="pr-secondo">
                    Riprova
                  </button>
                  <a href={linkWhatsapp} target="_blank" rel="noopener noreferrer" className="pr-secondo" data-track="click_whatsapp" data-track-posizione="prenotazione-errore">
                    <WhatsAppIcon /> Scrivici su WhatsApp
                  </a>
                </div>
              </div>
            )}
            <button type="submit" className="pr-tasto pr-invia" aria-disabled={invio || undefined} data-invio={invio || undefined}>
              {invio ? "Invio in corso" : "Prenota la videochiamata"}
            </button>
            <p className="pr-promessa">Ti confermiamo l&apos;orario entro 24 ore. Nessun impegno.</p>
          </form>

          <div ref={riepilogo} className="pr-riepilogo">
            <span className="pr-fondo" aria-hidden="true" />
            <div className="pr-dentro">
              <p className="sr-only">Hai scelto: {g.completo}</p>
              <p className="pr-data" aria-hidden="true">
                <span>{g.lungo.split(" ")[0]}</span>{" "}
                <span className="pr-numero">
                  <Scatta testo={g.numero} />
                </span>{" "}
                <span>{g.lungo.split(" ")[2]}</span>
              </p>
              <p className="pr-alle">
                <span className="sr-only">alle {oraScelta}</span>
                <span aria-hidden="true">
                  alle <Scatta testo={oraScelta} />
                </span>
              </p>
              <p className="pr-come">{maiuscola(fraseMezzo)}, 20 minuti</p>
              {pagina === "home" && esigenze.length > 0 && <p className="pr-per">Parliamo di: {testoEsigenze(esigenze)}</p>}
              <button type="button" onClick={cambia} className="pr-cambia">
                Cambia<span className="sr-only"> giorno, orario o modo di sentirci</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {passo === "fatto" && g && (
        <div className="pr-fatto">
          <p className="pr-ok">
            <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
              <path d="M5 13.5 10.5 19 21 7.5" fill="none" stroke="currentColor" strokeWidth="3.4" />
            </svg>
            Richiesta ricevuta
          </p>
          <h3 ref={titolo} tabIndex={-1}>
            <span className="tratto">{g.lungo}</span> <span className="tratto tratto-2">alle {oraScelta}</span>
          </h3>
          <p className="pr-poi">Ti confermiamo l&apos;orario entro 24 ore.</p>
          <div className="pr-azioni">
            <a href={`/pacchetto-2027/calendario.ics?g=${giorno}&o=${oraScelta}`} className="pr-tasto" download="videochiamata-apex-media.ics">
              Aggiungi al calendario
            </a>
            <a href={linkWhatsapp} target="_blank" rel="noopener noreferrer" className="pr-secondo" data-track="click_whatsapp" data-track-posizione="prenotazione-confermata">
              <WhatsAppIcon /> Scrivici su WhatsApp
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
