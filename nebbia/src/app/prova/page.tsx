import type { Metadata } from "next";
import Image from "next/image";
import { Emerge } from "@/components/Emerge";
import { Prova } from "@/components/Prova";
import { Colophon } from "@/components/Colophon";
import { FOTO } from "@/lib/immagini";

export const metadata: Metadata = {
  title: "Prova in bottega",
  description: "Mezz'ora in bottega, gratuita: senti i sei profumi sulla pelle con chi li ha fatti. Via San Lorenzo 21, Alessandria.",
};

export default function PaginaProva() {
  return (
    <main className="libretto" style={{ paddingTop: "7rem" }}>
      <p className="occhiello">Prova in bottega · 30 minuti · gratuita</p>
      <Emerge as="h1" className="titolo-l" subito>
        Sentili sulla pelle, non su una cartina.
      </Emerge>
      <div className="testo">
        <p>
          Mezz&apos;ora al bancone con chi li ha fatti: ti facciamo sentire i sei profumi, ne scegli due da provare sui polsi e torni a casa con le cartine. Non
          devi comprare niente.
        </p>
      </div>
      <figure className="foto">
        <Image src={FOTO.bottega} alt="Il bancone di legno della bottega con flaconi, bilancia e cartine" sizes="(max-width: 600px) 92vw, 544px" placeholder="blur" priority quality={70} />
      </figure>
      <Prova />
      <Colophon />
    </main>
  );
}
