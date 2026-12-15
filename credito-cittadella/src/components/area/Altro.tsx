"use client";

import Link from "next/link";
import { ArrowSquareOut, CaretRight, SignOut } from "@phosphor-icons/react";
import { useArea, useConto } from "@/lib/area/store";
import { voci } from "./Guscio";

/** Menu "Altro" della tab bar sul telefono. */
export function Altro() {
  const conto = useConto()!;
  const esci = useArea((s) => s.esci);
  const altre = voci(conto.profilo.id).filter((v) => !v.tab);

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="titolo-2">Altro</h1>
      <ul className="foglio mt-6 divide-y divide-pietra">
        {altre.map(({ href, nome, I }) => (
          <li key={href}>
            <Link href={href} className="flex min-h-14 items-center gap-4 px-5 py-4 text-[1.05rem] font-semibold text-notte">
              <I size={24} weight="light" aria-hidden />
              <span className="flex-1">{nome}</span>
              <CaretRight size={18} weight="light" aria-hidden />
            </Link>
          </li>
        ))}
        <li>
          <Link href="/" className="flex min-h-14 items-center gap-4 px-5 py-4 text-[1.05rem] font-semibold text-notte">
            <ArrowSquareOut size={24} weight="light" aria-hidden />
            <span className="flex-1">Torna al sito della filiale</span>
          </Link>
        </li>
      </ul>
      <button
        type="button"
        className="btn btn-secondario mt-6 w-full"
        onClick={() => {
          esci();
        }}
      >
        <SignOut size={20} weight="light" aria-hidden /> Esci dall&apos;area clienti
      </button>
    </div>
  );
}
