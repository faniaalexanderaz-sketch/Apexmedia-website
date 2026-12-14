"use client";

import { useSyncExternalStore } from "react";
import { suona } from "@/components/ui/useSound";
import { ProductCard, type TestiCard } from "./ProductCard";
import type { Categoria } from "./data";
import type { ProdottoSito } from "./daContenuti";

/* Il filtro vive nell'indirizzo (?categoria=colori), così si può mandare il link.
   Lo leggiamo dal browser senza ricaricare la pagina; sul server vale "tutti". */
const ascoltatori = new Set<() => void>();
function iscriviti(avvisa: () => void) {
  ascoltatori.add(avvisa);
  window.addEventListener("popstate", avvisa);
  return () => {
    ascoltatori.delete(avvisa);
    window.removeEventListener("popstate", avvisa);
  };
}
const leggi = () => new URLSearchParams(window.location.search).get("categoria") ?? "";

function scegli(id: string) {
  const u = new URL(window.location.href);
  if (id) u.searchParams.set("categoria", id);
  else u.searchParams.delete("categoria");
  window.history.replaceState(window.history.state, "", u);
  ascoltatori.forEach((f) => f());
}

export function Catalogo({
  prodotti,
  categorie,
  bozze,
  testi,
}: {
  prodotti: ProdottoSito[];
  testi: TestiCard & { tutti: string };
  categorie: { id: Categoria; filtro: string }[];
  bozze: boolean;
}) {
  const daIndirizzo = useSyncExternalStore(iscriviti, leggi, () => "");
  const attiva = categorie.some((c) => c.id === daIndirizzo) ? (daIndirizzo as Categoria) : "";
  const visibili = attiva ? prodotti.filter((p) => p.categoria === attiva) : prodotti;
  const filtri = [{ id: "", filtro: testi.tutti, n: prodotti.length }, ...categorie.map((c) => ({ ...c, n: prodotti.filter((p) => p.categoria === c.id).length }))];

  return (
    <>
      <div className="filtri">
        <div className="contenitore">
          <div className="filtri-riga" role="group" aria-label="Filtra i prodotti per categoria">
            {filtri.map((f) => (
              <button
                key={f.id || "tutti"}
                type="button"
                className="filtro"
                aria-pressed={attiva === f.id}
                onClick={() => {
                  if (attiva === f.id) return;
                  suona("tick");
                  scegli(f.id);
                }}
              >
                {f.filtro}
                <span className="conta" aria-hidden="true">
                  {f.n}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="contenitore pt-8 md:pt-10">
        <p className="sr-only" role="status" aria-live="polite">
          {visibili.length === 1 ? "1 prodotto" : `${visibili.length} prodotti`}
        </p>
        {/* la chiave cambia con il filtro: le card rientrano con una breve dissolvenza */}
        <div key={attiva || "tutti"} className="prodotti-griglia">
          {visibili.map((p, i) => (
            <ProductCard key={p.slug} prodotto={p} bozze={bozze} indice={i} entra livello={2} testi={testi} />
          ))}
        </div>
      </div>
    </>
  );
}
