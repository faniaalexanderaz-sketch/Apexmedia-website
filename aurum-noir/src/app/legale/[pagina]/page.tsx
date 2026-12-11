import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LEGALE, getPaginaLegale } from "@/lib/legale";
import { Prosa, Testata } from "@/components/pagina/Pagina";
import { BottoneCookie } from "@/components/layout/CookieConsent";
import { Link } from "@/components/motion/TransitionLink";

export const dynamicParams = false;

export function generateStaticParams() {
  return LEGALE.map((p) => ({ pagina: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/legale/[pagina]">): Promise<Metadata> {
  const p = getPaginaLegale((await params).pagina);
  if (!p) return {};
  return { title: p.titolo, description: p.descrizione, alternates: { canonical: `/legale/${p.slug}` } };
}

export default async function Pagina({ params }: PageProps<"/legale/[pagina]">) {
  const p = getPaginaLegale((await params).pagina);
  if (!p) notFound();
  return (
    <>
      <Testata voci={[{ nome: p.titolo, href: `/legale/${p.slug}` }]} etichetta="Note legali" titolo={p.titolo} testo={p.descrizione}>
        <p className="etichetta mt-5 text-cenere">Aggiornata il {new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(p.aggiornata))}</p>
      </Testata>
      <div className="wrap grid gap-14 pb-24 lg:grid-cols-12">
        <nav aria-label="Note legali" className="lg:col-span-3">
          <ul className="space-y-3 text-[14px] lg:sticky lg:top-[calc(var(--header-h)+24px)]">
            {LEGALE.map((x) => (
              <li key={x.slug}>
                <Link href={`/legale/${x.slug}`} aria-current={x.slug === p.slug ? "page" : undefined} className={x.slug === p.slug ? "text-aurum" : "text-fumo hover:text-avorio"}>
                  {x.titolo}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <article className="lg:col-span-9">
          <Prosa blocchi={p.blocchi} />
          {p.slug === "cookie" ? <BottoneCookie /> : null}
        </article>
      </div>
    </>
  );
}
