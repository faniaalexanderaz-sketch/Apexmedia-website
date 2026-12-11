"use client";
import { useState } from "react";
import { carrello } from "@/lib/cart/store";
import type { ProdottoCard } from "@/lib/catalog/card";
import type { Variante } from "@/lib/catalog/types";
import { gsap, riduciMovimento } from "@/lib/gsap";
import { articoloDa, traccia } from "@/lib/track";
import { euro } from "@/lib/format";
import { t } from "@/i18n";

/** Una perla d'oro vola dal tasto all'icona del carrello. */
function voloPerla(da: HTMLElement): Promise<void> {
  return new Promise((ok) => {
    const dest = document.getElementById("icona-carrello");
    if (!dest || riduciMovimento()) return ok();
    const a = da.getBoundingClientRect();
    const b = dest.getBoundingClientRect();
    const perla = document.createElement("div");
    Object.assign(perla.style, {
      position: "fixed",
      left: `${a.left + a.width / 2 - 8}px`,
      top: `${a.top + a.height / 2 - 8}px`,
      width: "16px",
      height: "16px",
      borderRadius: "50%",
      zIndex: "96",
      pointerEvents: "none",
      background: "radial-gradient(circle at 35% 30%, #fff6dc, #e8d3a0 35%, #8a6d2c)",
      boxShadow: "0 0 18px 4px rgba(201,162,75,.55)",
    });
    document.body.appendChild(perla);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const alto = Math.min(-80, dy - 120);
    gsap
      .timeline({
        onComplete: () => {
          perla.remove();
          gsap.fromTo(dest, { scale: 1.35 }, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.45)" });
          ok();
        },
      })
      .fromTo(perla, { scale: 0.4 }, { scale: 1, duration: 0.18, ease: "back.out(3)" })
      .to(perla, { x: dx, duration: 0.75, ease: "power1.inOut" }, 0.08)
      .to(perla, { y: alto, duration: 0.32, ease: "power2.out" }, 0.08)
      .to(perla, { y: dy, duration: 0.43, ease: "power2.in" }, 0.4)
      .to(perla, { scale: 0.45, duration: 0.3 }, 0.53);
  });
}

export function AddToCart({
  prodotto,
  variante,
  qta = 1,
  stile = "pieno",
  className = "",
  etichetta,
}: {
  prodotto: ProdottoCard;
  variante: Variante;
  qta?: number;
  stile?: "pieno" | "tondo";
  className?: string;
  etichetta?: string;
}) {
  const [fatto, setFatto] = useState(false);
  const ordinabile = prodotto.stato.ordinabile && variante.stock > 0;

  async function aggiungi(e: React.MouseEvent<HTMLButtonElement>) {
    const bottone = e.currentTarget;
    carrello.aggiungi(
      {
        slug: prodotto.slug,
        categoria: prodotto.categoria,
        nome: prodotto.nome,
        variante: variante.label,
        varianteId: variante.id,
        shopifyId: variante.shopifyId,
        grammi: variante.grammi,
        prezzo: variante.prezzo,
        conservazione: prodotto.conservazione,
        preavvisoGiorni: prodotto.preavvisoGiorni,
        visual: prodotto.visual,
        tipo: prodotto.tipo === "accessorio" ? "accessorio" : undefined,
      },
      qta,
    );
    traccia("add_to_cart", { articoli: [articoloDa({ ...prodotto, variante: variante.label, prezzo: variante.prezzo, qta })] });
    setFatto(true);
    setTimeout(() => setFatto(false), 1800);
    await voloPerla(bottone);
    setTimeout(() => carrello.apri(), 120);
  }

  const nomeAccessibile = `${t.carrello.aggiungi} ${prodotto.nome}, ${variante.label}, ${euro(variante.prezzo)}`;

  if (stile === "tondo") {
    return (
      <button
        type="button"
        onClick={aggiungi}
        disabled={!ordinabile}
        aria-label={nomeAccessibile}
        className={`relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-full border border-aurum/60 text-perla transition-colors duration-300 hover:border-perla hover:bg-aurum hover:text-noir disabled:opacity-30 ${className}`}
      >
        {fatto ? (
          <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
            <path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        ) : (
          <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
            <path d="M10 3v14M3 10h14" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        )}
      </button>
    );
  }

  return (
    <button type="button" onClick={aggiungi} disabled={!ordinabile} data-magnetico="0.15" className={`cta cta-oro ${className}`}>
      <span aria-live="polite">{fatto ? t.carrello.aggiunto : (etichetta ?? `${t.carrello.aggiungi} · ${euro(variante.prezzo * qta)}`)}</span>
      <span className="sr-only">
        {" "}
        {prodotto.nome}, {variante.label}
      </span>
    </button>
  );
}
