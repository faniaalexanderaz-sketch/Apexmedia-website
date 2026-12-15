import type { Esperienza } from "@data/esperienze";
import { CANTINA } from "@data/cantina";
import type { Prenotazione } from "@/lib/store";
import { dataLunga, maiuscola } from "@/lib/date";
import { Monogramma } from "@/components/Logo";

/** Biglietto della visita, stile cartolina incisa: francobollo, timbro con la data, righe dell'indirizzo. */
export function Biglietto({ p, e }: { p: Prenotazione; e: Esperienza }) {
  const [a, m, g] = p.data.split("-");
  return (
    <article className="cartolina" aria-label={`Biglietto ${p.codice}`}>
      <div className="grid gap-6 sm:grid-cols-[1fr_auto_1fr]">
        {/* lato messaggio */}
        <div>
          <p className="occhiello text-rosso">Biglietto di visita</p>
          <p className="mt-3 font-[family-name:var(--f-titolo)] text-[1.6rem] leading-[1.1] font-medium">{e.nome}</p>
          <p className="matita mt-3 text-[1.0625rem]">
            per {p.nome.split(" ")[0]}, {p.persone} {p.persone === 1 ? "persona" : "persone"}
            {p.bambini ? ` (di cui ${p.bambini} ${p.bambini === 1 ? "bambino" : "bambini"})` : ""}
          </p>
          <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[0.9375rem]">
            <dt className="text-inchiostro-2">Quando</dt>
            <dd>{maiuscola(dataLunga(p.data))}</dd>
            <dt className="text-inchiostro-2">Ora</dt>
            <dd className="num">{p.ora}</dd>
            <dt className="text-inchiostro-2">Lingua</dt>
            <dd>{p.lingua === "it" ? "italiano" : "inglese"}</dd>
            {p.intolleranze && (
              <>
                <dt className="text-inchiostro-2">Cucina</dt>
                <dd>{p.intolleranze}</dd>
              </>
            )}
          </dl>
        </div>

        <span className="hidden w-px bg-[var(--linea-forte)] sm:block" aria-hidden />

        {/* lato indirizzo */}
        <div className="relative">
          <div className="flex items-start justify-between gap-4">
            <svg viewBox="0 0 120 120" className="h-20 w-20 -rotate-6 text-rosso" aria-hidden>
              <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" />
              <circle cx="60" cy="60" r="44" fill="none" stroke="currentColor" strokeWidth="1" />
              <path id="arco" d="M22 60a38 38 0 0 1 76 0" fill="none" />
              <text fontSize="11" letterSpacing="2" fill="currentColor" fontFamily="var(--f-testo)" fontWeight="600">
                <textPath href="#arco" startOffset="50%" textAnchor="middle">
                  VIGNALE M.TO
                </textPath>
              </text>
              <text x="60" y="72" textAnchor="middle" fontSize="20" fill="currentColor" fontFamily="var(--f-titolo)" fontStyle="italic">
                {g}·{m}
              </text>
              <text x="60" y="90" textAnchor="middle" fontSize="11" fill="currentColor" fontFamily="var(--f-testo)" letterSpacing="2">
                {a}
              </text>
            </svg>
            <span className="francobollo" aria-hidden>
              <Monogramma className="h-12 w-12" titolo={false} />
            </span>
          </div>
          <div className="mt-5 space-y-3 text-[0.9375rem]">
            <p className="border-b border-[var(--linea-forte)] pb-1">{CANTINA.nome}</p>
            <p className="border-b border-[var(--linea-forte)] pb-1">{CANTINA.via}</p>
            <p className="border-b border-[var(--linea-forte)] pb-1">
              {CANTINA.cap} {CANTINA.comune} (AL)
            </p>
          </div>
          <p className="mt-5 text-[0.75rem] tracking-[0.14em] text-inchiostro-2 uppercase">Codice</p>
          <p className="num font-[family-name:var(--f-titolo)] text-[1.75rem] tracking-[0.06em]">{p.codice}</p>
        </div>
      </div>
      <p className="mt-6 border-t border-dashed border-[var(--linea-forte)] pt-3 text-[0.75rem] text-inchiostro-2">
        Demo Apex Media: biglietto di prova, la cantina non esiste.
      </p>
    </article>
  );
}
