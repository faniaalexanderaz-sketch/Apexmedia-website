"use client";
// Catalogo con filtri persistenti: si salvano nell'URL (condivisibile) e in localStorage (ritrovati al ritorno).
// Desktop: colonna a sinistra. Mobile: pannello dal basso con il pulsante nella zona del pollice.
import { useEffect, useMemo, useRef, useState } from "react";
import type { ProdottoCard } from "@/lib/catalog/card";
import { varianteIngresso } from "@/lib/catalog/card";
import type { CategoriaId, Conservazione, Occasione } from "@/lib/catalog/types";
import { ETICHETTA_CONSERVAZIONE } from "@/lib/spedizione";
import { ProductCard } from "../product/ProductCard";
import { IconaChiudi, IconaFiltri } from "../ui/Icone";
import { scrollFermo } from "../motion/Movimento";

type Chiave = "categoria" | "origine" | "specie" | "stagionatura" | "formato" | "prezzo" | "occasione" | "conservazione";
type Filtri = Partial<Record<Chiave, string[]>>;
type Ordine = "evidenza" | "prezzo-su" | "prezzo-giu";

const NOMI_CATEGORIA: Record<CategoriaId, string> = {
  caviale: "Caviale",
  iberico: "Ibérico",
  "eccellenze-italiane": "Eccellenze italiane",
  tartufo: "Tartufo",
  "dal-mare": "Dal mare e dal mondo",
  cofanetti: "Cofanetti",
};
const NOMI_OCCASIONE: Record<Occasione, string> = {
  celebrazione: "Celebrazione",
  regalo: "Regalo importante",
  "cena-privata": "Cena privata",
  aziendale: "Aziendale",
  "yacht-eventi": "Yacht ed eventi",
};

function fasciaPrezzo(c: number) {
  return c < 5000 ? "0-50" : c < 15000 ? "50-150" : c < 50000 ? "150-500" : "500+";
}
const NOMI_PREZZO: Record<string, string> = { "0-50": "Fino a 50 €", "50-150": "50–150 €", "150-500": "150–500 €", "500+": "Oltre 500 €" };

function fasciaFormato(g: number) {
  return g <= 0 ? "" : g <= 100 ? "0-100" : g <= 500 ? "100-500" : g <= 2000 ? "500-2000" : "2000+";
}
const NOMI_FORMATO: Record<string, string> = { "0-100": "Fino a 100 g", "100-500": "100–500 g", "500-2000": "500 g – 2 kg", "2000+": "Oltre 2 kg" };

function fasciaStagionatura(m?: number) {
  if (!m) return "";
  return m <= 12 ? "0-12" : m <= 36 ? "13-36" : m <= 72 ? "37-72" : "72+";
}
const NOMI_STAGIONATURA: Record<string, string> = { "0-12": "Fino a 12 mesi", "13-36": "Da 13 a 36 mesi", "37-72": "Da 37 a 72 mesi", "72+": "Oltre 6 anni" };

/** Valori di un prodotto per ogni filtro (un prodotto può avere più valori: occasioni, formati) */
function valori(p: ProdottoCard): Record<Chiave, string[]> {
  return {
    categoria: [p.categoria],
    origine: [p.origine.split(",")[0].trim()],
    specie: p.specie && p.categoria === "caviale" ? [p.specie] : [],
    stagionatura: [fasciaStagionatura(p.stagionaturaMesi)].filter(Boolean),
    formato: [...new Set(p.varianti.map((v) => fasciaFormato(v.grammi)).filter(Boolean))],
    prezzo: [...new Set(p.varianti.map((v) => fasciaPrezzo(v.prezzo)))],
    occasione: p.occasioni,
    conservazione: [p.conservazione],
  };
}

function etichetta(k: Chiave, v: string) {
  switch (k) {
    case "categoria":
      return NOMI_CATEGORIA[v as CategoriaId] ?? v;
    case "occasione":
      return NOMI_OCCASIONE[v as Occasione] ?? v;
    case "prezzo":
      return NOMI_PREZZO[v] ?? v;
    case "formato":
      return NOMI_FORMATO[v] ?? v;
    case "stagionatura":
      return NOMI_STAGIONATURA[v] ?? v;
    case "conservazione":
      return ETICHETTA_CONSERVAZIONE[v as Conservazione]?.nome ?? v;
    default:
      return v;
  }
}

const GRUPPI: { k: Chiave; titolo: string }[] = [
  { k: "categoria", titolo: "Categoria" },
  { k: "occasione", titolo: "Occasione" },
  { k: "prezzo", titolo: "Prezzo" },
  { k: "specie", titolo: "Specie (caviale)" },
  { k: "origine", titolo: "Origine" },
  { k: "stagionatura", titolo: "Stagionatura" },
  { k: "formato", titolo: "Formato o peso" },
  { k: "conservazione", titolo: "Conservazione" },
];

const ORDINE_PREZZO = ["0-50", "50-150", "150-500", "500+"];
const ORDINE_FORMATO = ["0-100", "100-500", "500-2000", "2000+"];
const ORDINE_STAGIONATURA = ["0-12", "13-36", "37-72", "72+"];

