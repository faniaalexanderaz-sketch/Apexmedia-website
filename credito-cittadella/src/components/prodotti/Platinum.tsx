"use client";

import { useMemo, useRef, useState } from "react";
import { CARTE, PLATINUM } from "@data/prodotti";
import { euro } from "@/lib/mutuo";
import { convienePlatinum } from "@/lib/prestito";
import { movimentoRidotto } from "@/lib/preferenze";
import { Contatore } from "../Contatore";
import { CartaProdotto } from "./CartaProdotto";
import { CampoCursore } from "./Cursore";

const PLAT = CARTE.find((c) => c.id === "platinum")!;

/** La carta che segue il puntatore: si inclina appena, come in mano. */
export function CartaInMano() {
  const ref = useRef<HTMLDivElement>(null);
  const muovi = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse" || movimentoRidotto()) return;
    const b = el.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5;
    const y = (e.clientY - b.top) / b.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 12}deg) rotateZ(-4deg)`;
    el.style.setProperty("--luce", `${50 + x * 60}%`);
  };
  const lascia = () => {
    if (ref.current) ref.current.style.transform = "perspective(900px) rotateZ(-4deg)";
  };
  return (
    <div onPointerMove={muovi} onPointerLeave={lascia} className="mx-auto max-w-[26rem] p-4">
      <div
        ref={ref}
        className="relative rounded-[14px] shadow-[0_30px_60px_-25px_rgba(0,8,20,0.55)] transition-transform duration-300 ease-out"
        style={{ transform: "perspective(900px) rotateZ(-4deg)" }}
      >
        <CartaProdotto c={PLAT} />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[14px] mix-blend-soft-light"
          style={{ background: "linear-gradient(105deg, transparent calc(var(--luce,50%) - 18%), rgba(255,255,255,0.55) var(--luce,50%), transparent calc(var(--luce,50%) + 18%))" }}
        />
      </div>
    </div>
  );
}

/** "Ti conviene?": quanto valgono i vantaggi che useresti davvero, contro il canone. */
export function ConvienePlatinum() {
  const [spesa, setSpesa] = useState(12_000);
  const [viaggi, setViaggi] = useState(3);
  const [estero, setEstero] = useState(2_500);
  const r = convienePlatinum(spesa, viaggi, estero, PLATINUM);
  const fE = useMemo(() => (v: number) => euro(Math.abs(v)), []);
  const conviene = r.saldo >= 0;
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-16">
      <form className="space-y-9" onSubmit={(e) => e.preventDefault()} aria-label="Le tue abitudini">
        <CampoCursore etichetta="Quanto spendi con la carta in un anno" valore={spesa} min={0} max={60_000} passo={500} arrotonda={100} testoValore={euro} onChange={setSpesa} aiuto="spesa, benzina, viaggi, acquisti" />
        <CampoCursore etichetta="Quanti viaggi fai in un anno" valore={viaggi} min={0} max={15} passo={1} arrotonda={1} unita="" testoValore={(v) => `${v} viaggi`} onChange={setViaggi} />
        <CampoCursore etichetta="Quanto spendi in valuta diversa dall'euro" valore={estero} min={0} max={30_000} passo={250} arrotonda={50} testoValore={euro} onChange={setEstero} aiuto="dollari, sterline, franchi…" />
      </form>
      <div className={`rounded-[6px] p-7 md:p-9 ${conviene ? "su-notte bg-notte text-avorio" : "border border-pietra-2 bg-carta text-notte"}`}>
        <p className="occhiello">{conviene ? "Ti conviene: ci guadagni circa" : "Per ora non ti conviene: ci perdi circa"}</p>
        <p className="mt-2 font-serif text-[clamp(2.8rem,5vw,4rem)] leading-none" aria-live="polite" aria-atomic="true">
          <Contatore valore={r.saldo} formato={fE} />
          <span className="ml-2 font-sans text-[1rem]">l&apos;anno</span>
        </p>
        <ul className={`mt-6 space-y-2 border-t pt-5 text-[1rem] ${conviene ? "border-avorio/20" : "border-pietra-2"}`}>
          <li className="flex justify-between gap-4">
            <span className={conviene ? "text-avorio/80" : "text-muto"}>Commissioni sulle valute risparmiate</span>
            <span className="cifre font-semibold">{euro(r.valuta)}</span>
          </li>
          <li className="flex justify-between gap-4">
            <span className={conviene ? "text-avorio/80" : "text-muto"}>Assicurazioni viaggio che non compri</span>
            <span className="cifre font-semibold">{euro(r.assicurazione)}</span>
          </li>
          <li className="flex justify-between gap-4">
            <span className={conviene ? "text-avorio/80" : "text-muto"}>Sale d&apos;attesa (stima prudente)</span>
            <span className="cifre font-semibold">{euro(r.sale)}</span>
          </li>
          <li className={`flex justify-between gap-4 border-t pt-2 ${conviene ? "border-avorio/20" : "border-pietra-2"}`}>
            <span className={conviene ? "text-avorio/80" : "text-muto"}>Canone {r.canone === 0 ? `(gratis sopra ${euro(PLATINUM.sogliaCanoneZero)} di spesa)` : ""}</span>
            <span className="cifre font-semibold">−{euro(r.canone)}</span>
          </li>
        </ul>
        {!conviene && <p className="mt-5 text-[0.95rem] text-muto">Con le tue abitudini basta la Carta di credito Bastione, a 30 € l&apos;anno.</p>}
      </div>
    </div>
  );
}
