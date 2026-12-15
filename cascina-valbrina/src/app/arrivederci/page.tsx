import type { Metadata } from "next";
import { Monogramma } from "@/components/Logo";

export const metadata: Metadata = { title: "Arrivederci", robots: { index: false } };

export default function Arrivederci() {
  return (
    <section className="contenitore grid min-h-[80svh] place-items-center pt-[var(--header)] text-center">
      <div className="max-w-[34rem]">
        <Monogramma className="mx-auto h-16 w-16 text-rosso" titolo={false} />
        <h1 className="titolo t-l mt-8">
          Allora ci vediamo <span className="corsivo">tra qualche anno.</span>
        </h1>
        <p className="lead mt-5">
          Il sito parla di vino e lo vende: per entrare bisogna avere 18 anni. Nel frattempo le colline del Monferrato sono lì, e d&apos;estate l&apos;uva si può assaggiare anche da ragazzi.
        </p>
        <p className="matita mt-6">Se hai sbagliato a rispondere, chiudi questa pagina e riapri il sito.</p>
      </div>
    </section>
  );
}
