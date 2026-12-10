"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MODULO, PACCHETTO_CONSIGLIATO } from "@/lib/offerta";
import { traccia } from "@/lib/traccia";
import { Freccia } from "./Prenota";

type Dati = { tipo: string; attivita: string; pacchetto: string; nome: string; whatsapp: string; email: string; sito: string };
const VUOTO: Dati = { tipo: "", attivita: "", pacchetto: PACCHETTO_CONSIGLIATO, nome: "", whatsapp: "", email: "", sito: "" };
const PASSI = ["Cosa ti serve?", "Che attività hai?", "Quale pacchetto?", "Come ti contatto?"];

export default function ModuloPrenota() {
  const router = useRouter();
  const [aperto, setAperto] = useState(false);
  const [passo, setPasso] = useState(0);
  const [dati, setDati] = useState<Dati>(VUOTO);
  const [origine, setOrigine] = useState("");
  const [invio, setInvio] = useState(false);
  const [errore, setErrore] = useState("");
  const dialogo = useRef<HTMLDivElement>(null);
  const prima = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const apri = (e: Event) => {
      const d = (e as CustomEvent<{ origine: string; pacchetto?: string }>).detail;
      prima.current = document.activeElement as HTMLElement;
      setOrigine(d.origine);
      setDati((x) => ({ ...x, pacchetto: d.pacchetto || x.pacchetto || PACCHETTO_CONSIGLIATO }));
      setPasso(0);
      setErrore("");
      setAperto(true);
      traccia("AperturaModulo", { origine: d.origine, pacchetto: d.pacchetto });
      traccia("PassoModulo", { passo: 1 });
    };
    window.addEventListener("nolo-prenota", apri);
    return () => window.removeEventListener("nolo-prenota", apri);
  }, []);

  // Blocca lo scorrimento sotto e porta il focus dentro; Esc chiude
  useEffect(() => {
    if (!aperto) return;
    const html = document.documentElement;
    const prima_ = html.style.overflow;
    html.style.overflow = "hidden";
    document.body.dataset.modulo = "1";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAperto(false);
    window.addEventListener("keydown", esc);
    return () => {
      html.style.overflow = prima_;
      delete document.body.dataset.modulo;
      window.removeEventListener("keydown", esc);
      prima.current?.focus?.();
    };
  }, [aperto]);

  useEffect(() => {
    if (!aperto) return;
    const t = setTimeout(() => {
      const el = dialogo.current?.querySelector<HTMLElement>("[data-primo]") ?? dialogo.current?.querySelector<HTMLElement>("button, input");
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

  function avanti() {
    if (passo === 0 && !dati.tipo) return setErrore("Scegli una risposta");
    if (passo === 1 && dati.attivita.trim().length < 2) return setErrore("Scrivi in due parole che attività hai");
    if (passo === 2 && !dati.pacchetto) return setErrore("Scegli un pacchetto");
    vai(passo + 1);
  }

  async function invia(e: React.FormEvent) {
    e.preventDefault();
    if (passo < 3) return avanti();
    if (dati.nome.trim().length < 2) return setErrore("Scrivi il tuo nome");
    if (dati.whatsapp.replace(/\D/g, "").length < 8) return setErrore("Controlla il numero WhatsApp");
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
          idEvento,
          modo: document.documentElement.dataset.pagamento || "rate",
          pagina: location.pathname + location.search,
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.errore || "Qualcosa non va. Riprova.");
      traccia("Lead", { pacchetto: dati.pacchetto, id: idEvento });
      const q = new URLSearchParams({ n: dati.nome.trim().split(" ")[0], p: dati.pacchetto });
      setAperto(false);
      setDati(VUOTO);
      router.push(`/grazie?${q}`);
    } catch (err) {
      setErrore(err instanceof Error ? err.message : "Qualcosa non va. Riprova.");
    } finally {
      setInvio(false);
    }
  }

  if (!aperto) return null;

  const scelta = (k: "tipo" | "pacchetto", id: string, avanza = true) => {
    imposta(k, id);
    if (avanza) setTimeout(() => vai(passo + 1), 160);
  };

  return (
    <div
      ref={dialogo}
      role="dialog"
      aria-modal="true"
      aria-labelledby="prenota-titolo"
      className="fixed inset-0 z-[95] flex flex-col bg-notte/[0.97] backdrop-blur-md"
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
        <button
          type="button"
          onClick={() => setAperto(false)}
          className="grid h-11 w-11 place-items-center rounded-full border border-white/15"
          aria-label="Chiudi"
        >
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <form onSubmit={invia} className="relative mx-auto flex w-full max-w-[620px] flex-1 flex-col overflow-y-auto px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-8 md:pt-16">
        <p className="etichetta sinistra">Prenota il tuo sito</p>
        <h2 id="prenota-titolo" className="titolo mt-4 text-[clamp(40px,11vw,72px)]">
          {PASSI[passo]}
        </h2>

        <div key={passo} className="mt-8 flex flex-col gap-3 motion-safe:animate-[entra_.4s_cubic-bezier(.22,1,.36,1)]">
          {passo === 0 &&
            MODULO.tipi.map((t, i) => (
              <Opzione key={t.id} attiva={dati.tipo === t.id} onClick={() => scelta("tipo", t.id)} primo={i === 0}>
                {t.t}
              </Opzione>
            ))}

          {passo === 1 && (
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
          )}

          {passo === 2 &&
            MODULO.pacchetti.map((p) => (
              <Opzione
                key={p.id}
                attiva={dati.pacchetto === p.id}
                onClick={() => scelta("pacchetto", p.id)}
                primo={dati.pacchetto === p.id}
                nota={p.d}
                consigliato={p.id === PACCHETTO_CONSIGLIATO}
              >
                {p.t}
              </Opzione>
            ))}

          {passo === 3 && (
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
              <Campo etichetta="Email (facoltativa)" tipo="email" valore={dati.email} cambia={(v) => imposta("email", v)} auto="email" />
              {/* esca per i bot */}
              <input
                tabIndex={-1}
                aria-hidden="true"
                autoComplete="off"
                className="absolute left-[-9999px] h-0 w-0"
                value={dati.sito}
                onChange={(e) => imposta("sito", e.target.value)}
              />
              <p className="text-[14px] leading-relaxed text-cenere">
                Ti scrivo su WhatsApp per fissare la chiamata di 15 minuti. Niente pagamenti adesso. Inviando accetti la{" "}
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
          {(passo === 1 || passo === 3) && (
            <button type="submit" disabled={invio} className="btn btn-rosso w-full disabled:opacity-60">
              <Freccia />
              {passo === 3 ? (invio ? "Invio..." : "Prenota la chiamata") : "Avanti"}
            </button>
          )}
          {(passo === 0 || passo === 2) && (
            <button type="button" onClick={avanti} className="btn btn-scuro w-full">
              Avanti <Freccia />
            </button>
          )}
        </div>
      </form>
    </div>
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
          {consigliato && (
            <span className="rounded-full bg-rosso px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.15em]">Furba</span>
          )}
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
