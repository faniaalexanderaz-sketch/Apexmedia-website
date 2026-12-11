"use client";
// Il blocco che chiude la vendita: formato con prezzo aggiornato subito, CTA sempre visibile
// (barra fissa su mobile), fiducia accanto al tasto, soglia di spedizione gratuita, consegna reale.
import { useEffect, useMemo, useRef, useState } from "react";
import type { ProdottoCard } from "@/lib/catalog/card";
import { varianteIngresso } from "@/lib/catalog/card";
import type { Prodotto } from "@/lib/catalog/types";
import { alKg, dataLunga, euro } from "@/lib/format";
import { statoProdotto, testoStagione } from "@/lib/stato";
import { ETICHETTA_CONSERVAZIONE, primaConsegna, subtotale } from "@/lib/spedizione";
import { SPEDIZIONE } from "@/lib/site";
import { useCarrello } from "@/lib/cart/store";
import { articoloDa, traccia } from "@/lib/track";
import { AddToCart } from "../cart/AddToCart";
import { FiduciaCta } from "../layout/TrustBar";
import { LeadForm } from "../forms/LeadForm";
import { IconaConservazione } from "../ui/Icone";
import { StatoBadge } from "./ProductCard";

const GIORNI_PARTENZA = { refrigerato: "dal lunedì al mercoledì", surgelato: "dal lunedì al mercoledì", ambiente: "dal lunedì al venerdì" };

export function ConsegnaReale({ p }: { p: Pick<Prodotto, "conservazione" | "preavvisoGiorni" | "durata"> }) {
  const [data, setData] = useState<string | null>(null);
  useEffect(() => {
    // calcolata nel browser: la pagina è statica, la data deve essere quella di oggi
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data di consegna calcolata sul fuso di Roma al momento della visita
    setData(primaConsegna(p.conservazione, p.preavvisoGiorni));
  }, [p.conservazione, p.preavvisoGiorni]);
  const e = ETICHETTA_CONSERVAZIONE[p.conservazione];
  return (
    <section aria-labelledby="consegna-titolo" className="rounded-2xl border border-filetto bg-velluto/60 p-5">
      <h2 id="consegna-titolo" className="etichetta flex items-center gap-2 text-aurum">
        <IconaConservazione tipo={p.conservazione} className="h-4 w-4" /> Conservazione e consegna · {e.nome}
      </h2>
      <dl className="mt-4 grid gap-3 text-[14px] sm:grid-cols-2">
        <div>
          <dt className="text-fumo">Viaggia</dt>
          <dd>{e.imballo}</dd>
        </div>
        <div>
          <dt className="text-fumo">Giorni di consegna</dt>
          <dd>
            Parte {GIORNI_PARTENZA[p.conservazione]}, arriva in 24/48 h{p.conservazione !== "ambiente" ? ", mai nel weekend" : ""}
            {p.preavvisoGiorni ? `. Su prenotazione: ${p.preavvisoGiorni} giorni di preavviso` : ""}
          </dd>
        </div>
        <div>
          <dt className="text-fumo">Prima consegna possibile</dt>
          <dd className="text-perla first-letter:uppercase">{data ? dataLunga(data) : "—"}</dd>
        </div>
        <div>
          <dt className="text-fumo">Durata una volta ricevuto</dt>
          <dd>
            {p.durata.chiuso}
            {p.durata.aperto ? `. Aperto: ${p.durata.aperto}` : ""}
          </dd>
        </div>
      </dl>
    </section>
  );
}

