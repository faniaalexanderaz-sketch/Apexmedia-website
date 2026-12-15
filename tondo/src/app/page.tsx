import { Footer } from "@/components/Footer";
import { Consegna } from "@/components/home/Consegna";
import { Hero } from "@/components/home/Hero";
import { Impasto } from "@/components/home/Impasto";
import { Info } from "@/components/home/Info";
import { Menu } from "@/components/home/Menu";
import { Stagione } from "@/components/home/Stagione";
import { FedeltaHome } from "@/components/home/TesseraMini";

export default function Home() {
  return (
    <>
      <Hero />
      <Stagione />
      <Menu />
      <Impasto />
      <Consegna />
      <FedeltaHome />
      <Info />
      <Footer />
    </>
  );
}
