import { SITO } from "@/lib/site";
import { Link } from "./motion/TransitionLink";
import { JsonLd } from "./JsonLd";

export function Breadcrumb({ voci }: { voci: { nome: string; href: string }[] }) {
  return (
    <>
      <JsonLd
        dati={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: voci.map((v, i) => ({ "@type": "ListItem", position: i + 1, name: v.nome, item: `${SITO.url}${v.href}` })),
        }}
      />
      <nav aria-label="Percorso" className="text-[12px] tracking-[0.12em] text-fumo uppercase">
        <ol className="flex flex-wrap items-center gap-2">
          {voci.map((v, i) => (
            <li key={v.href} className="flex items-center gap-2">
              {i > 0 ? <span aria-hidden="true" className="text-cenere">/</span> : null}
              {i === voci.length - 1 ? (
                <span aria-current="page" className="text-avorio/80">
                  {v.nome}
                </span>
              ) : (
                <Link href={v.href} className="hover:text-perla">
                  {v.nome}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
