"use client";

import { motion, useReducedMotion } from "framer-motion";
import { TIMBRI_PER_PREMIO } from "@/lib/timbri";

/** Il timbro: inchiostro nero, un po' storto, con la O al centro. */
function Timbro({ k }: { k: number }) {
  const rot = ((k * 47) % 40) - 20;
  return (
    <svg viewBox="-30 -30 60 60" className="h-full w-full" aria-hidden="true" style={{ rotate: `${rot}deg` }}>
      <circle r="26" fill="none" stroke="#141414" strokeWidth="3.5" />
      <circle r="20" fill="#141414" />
      <text y="4.6" textAnchor="middle" fontSize="13" fontFamily="var(--font-titolo)" fontWeight="800" fontStyle="italic" fill="#FFCB1F">
        TONDO
      </text>
    </svg>
  );
}

export function Tessera({ timbri, premi, animati = 0, nome }: { timbri: number; premi: number; animati?: number; nome?: string }) {
  const ridotto = useReducedMotion();
  const primoNuovo = timbri - animati;
  return (
    <div
      className="relative rounded-[4px] bg-[var(--color-carta)] p-5 md:p-7"
      role="img"
      aria-label={`Tessera fedeltà: ${timbri} timbri su ${TIMBRI_PER_PREMIO}${premi ? `, ${premi} ${premi === 1 ? "pizza gratis" : "pizze gratis"} da usare` : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="titolo text-[2rem] md:text-[2.6rem]">Tessera Tondo</p>
          <p className="text-[0.9rem] text-[var(--color-nero-2)]">{nome ? `di ${nome}` : "Ogni pizza, un timbro"}</p>
        </div>
        <span className="prezzo flex-none rounded-[4px] bg-[var(--color-nero)] px-2.5 py-1.5 text-[1.05rem] text-[var(--color-giallo)]">
          {timbri}/{TIMBRI_PER_PREMIO}
        </span>
      </div>
      <ol className="mt-5 grid grid-cols-5 gap-2.5 md:gap-4">
        {Array.from({ length: TIMBRI_PER_PREMIO }, (_, i) => {
          const pieno = i < timbri;
          const nuovo = pieno && i >= primoNuovo;
          const ultimo = i === TIMBRI_PER_PREMIO - 1;
          return (
            <li
              key={i}
              className={`relative grid aspect-square place-items-center rounded-full ${ultimo ? "bg-[var(--color-giallo)] shadow-[inset_0_0_0_2px_var(--color-nero)]" : "shadow-[inset_0_0_0_1.5px_rgb(20_20_20/0.3)]"}`}
            >
              {!pieno && (
                <span className={`text-center leading-none ${ultimo ? "font-[family-name:var(--font-titolo)] text-[0.82rem] font-extrabold uppercase italic md:text-[1.15rem]" : "prezzo text-[0.95rem] text-[var(--color-nero-2)]"}`}>
                  {ultimo ? (
                    <>
                      Pizza
                      <br />
                      gratis
                    </>
                  ) : (
                    i + 1
                  )}
                </span>
              )}
              {pieno && (
                <motion.span
                  className="absolute inset-[-4%]"
                  initial={nuovo && !ridotto ? { scale: 2.6, opacity: 0, rotate: -25 } : false}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  transition={{ delay: nuovo ? 0.35 + (i - primoNuovo) * 0.45 : 0, type: "spring", stiffness: 700, damping: 18, mass: 0.6 }}
                >
                  <Timbro k={i} />
                </motion.span>
              )}
            </li>
          );
        })}
      </ol>
      {premi > 0 && (
        <p className="mt-5 rounded-[4px] bg-[var(--color-nero)] px-4 py-2.5 font-bold text-[var(--color-giallo)]">
          {premi === 1 ? "Hai una pizza gratis da usare" : `Hai ${premi} pizze gratis da usare`}
        </p>
      )}
    </div>
  );
}
