"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ANTICIPO, MODULO, PACCHETTO_CONSIGLIATO, RATE, euro, pacchetto } from "@/lib/offerta";
import { traccia } from "@/lib/traccia";
import { Freccia, type DettaglioPrenota } from "./Prenota";

type Dati = { tipo: string; attivita: string; pacchetto: string; nome: string; whatsapp: string; email: string; sito: string };
const VUOTO: Dati = { tipo: "", attivita: "", pacchetto: PACCHETTO_CONSIGLIATO, nome: "", whatsapp: "", email: "", sito: "" };
const PASSI = MODULO.passi;
const ULTIMO = PASSI.length - 1;

const vibra = () => {
  try {
    navigator.vibrate?.(12);
  } catch {}
};

export default function ModuloPrenota() {
  const router = useRouter();
  const [aperto, setAperto] = useState(false);
  const [passo, setPasso] = useState(0);
  const [dati, setDati] = useState<Dati>(VUOTO);
  const [origine, setOrigine] = useState("");
  const [scelte, setScelte] = useState("");
  const [invio, setInvio] = useState(false);
  const [errore, setErrore] = useState("");
  const dialogo = useRef<HTMLDivElement>(null);
  const prima = useRef<HTMLElement | null>(null);
  const parziale = useRef<{ id: number; chiave: string; numero: string } | null>(null);
  const inviato = useRef(false);
  const passoRef = useRef(0);
  useEffect(() => {
    passoRef.current = passo;
  }, [passo]);

  useEffect(() => {
    const apri = (e: Event) => {
      const d = (e as CustomEvent<DettaglioPrenota>).detail;
      prima.current = document.activeElement as HTMLElement;
      setOrigine(d.origine);
      setScelte(d.scelte ?? "");
      setDati((x) => ({
        ...x,
        pacchetto: d.pacchetto || x.pacchetto || PACCHETTO_CONSIGLIATO,
        tipo: d.tipo || x.tipo,
      }));
      setPasso(0);
      setErrore("");
      inviato.current = false;
      setAperto(true);
      traccia("AperturaModulo", { origine: d.origine, pacchetto: d.pacchetto });
      traccia("PassoModulo", { passo: 1 });
    };
    window.addEventListener("nolo-prenota", apri);
    return () => window.removeEventListener("nolo-prenota", apri);
  }, []);

  function chiudi() {
    if (!inviato.current) traccia("AbbandonoModulo", { passo: passoRef.current + 1, origine });
    setAperto(false);
  }

  // Blocca lo scorrimento sotto e porta il focus dentro; Esc chiude
  useEffect(() => {
    if (!aperto) return;
    const html = document.documentElement;
    const prima_ = html.style.overflow;
    html.style.overflow = "hidden";
    document.body.dataset.modulo = "1";
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") chiudi();
    };
    window.addEventListener("keydown", esc);
    return () => {
      html.style.overflow = prima_;
      delete document.body.dataset.modulo;
      window.removeEventListener("keydown", esc);
      prima.current?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aperto]);

  useEffect(() => {
    if (!aperto) return;
    const t = setTimeout(() => {
      const el = dialogo.current?.querySelector<HTMLElement>("[data-primo]") ?? dialogo.current?.querySelector<HTMLElement>("form button, form input");
      el?.focus({ preventScroll: true });
    }, 60);
    return () => clearTimeout(t);
  }, [aperto, passo]);

  function vai(n: number) {
    setErrore("");
    setPasso(n);
    traccia("PassoModulo", { passo: n + 1 });
  }

  const imposta = (k: keyof Dati, v: string) => setDati((x) => ({ ...x, [k]: v }));
  const modo = () => document.documentElement.dataset.pagamento || "rate";

  /** Passo 1 fatto: salva subito nome e WhatsApp (stato "parziale"). Non blocca: se fallisce, l'invio finale salva tutto. */
  function salvaParziale() {
    const numero = dati.whatsapp.trim();
    if (parziale.current?.numero === numero || dati.sito) return;
    fetch("/api/richiesta", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        fase: "parziale",
        nome: dati.nome,
        whatsapp: numero,
        tipo: dati.tipo,
        pacchetto: dati.pacchetto,
        scelte,
        origine,
        modo: modo(),
        pagina: location.pathname + location.search,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j?.id && j?.chiave) parziale.current = { id: j.id, chiave: j.chiave, numero };
      })
      .catch(() => {});
  }

  function avanti() {
    if (passo === 0) {
      if (dati.nome.trim().length < 2) return setErrore("Scrivi il tuo nome");
      if (dati.whatsapp.replace(/\D/g, "").length < 8) return setErrore("Controlla il numero WhatsApp");
      salvaParziale();
    }
    if (passo === 1 && !dati.tipo) return setErrore("Scegli una risposta");
    if (passo === 2 && dati.attivita.trim().length < 2) return setErrore("Scrivi in due parole che attività hai");
    vibra();
    vai(passo + 1);
  }

  async function invia(e: React.FormEvent) {
    e.preventDefault();
    if (passo < ULTIMO) return avanti();
    if (!dati.pacchetto) return setErrore("Scegli un pacchetto");
    vibra();
    setInvio(true);
    setErrore("");
    const idEvento = `lead-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    try {
      const r = await fetch("/api/richiesta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...dati,
          origine,
          scelte,
          idEvento,
          id: parziale.current?.id,
          chiave: parziale.current?.chiave,
          modo: modo(),
          pagina: location.pathname + location.search,
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.errore || "Qualcosa non va. Riprova.");
      inviato.current = true;
      traccia("Lead", { pacchetto: dati.pacchetto, id: idEvento });
      const q = new URLSearchParams({ n: dati.nome.trim().split(" ")[0], p: dati.pacchetto });
      setAperto(false);
      setDati(VUOTO);
      parziale.current = null;
      router.push(`/grazie?${q}`);
    } catch (err) {
      setErrore(err instanceof Error ? err.message : "Qualcosa non va. Riprova.");
    } finally {
      setInvio(false);
    }
  }

  if (!aperto) return null;

  const scegli = (k: "tipo" | "pacchetto", id: string, avanza: boolean) => {
    imposta(k, id);
    if (k === "pacchetto") traccia("PacchettoScelto", { origine: "modulo", pacchetto: id });
    if (avanza) setTimeout(() => vai(passo + 1), 160);
  };

  return (
    <div
      ref={dialogo}
      role="dialog"
      aria-modal="true"
      aria-labelledby="prenota-titolo"
      className="fixed inset-0 z-[95] flex flex-col bg-notte/[0.97] backdrop-blur-md"
      data-lenis-prevent
    >
      <div className="bagliore left-1/2 top-[-160px] h-[420px] w-[520px] -translate-x-1/2 opacity-70" />
      {/* Barra di avanzamento */}
      <div className="relative h-1 w-full bg-white/10" aria-hidden="true">
        <div
          className="h-full bg-rosso shadow-[0_0_14px_#E23B33] transition-[width] duration-500 ease-[cubic-bezier(.22,1,.36,1)]"
          style={{ width: `${((passo + 1) / PASSI.length) * 100}%` }}
        />
      </div>
      <div className="relative flex items-center justify-between px-4 pt-4 md:px-8">
        {passo > 0 ? (
          <button type="button" onClick={() => vai(passo - 1)} className="flex min-h-11 items-center gap-2 text-[15px] text-cenere">
            <Freccia className="rotate-180" /> Indietro
          </button>
        ) : (
          <span />
        )}
        <span className="text-[13px] font-bold tracking-[0.2em] text-cenere">
          {passo + 1} / {PASSI.length}
        </span>
        <button type="button" onClick={chiudi} className="grid h-11 w-11 place-items-center rounded-full border border-white/15" aria-label="Chiudi">
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div className="relative mx-auto flex w-full max-w-[1040px] flex-1 flex-col overflow-y-auto md:grid md:grid-cols-[1fr_320px] md:gap-12 md:px-8">
        {/* Riepilogo: in alto sul telefono, di lato sul computer */}
        <Riepilogo dati={dati} scelte={scelte} className="md:order-2 md:mt-16 md:self-start" />

        <form onSubmit={invia} className="flex w-full flex-1 flex-col px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-5 md:px-0 md:pt-16">
          <p className="etichetta sinistra">Prenota il tuo sito</p>
          <h2 id="prenota-titolo" className="titolo mt-4 text-[clamp(38px,10.5vw,68px)]">
            {PASSI[passo]}
          </h2>

          <div key={passo} className="mt-7 flex flex-col gap-3 motion-safe:animate-[entra_.4s_cubic-bezier(.22,1,.36,1)]">
            {passo === 0 && (
              <>
                <Campo etichetta="Nome" primo valore={dati.nome} cambia={(v) => imposta("nome", v)} auto="given-name" />
                <Campo
                  etichetta="WhatsApp"
                  tipo="tel"
                  valore={dati.whatsapp}
                  cambia={(v) => imposta("whatsapp", v)}
                  auto="tel"
                  segnaposto="333 123 4567"
                />
                {/* esca per i bot */}
                <input
                  tabIndex={-1}
                  aria-hidden="true"
                  autoComplete="off"
                  className="absolute left-[-9999px] h-0 w-0"
                  value={dati.sito}
                  onChange={(e) => imposta("sito", e.target.value)}
                />
              </>
            )}

            {passo === 1 &&
              MODULO.tipi.map((t, i) => (
                <Opzione key={t.id} attiva={dati.tipo === t.id} onClick={() => scegli("tipo", t.id, true)} primo={dati.tipo ? dati.tipo === t.id : i === 0}>
                  {t.t}
                </Opzione>
              ))}

            {passo === 2 && (
              <>
                <label className="block">
                  <span className="text-cenere">Es. parrucchiere, ristorante, studio dentistico, negozio di bici</span>
                  <input
                    data-primo
                    value={dati.attivita}
                    onChange={(e) => imposta("attivita", e.target.value)}
                    maxLength={200}
                    autoComplete="organization"
                    className="campo mt-3"
                    placeholder="La mia attività è..."
                  />
                </label>
                <Campo etichetta="Email (facoltativa)" tipo="email" valore={dati.email} cambia={(v) => imposta("email", v)} auto="email" />
              </>
            )}

            {passo === 3 && (
              <>
                {MODULO.pacchetti.map((p) => (
                  <Opzione
                    key={p.id}
                    attiva={dati.pacchetto === p.id}
                    onClick={() => scegli("pacchetto", p.id, false)}
                    primo={dati.pacchetto === p.id}
                    nota={p.d}
                    consigliato={p.id === PACCHETTO_CONSIGLIATO}
                  >
                    {p.t}
                  </Opzione>
                ))}
                <p className="text-[14px] leading-relaxed text-cenere">
                  Ti scrivo su WhatsApp per fissare la chiamata di 15 minuti. Inviando accetti la{" "}
                  <Link href="/privacy" className="underline" target="_blank">
                    privacy
                  </Link>
                  .
                </p>
              </>
            )}
          </div>

          {errore && (
            <p role="alert" className="mt-4 font-semibold text-rosso">
              {errore}
            </p>
          )}

          <div className="mt-auto pt-8">
            {passo === 1 ? (
              <button type="button" onClick={avanti} className="btn btn-scuro w-full">
                Avanti <Freccia />
              </button>
            ) : (
              <button type="submit" disabled={invio} className="btn btn-rosso w-full disabled:opacity-60">
                <Freccia />
                {passo === ULTIMO ? (invio ? "Invio..." : "Prenota la chiamata") : "Avanti"}
              </button>
            )}
            <p className="mt-3 flex items-center justify-center gap-2 text-center text-[13px] text-cenere">
              <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true" className="flex-none text-rosso">
                <path d="M5 9V6a5 5 0 0 1 10 0v3M4 9h12v9H4z" fill="none" stroke="currentColor" strokeWidth="1.8" />
              </svg>
              {MODULO.rassicura[passo]}
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

function Riepilogo({ dati, scelte, className = "" }: { dati: Dati; scelte: string; className?: string }) {
  const p = pacchetto(dati.pacchetto);
  const tipo = MODULO.tipi.find((t) => t.id === dati.tipo)?.t;
  return (
    <aside className={`mx-4 mt-3 md:mx-0 ${className}`} aria-label="Riepilogo">
      <div className="riquadro-rosso flex items-center justify-between gap-4 !rounded-2xl px-4 py-3 md:block md:!rounded-[28px] md:p-6">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-rosso">{MODULO.riepilogo}</p>
          <p className="mt-0.5 truncate text-[16px] font-bold md:mt-2 md:text-[22px]">{p ? p.nome : MODULO.daScegliere}</p>
          {(scelte || tipo) && <p className="hidden text-[14px] text-cenere md:mt-1 md:block">{scelte || tipo}</p>}
        </div>
        {p && (
          <p className="flex-none text-right md:mt-5 md:border-t md:border-white/10 md:pt-5 md:text-left">
            <span className="titolo largo text-[26px] leading-none md:text-[44px]">{p.rata} €</span>
            <span className="text-[13px] font-bold text-cenere">/mese</span>
            <span className="block text-[12px] text-cenere md:mt-1 md:text-[14px]">
              {euro(ANTICIPO)} oggi · {RATE} mesi
            </span>
          </p>
        )}
      </div>
    </aside>
  );
}

function Opzione({
  children,
  attiva,
  onClick,
  primo,
  nota,
  consigliato,
}: {
  children: React.ReactNode;
  attiva: boolean;
  onClick: () => void;
  primo?: boolean;
  nota?: string;
  consigliato?: boolean;
}) {
  return (
    <button
      type="button"
      data-primo={primo || undefined}
      aria-pressed={attiva}
      onClick={onClick}
      className={`flex min-h-[64px] w-full items-center justify-between gap-4 rounded-2xl border px-5 py-4 text-left transition ${
        attiva ? "border-rosso bg-rosso/10 shadow-[0_0_24px_-6px_rgb(226_59_51/0.6)]" : "border-white/12 bg-white/[0.03]"
      }`}
    >
      <span>
        <span className="flex items-center gap-3 text-[19px] font-bold">
          {children}
          {consigliato && <span className="rounded-full bg-rosso px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.15em]">Furba</span>}
        </span>
        {nota && <span className="mt-1 block text-[14px] text-cenere">{nota}</span>}
      </span>
      <span
        className={`grid h-6 w-6 flex-none place-items-center rounded-full border-2 ${attiva ? "border-rosso bg-rosso" : "border-white/30"}`}
        aria-hidden="true"
      >
        {attiva && <span className="h-2 w-2 rounded-full bg-white" />}
      </span>
    </button>
  );
}

function Campo({
  etichetta,
  valore,
  cambia,
  tipo = "text",
  auto,
  primo,
  segnaposto,
}: {
  etichetta: string;
  valore: string;
  cambia: (v: string) => void;
  tipo?: string;
  auto?: string;
  primo?: boolean;
  segnaposto?: string;
}) {
  return (
    <label className="block">
      <span className="text-[14px] font-bold uppercase tracking-[0.15em] text-cenere">{etichetta}</span>
      <input
        data-primo={primo || undefined}
        type={tipo}
        inputMode={tipo === "tel" ? "tel" : undefined}
        value={valore}
        onChange={(e) => cambia(e.target.value)}
        autoComplete={auto}
        placeholder={segnaposto}
        maxLength={120}
        className="campo mt-2"
      />
    </label>
  );
}
