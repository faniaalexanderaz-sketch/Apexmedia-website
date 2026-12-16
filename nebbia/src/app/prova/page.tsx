import type { Metadata } from "next";
import Image from "next/image";
import { Prova } from "@/components/Prova";
import { Colophon } from "@/components/Colophon";
import { FOTO } from "@/lib/immagini";

export const metadata: Metadata = {
  title: "Prova in bottega",
  description: "Mezz'ora in bottega, gratuita: senti i sei profumi sulla pelle con chi li ha fatti. Via San Lorenzo 21, Alessandria.",
};

export default function PaginaProva() {
  return (
    <main className="pagina-due">
      <div className="pagina-due__lato">
        <p className="occhio">Prova in bottega · 30 minuti · gratuita</p>
        <h1 className="pagina-due__titolo">Sentili sulla pelle, non su una cartina.</h1>
        <p>
          Mezz&apos;ora al bancone con chi li ha fatti: ti facciamo sentire i sei profumi, ne scegli due da provare sui polsi e torni a casa con le cartine. Non
          devi comprare niente.
        </p>
        <figure className="pagina-due__foto">
          <Image src={FOTO.bottega} alt="Il bancone di legno della bottega con flaconi, bilancia e cartine" sizes="(max-width: 860px) 92vw, 420px" placeholder="blur" priority quality={70} />
        </figure>
      </div>
      <div className="pagina-due__foglio">
        <Prova />
      </div>
      <Colophon />
    </main>
  );
}
