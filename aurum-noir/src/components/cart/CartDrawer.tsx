"use client";
import { useEffect, useMemo, useRef, useLayoutEffect } from "react";
import { carrello, contaPezzi, useCarrello, type RigaCarrello } from "@/lib/cart/store";
import { dividiSpedizioni, ETICHETTA_CONSERVAZIONE, subtotale } from "@/lib/spedizione";
import { euro } from "@/lib/format";
import type { ProdottoCard } from "@/lib/catalog/card";
import { varianteIngresso } from "@/lib/catalog/card";
import { t } from "@/i18n";
import { ProductRender } from "../product/ProductRender";
import { Link } from "../motion/TransitionLink";
import { scrollFermo } from "../motion/Movimento";
import { FreeShippingBar } from "./FreeShippingBar";
import { AddToCart } from "./AddToCart";
import { IconaChiudi, IconaConservazione, IconaLucchetto, IconaProvenienza } from "../ui/Icone";
import { gsap, riduciMovimento } from "@/lib/gsap";

/** Una sola proposta: l'accessorio che completa ciò che è già nel carrello. */
function sceltaUpsell(righe: RigaCarrello[], proposte: ProdottoCard[]): ProdottoCard | undefined {
  const ha = (s: string) => righe.some((r) => r.slug === s);
  const trova = (s: string) => proposte.find((p) => p.slug === s);
  const caviale = righe.some((r) => r.categoria === "caviale" || ["il-rito", "noir-absolu"].includes(r.slug));
  const prosciutto = righe.some((r) => r.slug.startsWith("jamon-") && r.grammi > 5000) || ha("paleta-iberica");
  if (caviale && !ha("cucchiaini-madreperla") && !ha("il-rito") && !ha("noir-absolu")) return trova("cucchiaini-madreperla");
  if (caviale && !ha("coppa-ghiaccio")) return trova("coppa-ghiaccio");
  if (prosciutto && !ha("jamonero")) return trova("jamonero");
  if (righe.some((r) => r.categoria === "iberico") && !ha("coltello-jamon")) return trova("coltello-jamon");
  if (righe.some((r) => r.categoria === "tartufo") && !ha("burro-tartufo")) return trova("burro-tartufo");
  return undefined;
}

