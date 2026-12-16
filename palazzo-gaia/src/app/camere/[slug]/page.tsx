import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CAMERE, cameraDaSlug } from "@data/camere";
import { PIANI } from "@data/palazzo";
import { Testata } from "@/components/Testata";
import { Visita } from "@/components/Visita";
import { Congedo } from "@/components/Congedo";
import { datiFoto } from "@/components/Foto";

export const dynamicParams = false;

export function generateStaticParams() {
  return CAMERE.map((c) => ({ slug: c.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = cameraDaSlug((await params).slug);
  if (!c) return {};
  const f = datiFoto(c.inquadrature[0].foto);
  const larga = f ? Math.max(...f.sizes) : 1280;
  return {
    title: `Camera ${c.id}, ${c.nome}`,
    description: `${c.segno} ${c.mq} m², ${c.letto.toLowerCase()}, ${c.vista.toLowerCase()}. Palazzo Gaia, Alessandria.`,
    alternates: { canonical: `/camere/${c.slug}` },
    openGraph: {
      title: `${c.nome} · Camera ${c.id} · Palazzo Gaia`,
      images: [{ url: `/img/${c.inquadrature[0].foto}-${larga}.webp`, alt: `${c.nome}, l'ingresso della camera` }],
    },
  };
}

export default async function PaginaCamera({ params }: Props) {
  const c = cameraDaSlug((await params).slug);
  if (!c) notFound();
  const i = PIANI.findIndex((p) => p.id === c.piano);
  return (
    <>
      <Testata fondo posizione={i} attivo={i} etichetta={`${PIANI[i].nome}, camera ${c.id}`} />
      <main>
        <h1 className="solo-lettori">
          Camera {c.id}, {c.nome}: Palazzo Gaia, Alessandria
        </h1>
        <Visita camera={c} modo="pagina" />
        <div className="pagina" style={{ minHeight: 0, paddingTop: 0 }}>
          <Congedo />
        </div>
      </main>
    </>
  );
}
