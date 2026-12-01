"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Telefono } from "./Dispositivi";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** I tre passi, ognuno raccontato da un telefono con la schermata vera di quel momento. */
export default function Passi() {
  const radice = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-passo-tel]").forEach((el, i) => {
          gsap.fromTo(
            el,
            { rotateY: i % 2 ? -35 : 35, rotateX: 18, y: 120, opacity: 0 },
            {
              rotateY: i % 2 ? -8 : 8,
              rotateX: 0,
              y: 0,
              opacity: 1,
              ease: "power3.out",
              scrollTrigger: { trigger: el, start: "top 92%", end: "top 45%", scrub: 0.7 },
            },
          );
        });
        // la barra delle 48 ore si riempie
        gsap.fromTo(
          "[data-48]",
          { scaleX: 0 },
          { scaleX: 1, ease: "none", scrollTrigger: { trigger: "[data-48]", start: "top 85%", end: "top 40%", scrub: 0.5 } },
        );
        // la notifica scende come su un telefono vero
        gsap.fromTo(
          "[data-notifica]",
          { y: -80, opacity: 0 },
          { y: 0, opacity: 1, ease: "back.out(1.8)", duration: 0.8, scrollTrigger: { trigger: "[data-notifica]", start: "top 75%" } },
        );
      });
    },
    { scope: radice },
  );

  const schermata = "absolute inset-0 flex flex-col bg-[#f6f1e7] px-[8%] pb-[8%] pt-[20%] text-ink";

  return (
    <div ref={radice} className="grid gap-16 md:grid-cols-3 md:gap-8">
      {/* 1. ti abboni */}
      <div className="palco flex flex-col items-center text-center">
        <div data-passo-tel className="tre-d w-[62%] max-w-[250px]">
          <Telefono>
            <div className={schermata}>
              <p className="text-[4.5cqw] font-semibold text-grafite">Il tuo piano</p>
              <p className="titolo mt-[3cqw] text-[12cqw]">Growth</p>
              <p className="text-[5cqw]">290 € al mese</p>
              <div className="mt-[6cqw] space-y-[3cqw] text-[4.6cqw]">
                {["6 video al mese", "Tutti i formati", "Revisioni illimitate"].map((x) => (
                  <p key={x} className="flex items-center gap-[2.5cqw]">
                    <span className="grid h-[5cqw] w-[5cqw] place-items-center rounded-full bg-ink text-[3cqw] text-lime">✓</span>
                    {x}
                  </p>
                ))}
              </div>
              <span className="mt-auto rounded-full bg-ink py-[4cqw] text-center text-[5cqw] font-bold text-panna">Paga e inizia</span>
            </div>
          </Telefono>
        </div>
        <p data-entra="sinistra" className="mt-10 text-[15px] font-semibold text-lime">01 · 1 minuto</p>
        <p data-entra="lettere" data-ritardo="0.1" className="titolo mt-3 text-[34px]">Ti abboni</p>
        <p data-entra="sfuma" data-ritardo="0.3" className="mt-3 max-w-[32ch] text-fumo">Scegli il piano o parti dalla Prova a 49 €. Paghi con carta, niente contratti.</p>
      </div>

      {/* 2. mandi la richiesta */}
      <div className="palco flex flex-col items-center text-center md:mt-24">
        <div data-passo-tel className="tre-d w-[62%] max-w-[250px]">
          <Telefono>
            <div className={schermata}>
              <p className="text-[4.5cqw] font-semibold text-grafite">Nuova richiesta</p>
              {[
                ["Obiettivo", "Vendere un'offerta"],
                ["Stile", "Prodotto in scena"],
                ["Testo", "-25% fino a domenica"],
                ["Logo", "logo.png ✓"],
              ].map(([k, v]) => (
                <div key={k} className="mt-[4cqw] rounded-[3cqw] bg-white px-[4cqw] py-[3cqw] text-left shadow-sm">
                  <p className="text-[3.6cqw] text-grafite">{k}</p>
                  <p className="text-[4.6cqw] font-semibold">{v}</p>
                </div>
              ))}
              <div className="mt-auto">
                <p className="mb-[2cqw] flex justify-between text-[3.8cqw] font-semibold">
                  <span>Consegna</span>
                  <span>48 h</span>
                </p>
                <div className="h-[1.6cqw] overflow-hidden rounded-full bg-ink/10">
                  <div data-48 className="h-full origin-left rounded-full bg-ink" />
                </div>
              </div>
            </div>
          </Telefono>
        </div>
        <p data-entra="macchina" className="mt-10 text-[15px] font-semibold text-lime">02 · 2 minuti</p>
        <p data-entra="parole" data-ritardo="0.1" className="titolo mt-3 text-[34px]">Mandi la richiesta</p>
        <p data-entra="blur" data-ritardo="0.3" className="mt-3 max-w-[32ch] text-fumo">Obiettivo, stile, testo dell&apos;offerta, link e logo. Un modulo e basta.</p>
      </div>

      {/* 3. ricevi il video */}
      <div className="palco flex flex-col items-center text-center md:mt-48">
        <div data-passo-tel className="tre-d w-[62%] max-w-[250px]">
          <Telefono slug="prezzo-ancora" titolo="Il video consegnato">
            <div data-notifica className="absolute inset-x-[5%] top-[17%] z-[4] rounded-[5cqw] bg-panna/92 px-[5cqw] py-[3.5cqw] text-left text-ink shadow-lg backdrop-blur">
              <p className="flex items-center gap-[2cqw] text-[3.6cqw] font-semibold text-grafite">
                <span className="grid h-[5cqw] w-[5cqw] place-items-center rounded-[1.2cqw] bg-ink text-[3cqw] font-bold text-lime">Y</span>
                YBD Studio · adesso
              </p>
              <p className="mt-[1.5cqw] text-[4.6cqw] font-bold">Il tuo video è pronto</p>
              <p className="text-[4cqw]">Guardalo e scaricalo dalla tua area.</p>
            </div>
          </Telefono>
        </div>
        <p data-entra="destra" className="mt-10 text-[15px] font-semibold text-lime">03 · 48 ore</p>
        <p data-entra="righe" data-ritardo="0.1" className="titolo mt-3 text-[34px]">Ricevi il video</p>
        <p data-entra="parole-blur" data-ritardo="0.3" className="mt-3 max-w-[32ch] text-fumo">Lo scarichi dalla tua area. Vuoi cambiare qualcosa? Le revisioni sono illimitate.</p>
      </div>
    </div>
  );
}