function leggiUrl(): { filtri: Filtri; ordine: Ordine } | null {
  const q = new URLSearchParams(location.search);
  const filtri: Filtri = {};
  let c = 0;
  for (const { k } of GRUPPI) {
    const v = q.get(k);
    if (v) {
      filtri[k] = v.split(",");
      c++;
    }
  }
  const ordine = (q.get("ordine") as Ordine) || "evidenza";
  return c || q.get("ordine") ? { filtri, ordine } : null;
}

export function Boutique({ prodotti, categoriaFissa }: { prodotti: ProdottoCard[]; categoriaFissa?: CategoriaId }) {
  const chiaveSalvataggio = `an-filtri-${categoriaFissa ?? "tutti"}`;
  const [filtri, setFiltri] = useState<Filtri>({});
  const [ordine, setOrdine] = useState<Ordine>("evidenza");
  const [pannello, setPannello] = useState(false);
  const pronto = useRef(false);

  // all'apertura: URL, altrimenti l'ultima scelta salvata
  useEffect(() => {
    const daUrl = leggiUrl();
    let iniziale = daUrl;
    if (!iniziale) {
      try {
        iniziale = JSON.parse(localStorage.getItem(chiaveSalvataggio) || "null");
      } catch {}
    }
    if (iniziale) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- ripristino dei filtri da URL/localStorage
      setFiltri(iniziale.filtri ?? {});
      setOrdine(iniziale.ordine ?? "evidenza");
    }
    pronto.current = true;
  }, [chiaveSalvataggio]);

  // ogni cambio: URL + localStorage
  useEffect(() => {
    if (!pronto.current) return;
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(filtri)) if (v?.length) q.set(k, v.join(","));
    if (ordine !== "evidenza") q.set("ordine", ordine);
    const s = q.toString();
    history.replaceState(history.state, "", s ? `?${s}` : location.pathname);
    localStorage.setItem(chiaveSalvataggio, JSON.stringify({ filtri, ordine }));
  }, [filtri, ordine, chiaveSalvataggio]);

  useEffect(() => {
    scrollFermo(pannello);
    document.documentElement.style.overflow = pannello ? "hidden" : "";
  }, [pannello]);

  const indici = useMemo(() => new Map(prodotti.map((p) => [p.slug, valori(p)])), [prodotti]);

  const corrisponde = (p: ProdottoCard, escludi?: Chiave) => {
    const val = indici.get(p.slug)!;
    return GRUPPI.every(({ k }) => {
      if (k === escludi) return true;
      const scelti = filtri[k];
      return !scelti?.length || scelti.some((s) => val[k].includes(s));
    });
  };

  const risultati = useMemo(() => {
    const r = prodotti.filter((p) => corrisponde(p));
    if (ordine === "evidenza") return r;
    const prezzo = (p: ProdottoCard) => varianteIngresso(p).prezzo;
    return [...r].sort((a, b) => (ordine === "prezzo-su" ? prezzo(a) - prezzo(b) : prezzo(b) - prezzo(a)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prodotti, filtri, ordine, indici]);

  // opzioni disponibili con conteggio (calcolato ignorando il gruppo stesso)
  const opzioni = useMemo(() => {
    const out = {} as Record<Chiave, { v: string; n: number }[]>;
    for (const { k } of GRUPPI) {
      const conta = new Map<string, number>();
      for (const p of prodotti) {
        const vals = indici.get(p.slug)![k];
        const ok = corrisponde(p, k);
        for (const v of vals) conta.set(v, (conta.get(v) ?? 0) + (ok ? 1 : 0));
      }
      let lista = [...conta.entries()].map(([v, n]) => ({ v, n }));
      const ord = k === "prezzo" ? ORDINE_PREZZO : k === "formato" ? ORDINE_FORMATO : k === "stagionatura" ? ORDINE_STAGIONATURA : null;
      lista = ord ? lista.sort((a, b) => ord.indexOf(a.v) - ord.indexOf(b.v)) : lista.sort((a, b) => etichetta(k, a.v).localeCompare(etichetta(k, b.v), "it"));
      out[k] = lista;
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prodotti, filtri, indici]);

  const attivi = Object.entries(filtri).flatMap(([k, v]) => (v ?? []).map((x) => ({ k: k as Chiave, v: x })));
  const gruppiVisibili = GRUPPI.filter(({ k }) => !(categoriaFissa && k === "categoria") && opzioni[k].length > 1);

  function cambia(k: Chiave, v: string) {
    setFiltri((f) => {
      const cur = f[k] ?? [];
      const nuovo = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
      return { ...f, [k]: nuovo };
    });
  }

  const elencoFiltri = (
    <div className="space-y-7">
      {gruppiVisibili.map(({ k, titolo }) => (
        <fieldset key={k}>
          <legend className="etichetta mb-3 text-aurum">{titolo}</legend>
          <ul className="space-y-1">
            {opzioni[k].map(({ v, n }) => {
              const sel = filtri[k]?.includes(v) ?? false;
              return (
                <li key={v}>
                  <label className={`flex min-h-10 cursor-pointer items-center gap-3 text-[15px] ${n === 0 && !sel ? "opacity-40" : ""}`}>
                    <input type="checkbox" checked={sel} onChange={() => cambia(k, v)} disabled={n === 0 && !sel} className="peer sr-only" />
                    <span aria-hidden="true" className="grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[4px] border border-avorio/30 peer-checked:border-aurum peer-checked:bg-aurum peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-perla">
                      {sel ? (
                        <svg viewBox="0 0 12 12" className="h-3 w-3 text-noir">
                          <path d="M2 6.5l2.5 2.5L10 3" fill="none" stroke="currentColor" strokeWidth="1.8" />
                        </svg>
                      ) : null}
                    </span>
                    <span className="flex-1">{etichetta(k, v)}</span>
                    <span className="text-[12px] text-fumo tabular-nums">{n}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
      ))}
    </div>
  );

  return (
    <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
      <aside className="hidden lg:block" aria-label="Filtri">
        <div className="sticky top-[calc(var(--header-h)+56px)] max-h-[calc(100vh-var(--header-h)-80px)] overflow-y-auto pr-4 pb-10" data-lenis-prevent>
          {elencoFiltri}
        </div>
      </aside>

      <div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-[14px] text-fumo" aria-live="polite">
            <span className="text-avorio">{risultati.length}</span> {risultati.length === 1 ? "prodotto" : "prodotti"}
          </p>
          <label className="flex items-center gap-3 text-[13px] text-fumo">
            Ordina
            <select value={ordine} onChange={(e) => setOrdine(e.target.value as Ordine)} className="campo min-h-10 w-auto py-1.5 text-[14px]">
              <option value="evidenza">In evidenza</option>
              <option value="prezzo-su">Prezzo crescente</option>
              <option value="prezzo-giu">Prezzo decrescente</option>
            </select>
          </label>
        </div>
        {attivi.length ? (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            {attivi.map(({ k, v }) => (
              <button key={k + v} type="button" onClick={() => cambia(k, v)} className="inline-flex min-h-9 items-center gap-2 rounded-full border border-aurum/40 px-3.5 text-[13px] hover:border-perla">
                {etichetta(k, v)}
                <IconaChiudi className="h-3 w-3" />
                <span className="sr-only">rimuovi filtro</span>
              </button>
            ))}
            <button type="button" onClick={() => setFiltri({})} className="ml-1 text-[12px] tracking-[0.14em] text-fumo uppercase underline underline-offset-4">
              Azzera
            </button>
          </div>
        ) : null}

        {risultati.length ? (
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {risultati.map((p, i) => (
              <li key={p.slug}>
                <ProductCard p={p} priorita={i < 2} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-2xl border border-filetto p-10 text-center">
            <p className="titolo text-3xl">Nessun prodotto con questi filtri.</p>
            <button type="button" onClick={() => setFiltri({})} className="cta cta-linea mt-6">
              Azzera i filtri
            </button>
          </div>
        )}
      </div>

      {/* mobile: pulsante filtri nella zona del pollice + pannello dal basso */}
      <button
        type="button"
        onClick={() => setPannello(true)}
        className="fixed right-4 bottom-4 z-[44] flex h-12 items-center gap-2 rounded-full bg-aurum px-5 text-[12px] font-semibold tracking-[0.18em] text-noir uppercase shadow-xl lg:hidden"
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
        aria-haspopup="dialog"
      >
        <IconaFiltri className="h-5 w-5" />
        Filtri{attivi.length ? ` (${attivi.length})` : ""}
      </button>
      <div className={`fixed inset-0 z-[72] lg:hidden ${pannello ? "" : "pointer-events-none"}`} inert={!pannello}>
        <div className={`absolute inset-0 bg-black/60 transition-opacity duration-500 ${pannello ? "opacity-100" : "opacity-0"}`} onClick={() => setPannello(false)} aria-hidden="true" />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filtri"
          className={`absolute inset-x-0 bottom-0 flex max-h-[86vh] flex-col rounded-t-3xl border-t border-filetto bg-velluto transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] ${pannello ? "translate-y-0" : "translate-y-full"}`}
        >
          <div className="flex items-center justify-between px-6 pt-3 pb-4">
            <span className="absolute top-2 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-avorio/20" aria-hidden="true" />
            <p className="titolo mt-3 text-3xl">Filtri</p>
            <button type="button" onClick={() => setPannello(false)} className="mt-3 grid h-11 w-11 place-items-center rounded-full border border-avorio/15" aria-label="Chiudi i filtri">
              <IconaChiudi className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto overscroll-contain px-6 pb-6" data-lenis-prevent>
            {elencoFiltri}
          </div>
          <div className="flex gap-3 border-t border-filetto px-6 pt-4 pb-sicuro">
            <button type="button" onClick={() => setFiltri({})} className="cta cta-linea flex-1 px-4">
              Azzera
            </button>
            <button type="button" onClick={() => setPannello(false)} className="cta cta-oro flex-[2] px-4">
              Mostra {risultati.length}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
