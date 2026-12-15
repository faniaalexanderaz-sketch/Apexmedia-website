"use client";

import { motion, useReducedMotion } from "framer-motion";
import { TIMBRI_PER_PREMIO } from "@/lib/timbri";

/** Il timbro: inchiostro pomodoro, un po' storto, con la O-pizza al centro. */
function Timbro({ k }: { k: number }) {
  const rot = ((k * 47) % 40) - 20;
  return (
    <svg viewBox="-30 -30 60 60" className="h-full w-full" aria-hidden="true" style={{ rotate: `${rot}deg` }}>
      <circle r="26" fill="none" stroke="#E5482F" strokeWidth="4" strokeDasharray="5 2.2" />
      <circle r="19" fill="#E5482F" />
      <circle r="11" fill="#FFF6E9" />
      <circle r="7.5" fill="#E5482F" />
      <circle cx="-2.5" cy="-2" r="1.8" fill="#FFF6E9" />
      <circle cx="3" cy="2" r="1.5" fill="#FFF6E9" />
      <text y="-21.5" textAnchor="middle" fontSize="5" fontFamily="var(--f-unbounded)" fontWeight="800" fill="#FFF6E9" letterSpacing=".5">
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
      className="relative rounded-[30px] border-[3px] border-[var(--color-nero)] bg-[var(--color-crema)] p-5 shadow-[0_10px_0_rgb(26_26_26/0.25)] md:p-7"
      role="img"
      aria-label={`Tessera fedeltà: ${timbri} timbri su ${TIMBRI_PER_PREMIO}${premi ? `, ${premi} ${premi === 1 ? "pizza gratis" : "pizze gratis"} da usare` : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="titolo text-[1.6rem] md:text-[2rem]">Tessera Tondo</p>
          <p className="text-[0.9rem] text-[var(--color-nero-2)]">{nome ? `di ${nome}` : "Ogni pizza, un timbro"}</p>
        </div>
        <span className="adesivo h-[70px] w-[70px] flex-none bg-[var(--color-pistacchio)] text-[0.7rem]" style={{ ["--r" as string]: "10deg" }}>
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
              className={`relative grid aspect-square place-items-center rounded-full border-[2.5px] border-dashed ${ultimo ? "border-[var(--color-oltremare)] bg-[#E4E7FA]" : "border-[var(--color-cartone-scuro)] bg-white"}`}
            >
              {!pieno && (
                <span className={`text-center font-[family-name:var(--font-titolo)] leading-none font-bold ${ultimo ? "text-[0.6rem] text-[var(--color-oltremare)] md:text-[0.72rem]" : "text-[0.9rem] text-[var(--color-cartone-scuro)]"}`}>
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
        <p className="mt-5 rounded-full bg-[var(--color-oltremare)] px-4 py-2.5 text-center font-semibold text-[var(--color-crema)]">
          {premi === 1 ? "Hai una pizza gratis da usare" : `Hai ${premi} pizze gratis da usare`}
        </p>
      )}
    </div>
  );
}
