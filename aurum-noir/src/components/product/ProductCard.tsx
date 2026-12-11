"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import type { ProdottoCard } from "@/lib/catalog/card";
import { varianteIngresso } from "@/lib/catalog/card";
import { alKg, euro } from "@/lib/format";
import { urlProdotto } from "@/lib/url";
import { ETICHETTA_CONSERVAZIONE } from "@/lib/spedizione";
import { ProductRender } from "./ProductRender";
import { Tilt3D } from "../motion/Tilt3D";
import { AddToCart } from "../cart/AddToCart";
import { voloVersoScheda } from "../motion/transizione";
import { IconaConservazione } from "../ui/Icone";

export function StatoBadge({ stato }: { stato: { id: string; label: string } }) {
  return (
    <span className="stato" data-stato={stato.id}>
      {stato.label}
    </span>
  );
}

export function ProductCard({ p, priorita = false, mostraProduttore = true }: { p: ProdottoCard; priorita?: boolean; mostraProduttore?: boolean }) {
  const router = useRouter();
  const media = useRef<HTMLDivElement>(null);
  const v = varianteIngresso(p);
  const href = urlProdotto(p);
  const kg = p.tipo ? null : alKg(v.prezzo, v.grammi);
  const nascondiPrezzo = p.stato.id === "allocazione";

  function apri(e: React.MouseEvent<HTMLAnchorElement>) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    voloVersoScheda(p.slug, media.current!, href, router);
  }

  return (
    <Tilt3D className="h-full rounded-2xl" gradi={6}>
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-avorio/[0.07] bg-velluto transition-colors duration-500 hover:border-aurum/35">
      <div className={`relative overflow-hidden bg-noir ${p.visual.foto ? "aspect-[4/5]" : "aspect-square"}`} data-cursore="Scopri">
        <div ref={media} className={`absolute ${p.visual.foto ? "inset-0" : "inset-[6%]"} transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]`}>
          {p.immagine ? (
            <Image src={p.immagine.url} alt={p.immagine.alt} fill sizes="(min-width:1024px) 25vw, (min-width:640px) 45vw, 90vw" className="object-contain" priority={priorita} />
          ) : (
            <ProductRender visual={p.visual} etichetta={p.visual.kind === "tin" ? p.nome : undefined} className="h-full w-full" titolo={p.nome} sizes="(min-width:1024px) 25vw, (min-width:640px) 45vw, 90vw" prima={priorita} />
          )}
        </div>
        <div className="absolute inset-x-4 top-4 flex items-center justify-between">
          <StatoBadge stato={p.stato} />
          <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.14em] text-fumo uppercase" title={ETICHETTA_CONSERVAZIONE[p.conservazione].nome}>
            <IconaConservazione tipo={p.conservazione} className="h-4 w-4 text-aurum" />
            <span className="sr-only sm:not-sr-only">{ETICHETTA_CONSERVAZIONE[p.conservazione].temperatura}</span>
          </span>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="font-display text-[27px] leading-[1.02] font-semibold tracking-[-0.02em]">
            <a href={href} onClick={apri} className="after:absolute after:inset-0 after:content-['']">
              {p.nome}
            </a>
          </h3>
          <p className="mt-1.5 text-[13px] leading-snug text-fumo">
            {mostraProduttore && p.produttore ? `${p.produttore} · ` : ""}
            {p.origine}
          </p>
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-filetto pt-4">
          {p.tipo === "servizio" ? (
            <p className="text-[15px]">
              da <span className="text-lg font-semibold">{euro(p.prezzoDa ?? v.prezzo)}</span>
            </p>
          ) : nascondiPrezzo ? (
            <p className="text-[13px] tracking-[0.14em] text-aurum uppercase">Richiesta al Concierge</p>
          ) : (
            <p className="leading-tight">
              <span className="block text-[12px] text-fumo">{v.label}</span>
              <span className="text-lg font-semibold tabular-nums">{euro(v.prezzo)}</span>
              {kg ? <span className="ml-2 text-[12px] text-fumo tabular-nums">{kg}</span> : null}
            </p>
          )}
          {p.stato.ordinabile && !nascondiPrezzo ? <AddToCart prodotto={p} variante={v} stile="tondo" /> : null}
        </div>
      </div>
    </article>
    </Tilt3D>
  );
}
