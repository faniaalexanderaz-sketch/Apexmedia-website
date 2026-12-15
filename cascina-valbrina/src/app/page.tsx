import { Hero } from "@/components/home/Hero";
import { Origini } from "@/components/home/Origini";
import { Vigneti } from "@/components/home/Vigneti";
import { Stagioni } from "@/components/home/Stagioni";
import { Vini } from "@/components/home/Vini";
import { VisitaTeaser } from "@/components/home/VisitaTeaser";
import { ClubTeaser } from "@/components/home/ClubTeaser";
import { Info } from "@/components/home/Info";
import { ESPERIENZE } from "@data/esperienze";

export default function Home() {
  return (
    <>
      <Hero prezzoDa={Math.min(...ESPERIENZE.map((e) => e.prezzo))} />
      <Origini />
      <Vigneti />
      <Stagioni />
      <Vini />
      <VisitaTeaser />
      <ClubTeaser />
      <Info />
    </>
  );
}
