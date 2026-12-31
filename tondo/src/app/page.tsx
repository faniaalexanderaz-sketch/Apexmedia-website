import { Footer } from "@/components/Footer";
import { Apertura } from "@/components/home/Apertura";
import { Consegna } from "@/components/home/Consegna";
import { Impasto } from "@/components/home/Impasto";
import { Info } from "@/components/home/Info";
import { Menu } from "@/components/home/Menu";
import { Scatola } from "@/components/home/Scatola";
import { FedeltaHome } from "@/components/home/TesseraMini";

export default function Home() {
  return (
    <>
      <Apertura />
      <Menu />
      <Scatola />
      <Consegna />
      <FedeltaHome />
      <Impasto />
      <Info />
      <Footer />
    </>
  );
}