export function BuyBox({ p, card }: { p: Prodotto; card: ProdottoCard }) {
  const [vid, setVid] = useState(varianteIngresso(card).id);
  const [qta, setQta] = useState(1);
  const [barra, setBarra] = useState(false);
  const [richiesta, setRichiesta] = useState(false);
  const cta = useRef<HTMLDivElement>(null);
  const { righe } = useCarrello();
  const v = p.varianti.find((x) => x.id === vid) ?? p.varianti[0];
  const stato = useMemo(() => statoProdotto(p, v), [p, v]);
  const kg = p.tipo ? null : alKg(v.prezzo, v.grammi);
  const nelCarrello = subtotale(righe);
  const manca = Math.max(0, SPEDIZIONE.sogliaGratuita - nelCarrello - v.prezzo * qta);
  const servizio = p.tipo === "servizio";
  const concierge = stato.id === "allocazione";
  const fuoriStagione = stato.id === "fuori-stagione";

  useEffect(() => {
    traccia("view_item", { articoli: [articoloDa({ ...p, variante: v.label, prezzo: v.prezzo })] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.slug]);

  // barra fissa su mobile quando il tasto principale esce dallo schermo
  useEffect(() => {
    const el = cta.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setBarra(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 1023px)").matches;
    if (mobile && barra) document.documentElement.setAttribute("data-barra", "");
    else document.documentElement.removeAttribute("data-barra");
    return () => document.documentElement.removeAttribute("data-barra");
  }, [barra]);

  const cardVariante = { ...card, stato };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <StatoBadge stato={stato} />
        {p.stagione ? <span className="text-[12px] text-fumo">Di stagione {testoStagione(p.stagione)}</span> : null}
      </div>

      {/* prezzo */}
      <div className="mt-6" aria-live="polite">
        {servizio ? (
          <p className="text-[15px] text-fumo">
            A partire da <span className="font-display text-5xl text-avorio">{euro(p.prezzoDa ?? v.prezzo)}</span>
          </p>
        ) : concierge ? (
          <p className="text-[15px] text-fumo">
            {p.quotazioneKg ? (
              <>
                Quotazione indicativa <span className="font-display text-4xl text-avorio">{euro(p.quotazioneKg)}/kg</span>
                <span className="mt-1 block text-[13px]">Prezzo definitivo alla quotazione del giorno, confermato dal Concierge.</span>
              </>
            ) : (
              "Su allocazione: prezzo e lotto confermati dal Concierge."
            )}
          </p>
        ) : (
          <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="font-display text-5xl leading-none tabular-nums md:text-6xl">{euro(v.prezzo * qta)}</span>
            {kg ? <span className="text-[15px] text-fumo tabular-nums">{kg}</span> : null}
            <span className="text-[12px] text-cenere">IVA inclusa</span>
          </p>
        )}
      </div>

      {/* formato */}
      {!servizio && p.varianti.length > 1 ? (
        <fieldset className="mt-7">
          <legend className="etichetta mb-3 text-fumo">Formato</legend>
          <div className="flex flex-wrap gap-2">
            {p.varianti.map((x) => {
              const esaurito = x.stock <= 0;
              return (
                <label
                  key={x.id}
                  className={`relative flex min-h-12 cursor-pointer flex-col justify-center rounded-xl border px-4 py-2 text-left transition-colors ${
                    x.id === vid ? "border-aurum bg-aurum/10" : "border-avorio/15 hover:border-avorio/40"
                  } ${esaurito ? "opacity-40" : ""}`}
                >
                  <input type="radio" name="formato" value={x.id} checked={x.id === vid} disabled={esaurito} onChange={() => setVid(x.id)} className="sr-only" />
                  <span className="text-[15px] font-medium">{x.label}</span>
                  {!concierge ? <span className="text-[12px] text-fumo tabular-nums">{euro(x.prezzo)}</span> : null}
                </label>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      {/* azione */}
      <div ref={cta} className="mt-7">
        {servizio || concierge ? (
          richiesta ? (
            <div className="rounded-2xl border border-filetto bg-velluto p-5">
              <LeadForm tipo="concierge" interesse={`${p.nome}${concierge ? ` · ${v.label}` : ""}`} />
            </div>
          ) : (
            <button type="button" onClick={() => setRichiesta(true)} className="cta cta-oro cta-piena" data-magnetico="0.12">
              {servizio ? "Richiedi data e preventivo" : "Richiedi al Concierge"}
            </button>
          )
        ) : fuoriStagione ? (
          <div className="rounded-2xl border border-filetto bg-velluto p-5">
            <p className="mb-4 text-[15px]">Fuori stagione. Torna {p.stagione ? testoStagione(p.stagione) : ""}: entra in Le Cercle e ti avvisiamo per primo.</p>
            <LeadForm tipo="cercle" />
          </div>
        ) : (
          <div className="flex gap-3">
            <div className="flex items-center rounded-full border border-avorio/15">
              <button type="button" className="grid h-[52px] w-11 place-items-center text-xl" onClick={() => setQta((q) => Math.max(1, q - 1))} aria-label="Diminuisci la quantità">
                −
              </button>
              <span className="w-7 text-center tabular-nums" aria-live="polite" aria-label={`Quantità ${qta}`}>
                {qta}
              </span>
              <button type="button" className="grid h-[52px] w-11 place-items-center text-xl" onClick={() => setQta((q) => Math.min(Math.max(1, v.stock), q + 1))} aria-label="Aumenta la quantità">
                +
              </button>
            </div>
            <AddToCart prodotto={cardVariante} variante={v} qta={qta} className="flex-1" />
          </div>
        )}
        <FiduciaCta className="mt-4" />
        {!servizio && !concierge ? (
          <p className="mt-3 text-[13px] text-avorio/80">
            {manca > 0 ? (
              <>
                Spedizione refrigerata gratuita da {euro(SPEDIZIONE.sogliaGratuita)}: <span className="text-perla">ti mancano {euro(manca)}</span>
              </>
            ) : (
              <span className="text-perla">Con questo acquisto la spedizione refrigerata è gratuita.</span>
            )}
          </p>
        ) : null}
      </div>

      <div className="mt-8">
        <ConsegnaReale p={p} />
      </div>

      {/* barra fissa su mobile, nella zona del pollice */}
      {!servizio && !concierge && !fuoriStagione ? (
        <div
          className={`fixed inset-x-0 bottom-0 z-[46] border-t border-filetto bg-noir/95 px-4 pt-3 backdrop-blur-md transition-transform duration-500 lg:hidden ${barra ? "translate-y-0" : "translate-y-full"}`}
          style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
          inert={!barra}
        >
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-lg leading-tight">{p.nome}</p>
              <p className="text-[12px] text-fumo tabular-nums">
                {v.label} · <span className="text-avorio">{euro(v.prezzo * qta)}</span>
              </p>
            </div>
            <AddToCart prodotto={cardVariante} variante={v} qta={qta} etichetta="Aggiungi" className="min-h-12 px-6" />
          </div>
        </div>
      ) : null}
    </div>
  );
}
