import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { BarraMobile } from "@/components/Prossimo";

export default function Home() {
  return (
    <>
      <Header />
      <main id="contenuto">
        <Hero />
      </main>
      <BarraMobile />
    </>
  );
}
