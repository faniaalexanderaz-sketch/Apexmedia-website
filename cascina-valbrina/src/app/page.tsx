import { Apertura } from "@/components/home/Apertura";
import { Manifesti } from "@/components/home/Manifesti";
import { CassaDaSei } from "@/components/home/CassaDaSei";
import { Degustazioni } from "@/components/home/Degustazioni";
import { Vigne } from "@/components/home/Vigne";
import { Info } from "@/components/home/Info";
import { VINI } from "@data/vini";

// Ordine: le sei bottiglie, un manifesto per vino, la cassa da 6, le degustazioni, la mappa delle vigne, come arrivare.
export default function Home() {
  return (
    <>
      <Apertura prezzoDa={Math.min(...VINI.map((v) => v.prezzo))} />
      <Manifesti />
      <CassaDaSei />
      <Degustazioni />
      <Vigne />
      <Info />
    </>
  );
}
