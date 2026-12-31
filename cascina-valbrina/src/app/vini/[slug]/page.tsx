import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { VINI, VINI_IN_ORDINE, vinoDa } from "@data/vini";
import { PARCELLE } from "@data/parcelle";
import { Bottiglia } from "@/components/Bottiglia";
import { AggiungiVino } from "@/components/shop/AggiungiVino";
import { DatiVino } from "@/components/DatiStrutturati";
import { euro } from "@/lib/soldi";

export function generateStaticParams() {
  return VINI.map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const v = vinoDa(slug);
  if (!v) return {};
  return {
    title: `${v.breve} ${v.annata}`,
    description: `${v.nome} ${v.denominazione} ${v.annata}: ${v.riga} ${euro(v.prezzo)}, spedizione gratis da 90 €.`,
  };
}

export default async function SchedaVino({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const v = vinoDa(slug);
  if (!v) notFound();
  const vigne = v.parcelle.map((id) => PARCELLE.find((p) => p.id === id)!);
  const altri = VINI_IN_ORDINE.filter((x) => x.slug !== v.slug).slice(0, 3);
  const righe: [string, string][] = [
    ["Vitigno", v.vitigno],
    ["Vigna", vigne.map((p) => `${p.nome} (${p.esposizione.toLowerCase()}, ${p.quota[0]}–${p.quota[1]} m)`).join("; ")],
    ["Vinificazione", v.vinificazione],
    ["Affinamento", v.affinamento],
    ["Gradazione", v.gradazione],
    ["Servire a", v.temperatura],
    ["Bottiglie prodotte", v.bottiglie.toLocaleString("it-IT")],
  ];

  return (
    <article className="pt-[calc(var(--header)+2rem)]">
      <DatiVino vino={v} />
      <div className="contenitore">
        <Link href="/shop" className="link inline-flex min-h-11 items-center gap-2 text-[0.9375rem]">
          <ArrowLeft size={16} weight="light" aria-hidden /> Tutti i vini
        </Link>
      </div>
      <div className="contenitore grid gap-10 pt-4 pb-[var(--ritmo)] lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          {/* il colore del vino, l'annata enorme e la bottiglia che esce dal riquadro in basso */}
          <div
            className={`relative mb-10 flex h-[26rem] items-end justify-end pr-[7%] lg:sticky lg:top-[calc(var(--header)+1.5rem)] lg:h-[min(40rem,calc(100svh-var(--header)-6rem))] ${v.suTinta === "carta" ? "text-carta" : "text-inchiostro"}`}
            style={{ background: v.tinta }}
            id="bott-scheda"
          >
            <p className="annata pointer-events-none absolute top-4 left-5 text-[clamp(3.5rem,6.4vw,6rem)] leading-none" aria-hidden>
              {v.annata}
            </p>
            <span className="relative -mb-10 block h-[108%]">
              <Bottiglia vino={v} subito />
            </span>
          </div>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <h1 className="titolo t-xl">{v.breve}</h1>
          <p className="num mt-3 text-inchiostro-2">
            {v.nome} {v.denominazione} · {v.annata}
          </p>
          <p className="lead mt-6">{v.riga}</p>
          <div className="mt-8 flex flex-wrap items-end gap-x-8 gap-y-4 border-y border-inchiostro py-6">
            <p>
              <span className="num block text-[2.5rem] leading-none font-medium">{euro(v.prezzo)}</span>
              <span className="mt-1 block text-[0.8125rem] text-inchiostro-2">bottiglia da 0,75 l · IVA inclusa</span>
            </p>
            <AggiungiVino slug={v.slug} origine="bott-scheda" grande />
          </div>
          <p className="mt-3 text-[0.875rem] text-inchiostro-2">
            In una{" "}
            <Link href="/shop#cassa" className="link font-medium">
              cassa da 6
            </Link>{" "}
            costa il 10% in meno. Spedizione gratis da 90 €.
          </p>

          <h2 className="titolo t-m mt-12">Note di degustazione</h2>
          <dl className="mt-4 grid gap-5 sm:grid-cols-3">
            {(["vista", "naso", "bocca"] as const).map((k) => (
              <div key={k}>
                <dt className="text-[0.875rem] font-semibold capitalize">{k}</dt>
                <dd className="mt-1 text-[0.9375rem] text-inchiostro-2">{v.note[k]}</dd>
              </div>
            ))}
          </dl>

          <h2 className="titolo t-m mt-12">Scheda tecnica</h2>
          <dl className="mt-4 divide-y divide-[var(--linea)] border-y border-[var(--linea)]">
            {righe.map(([k, val]) => (
              <div key={k} className="grid gap-1 py-3 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <dt className="text-[0.875rem] font-medium">{k}</dt>
                <dd className="num text-[0.9375rem] text-inchiostro-2">{val}</dd>
              </div>
            ))}
          </dl>

          <h2 className="titolo t-m mt-12">A tavola con</h2>
          <ul className="mt-4 grid border-t border-[var(--linea)] sm:grid-cols-2 sm:gap-x-8">
            {v.abbinamenti.map((a) => (
              <li key={a} className="border-b border-[var(--linea)] py-2.5 text-[0.9375rem]">
                {a}
              </li>
            ))}
          </ul>
          <p className="mt-10 text-[0.8125rem] text-matita">Contiene solfiti. Bevi responsabilmente.</p>
        </div>
      </div>

      <section aria-labelledby="altri" className="border-t border-[var(--linea)] py-[var(--ritmo)]">
        <div className="contenitore">
          <h2 id="altri" className="titolo t-l">
            Gli altri vini
          </h2>
          <ul className="mt-10 grid gap-8 sm:grid-cols-3">
            {altri.map((a) => (
              <li key={a.slug}>
                <Link href={`/vini/${a.slug}`} className="alza flex items-end gap-4 no-underline">
                  <span className="block h-48 flex-none">
                    <Bottiglia vino={a} decorativa />
                  </span>
                  <span className="pb-3">
                    <span className="titolo t-m block">{a.breve}</span>
                    <span className="num mt-1 block text-inchiostro-2">
                      {a.annata} · {euro(a.prezzo)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </article>
  );
}