export function CartDrawer({ proposte }: { proposte: ProdottoCard[] }) {
  const { righe, aperto } = useCarrello();
  const pannello = useRef<HTMLDivElement>(null);
  const chiudi = useRef<HTMLButtonElement>(null);
  const tot = subtotale(righe);
  const spedizioni = useMemo(() => dividiSpedizioni(righe), [righe]);
  const costo = spedizioni.reduce((s, x) => s + x.costo, 0);
  const upsell = sceltaUpsell(righe, proposte);

  // all'avvio la classe CSS tiene il pannello fuori schermo (niente lampo prima di React);
  // poi lo spostamento passa a GSAP, che usa transform: le due cose non vanno sommate
  useLayoutEffect(() => {
    const p = pannello.current;
    if (!p) return;
    p.style.translate = "none";
    gsap.set(p, { xPercent: 105 });
  }, []);

  useEffect(() => {
    const p = pannello.current;
    if (!p) return;
    const ridotto = riduciMovimento();
    if (aperto) {
      scrollFermo(true);
      document.documentElement.style.overflow = "hidden";
      gsap.to(p, { xPercent: 0, duration: ridotto ? 0.01 : 0.7, ease: "expo.out" });
      setTimeout(() => chiudi.current?.focus(), 50);
      const tasto = (e: KeyboardEvent) => {
        if (e.key === "Escape") carrello.chiudi();
        if (e.key === "Tab") {
          const f = p.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input, select");
          if (!f.length) return;
          const primo = f[0], ultimo = f[f.length - 1];
          if (e.shiftKey && document.activeElement === primo) {
            e.preventDefault();
            ultimo.focus();
          } else if (!e.shiftKey && document.activeElement === ultimo) {
            e.preventDefault();
            primo.focus();
          }
        }
      };
      window.addEventListener("keydown", tasto);
      return () => window.removeEventListener("keydown", tasto);
    }
    scrollFermo(false);
    document.documentElement.style.overflow = "";
    gsap.to(p, { xPercent: 105, duration: ridotto ? 0.01 : 0.55, ease: "expo.inOut" });
  }, [aperto]);

  return (
    <>
      <div
        aria-hidden="true"
        onClick={() => carrello.chiudi()}
        className={`fixed inset-0 z-[70] bg-black/60 backdrop-blur-[2px] transition-opacity duration-500 ${aperto ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <div
        ref={pannello}
        role="dialog"
        aria-modal="true"
        aria-label={t.carrello.titolo}
        aria-hidden={!aperto}
        inert={!aperto}
        data-lenis-prevent
        className="fixed top-0 right-0 bottom-0 z-[75] flex w-full translate-x-[105%] flex-col border-l border-filetto bg-velluto sm:w-[440px]"
      >
        <div className="flex items-center justify-between px-6 pt-6 pb-4">
          <h2 className="titolo text-[30px]">
            {t.carrello.titolo} <span className="font-sans text-sm text-fumo">({contaPezzi(righe)})</span>
          </h2>
          <button ref={chiudi} type="button" onClick={() => carrello.chiudi()} className="grid h-11 w-11 place-items-center rounded-full border border-avorio/15 hover:border-perla" aria-label="Chiudi il carrello">
            <IconaChiudi className="h-4 w-4" />
          </button>
        </div>

        {righe.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-6 px-8 text-center">
            <p className="titolo text-3xl text-avorio/80">{t.carrello.vuoto}</p>
            <Link href="/boutique/caviale" className="cta cta-oro" onClick={() => carrello.chiudi()}>
              {t.carrello.vuotoCta}
            </Link>
          </div>
        ) : (
          <>
            <div className="px-6 pb-4">
              <FreeShippingBar totale={tot} />
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain px-6">
              {spedizioni.map((s) => (
                <section key={s.conservazione} className="border-t border-filetto py-4">
                  <h3 className="etichetta mb-3 flex items-center gap-2 text-fumo">
                    <IconaConservazione tipo={s.conservazione} className="h-4 w-4 text-aurum" />
                    Spedizione {ETICHETTA_CONSERVAZIONE[s.conservazione].nome.toLowerCase()} · {ETICHETTA_CONSERVAZIONE[s.conservazione].temperatura}
                  </h3>
                  <ul className="space-y-4">
                    {s.righe.map((r) => (
                      <li key={r.key} className="flex gap-4">
                        <div className="h-[72px] w-[72px] shrink-0 overflow-hidden rounded-lg bg-noir">
                          <ProductRender visual={r.visual} className="h-full w-full" sizes="72px" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex justify-between gap-3">
                            <p className="truncate font-display text-[19px] leading-tight">{r.nome}</p>
                            <p className="shrink-0 text-sm tabular-nums">{euro(r.prezzo * r.qta)}</p>
                          </div>
                          <p className="text-[13px] text-fumo">{r.variante}</p>
                          <div className="mt-2 flex items-center gap-3">
                            <div className="flex items-center rounded-full border border-avorio/15">
                              <button type="button" className="grid h-9 w-9 place-items-center text-lg" onClick={() => carrello.quantita(r.key, r.qta - 1)} aria-label={`Togli un pezzo di ${r.nome}`}>
                                −
                              </button>
                              <span className="w-6 text-center text-sm tabular-nums" aria-live="polite">
                                {r.qta}
                              </span>
                              <button type="button" className="grid h-9 w-9 place-items-center text-lg" onClick={() => carrello.quantita(r.key, r.qta + 1)} aria-label={`Aggiungi un pezzo di ${r.nome}`}>
                                +
                              </button>
                            </div>
                            <button type="button" onClick={() => carrello.rimuovi(r.key)} className="text-xs tracking-[0.14em] text-fumo uppercase underline-offset-4 hover:text-perla hover:underline">
                              {t.carrello.rimuovi}
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}

              {upsell ? (
                <section className="mb-4 rounded-xl border border-filetto bg-noir/60 p-4">
                  <p className="etichetta mb-3 text-aurum">{t.carrello.upsell}</p>
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                      <ProductRender visual={upsell.visual} className="h-full w-full" sizes="64px" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-lg leading-tight">{upsell.nome}</p>
                      <p className="text-[13px] text-fumo">
                        {upsell.sottotitolo} · <span className="text-avorio">{euro(varianteIngresso(upsell).prezzo)}</span>
                      </p>
                    </div>
                    <AddToCart prodotto={upsell} variante={varianteIngresso(upsell)} stile="tondo" />
                  </div>
                </section>
              ) : null}
            </div>

            <div className="border-t border-filetto px-6 pt-4 pb-sicuro">
              <dl className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-fumo">{t.carrello.subtotale}</dt>
                  <dd className="tabular-nums">{euro(tot)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-fumo">
                    {t.carrello.spedizione} · {t.carrello.spedizioni(spedizioni.length)}
                  </dt>
                  <dd className="tabular-nums">{costo === 0 ? t.carrello.gratis : euro(costo)}</dd>
                </div>
                <div className="flex justify-between pt-2 text-base">
                  <dt>{t.carrello.totale}</dt>
                  <dd className="font-semibold tabular-nums">{euro(tot + costo)}</dd>
                </div>
              </dl>
              <Link href="/checkout" className="cta cta-oro cta-piena mt-4" onClick={() => carrello.chiudi()} data-magnetico="0.1">
                {t.carrello.cta}
              </Link>
              <p className="mt-3 flex items-center justify-center gap-4 text-[12px] text-fumo">
                <span className="inline-flex items-center gap-1.5">
                  <IconaLucchetto className="h-3.5 w-3.5 text-aurum" /> Pagamento sicuro
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <IconaProvenienza className="h-3.5 w-3.5 text-aurum" /> Catena del freddo 0–4 °C
                </span>
              </p>
            </div>
          </>
        )}
      </div>
    </>
  );
}
