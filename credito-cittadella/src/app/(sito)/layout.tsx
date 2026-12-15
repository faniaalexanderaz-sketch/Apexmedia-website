import { Animazioni } from "@/components/Animazioni";
import { Footer } from "@/components/guscio/Footer";
import { Header } from "@/components/guscio/Header";

export default function LayoutSito({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="contenuto" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
      <Animazioni />
    </>
  );
}
