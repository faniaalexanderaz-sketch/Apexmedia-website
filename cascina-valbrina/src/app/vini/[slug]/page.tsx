import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { VINI, vinoDa } from "@data/vini";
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
  const altri = VINI.filter((x) => x.slug !== v.slug).slice(0, 3);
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
      <div className="contenitore grid gap-12 pt-6 pb-[var(--ritmo)] lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="ruota relative flex min-h-[32rem] items-end justify-center overflow-hidden rounded-[4px] bg-inchiostro pt-14 pb-10 lg:sticky lg:top-[calc(var(--header)+1.5rem)] lg:min-h-[44rem]" id="bott-scheda">
            <Image src={v.foto} alt={`${v.breve} nel bicchiere`} fill priority sizes="(min-width: 1024px) 40vw, 100vw" quality={72} className="object-cover" />
            <span className="absolute inset-0 bg-gradient-to-t from-inchiostro/70 via-transparent to-transparent" aria-hidden />
            <Bottiglia vino={v} id="scheda" className="relative h-[22rem] w-auto drop-shadow-[0_18px_22px_rgb(0_0_0/0.45)] lg:h-[30rem]" />
            <p className="annata pointer-events-none absolute top-4 left-6 text-[clamp(4rem,9vw,8rem)] leading-none text-carta/80" aria-hidden>
              {v.annata}
            </p>
          </div>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <p className="occhiello text-rosso">{v.denominazione}</p>
          <h1 className="titolo t-xl mt-4">
            {v.breve} <span className="annata text-rosso">{v.annata}</span>
          </h1>
          <p className="mt-3 text-inchiostro-2">{v.nome}</p>
          <p className="lead mt-6">{v.riga}</p>
          <div className="mt-8 flex flex-wrap items-end gap-x-8 gap-y-4 border-y border-[var(--linea)] py-6">
            <p>
              <span className="num block font-[family-name:var(--f-titolo)] text-[2.5rem] leading-none">{euro(v.prezzo)}</span>
              <span className="text-[0.8125rem] text-inchiostro-2">bottiglia da 0,75 l · IVA inclusa</span>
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

          <h2 className="occhiello mt-12 text-inchiostro-2">Note di degustazione</h2>
          <dl className="mt-4 grid gap-5 sm:grid-cols-3">
            {(["vista", "naso", "bocca"] as const).map((k) => (
              <div key={k}>
                <dt className="font-[family-name:var(--f-titolo)] text-[1.2rem] italic capitalize">{k}</dt>
                <dd className="mt-1 text-[0.9375rem] text-inchiostro-2">{v.note[k]}</dd>
              </div>
            ))}
          </dl>

          <h2 className="occhiello mt-12 text-inchiostro-2">Scheda tecnica</h2>
          <dl className="mt-4 divide-y divide-[var(--linea)] border-y border-[var(--linea)]">
            {righe.map(([k, val]) => (
              <div key={k} className="grid gap-1 py-3 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <dt className="text-[0.875rem] font-medium">{k}</dt>
                <dd className="num text-[0.9375rem] text-inchiostro-2">{val}</dd>
              </div>
            ))}
          </dl>

          <h2 className="occhiello mt-12 text-inchiostro-2">A tavola con</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {v.abbinamenti.map((a) => (
              <li key={a} className="rounded-full border border-[var(--linea-forte)] px-3 py-1.5 text-[0.9375rem]">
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
            Anche <span className="corsivo">da assaggiare</span>
          </h2>
          <ul className="mt-10 grid gap-8 sm:grid-cols-3">
            {altri.map((a) => (
              <li key={a.slug} className="ruota">
                <Link href={`/vini/${a.slug}`} className="flex items-end gap-5 no-underline">
                  <Bottiglia vino={a} id="altri" className="h-40 w-auto" />
                  <span>
                    <span className="block font-[family-name:var(--f-titolo)] text-[1.3rem] font-medium">
                      {a.breve} <span className="annata text-rosso">{a.annata}</span>
                    </span>
                    <span className="num text-inchiostro-2">{euro(a.prezzo)}</span>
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
