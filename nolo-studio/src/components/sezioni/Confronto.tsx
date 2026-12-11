"use client";

import { useEffect, useRef } from "react";
import Titolo from "../Titolo";
import { Spunta } from "../Spunta";
import { CONFRONTO } from "@/lib/offerta";

function Valore({ v, nostro = false }: { v: string | boolean; nostro?: boolean }) {
  if (v === true) return <Spunta className={nostro ? "!mt-0 h-6 w-6" : "!mt-0 !text-white/60 !drop-shadow-none"} />;
  if (v === false)
    return (
      <span className="text-white/35" aria-label="No">
        —
      </span>
    );
  return <span className={nostro ? "font-bold text-white" : "text-cenere"}>{v}</span>;
}

/** Confronto: computer = tabella con la colonna Nolo che si illumina riga per riga; telefono = schede da sfogliare, Nolo per ultima. */
export default function Confronto() {
  const ultima = CONFRONTO.colonne.length - 1;
  const tabella = useRef<HTMLTableElement>(null);

  useEffect(() => {
    const t = tabella.current;
    if (!t) return;
    const o = new IntersectionObserver(
      (voci) =>
        voci.forEach((v) => {
          if (v.isIntersecting) {
            v.target.classList.add("accesa");
            o.unobserve(v.target);
          }
        }),
      { rootMargin: "0px 0px -38% 0px" },
    );
    t.querySelectorAll("tbody tr").forEach((r) => o.observe(r));
    return () => o.disconnect();
  }, []);

  return (
    <section id="confronto" className="sezione pigra" aria-labelledby="confronto-t">
      <div className="wrap">
        <div className="flex flex-col items-center text-center">
          <p className="etichetta">Confronto</p>
          <Titolo
            id="confronto-t"
            righe={[{ t: "Stesso sito." }, { t: "Altro modo", larga: true }, { t: "di pagarlo.", rosso: "pagarlo", corsivo: true }]}
            className="mt-5 text-[clamp(44px,11vw,104px)]"
          />
        </div>

        <div className="relative mt-16 hidden md:block" data-sale>
          <table ref={tabella} className="confronto w-full table-fixed border-separate border-spacing-0 text-left">
            <caption className="sr-only">Confronto tra agenzia, freelance, fai-da-te e Nolo Studio</caption>
            <thead>
              <tr>
                <th className="w-[24%]" />
                {CONFRONTO.colonne.map((c, i) => (
                  <th
                    key={c}
                    scope="col"
                    className={`px-5 pb-5 pt-6 text-[14px] font-bold uppercase tracking-[0.15em] ${
                      i === ultima ? "rounded-t-[24px] border-x border-t border-rosso/80 bg-rosso/[0.08] text-rosso shadow-[0_-10px_40px_-10px_rgb(226_59_51/0.5)]" : "text-cenere"
                    }`}
                  >
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CONFRONTO.righe.map((r, ri) => (
                <tr key={r.voce}>
                  <th scope="row" className="border-t border-white/10 py-5 pr-4 text-[17px] font-bold">
                    {r.voce}
                  </th>
                  {r.valori.map((v, i) => (
                    <td
                      key={i}
                      className={`border-t px-5 py-5 text-[16px] ${
                        i === ultima
                          ? `nostra border-x border-rosso/80 border-t-rosso/20 bg-rosso/[0.08] ${ri === CONFRONTO.righe.length - 1 ? "rounded-b-[24px] border-b" : ""}`
                          : "border-white/10"
                      }`}
                    >
                      <Valore v={v} nostro={i === ultima} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Telefono: una scheda per alternativa, Nolo per ultima */}
        <ul className="scorri -mx-4 mt-12 gap-3 px-4 pb-2 md:hidden" aria-label="Le alternative a confronto">
          {CONFRONTO.colonne.map((c, ci) => {
            const nostra = ci === ultima;
            return (
              <li key={c} className={`w-[78vw] max-w-[330px] p-5 ${nostra ? "riquadro-rosso bordo-gira" : "riquadro"}`}>
                <p className={`text-[13px] font-extrabold uppercase tracking-[0.18em] ${nostra ? "text-rosso" : "text-cenere"}`}>{c}</p>
                <dl className="mt-4 flex flex-col divide-y divide-white/8">
                  {CONFRONTO.righe.map((r) => (
                    <div key={r.voce} className="flex items-center justify-between gap-3 py-3">
                      <dt className="text-[14px] font-bold">{r.voce}</dt>
                      <dd className="text-right text-[14px]">
                        <Valore v={r.valori[ci]} nostro={nostra} />
                      </dd>
                    </div>
                  ))}
                </dl>
                {!nostra && <p className="mt-3 text-[12px] font-bold uppercase tracking-[0.15em] text-white/40">Sfoglia →</p>}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
