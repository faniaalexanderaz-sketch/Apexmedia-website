import type { Metadata } from "next";
import { Chiusura, Testata } from "@/components/pagina/Pagina";

export const metadata: Metadata = {
  title: "La Maison",
  description: "Aurum Noir seleziona caviale, jamón ibérico de bellota ed eccellenze rare all'origine e li consegna con la catena del freddo intatta. Tre promesse, verificabili su ogni prodotto.",
  alternates: { canonical: "/la-maison" },
};

const PROMESSE = [
  { n: "I", t: "Selezione all'origine", d: "Scegliamo allevamenti, cantine e stagionatori uno per uno. Di ogni prodotto indichiamo origine, specie o razza, stagionatura e lotto. Se un'informazione non possiamo garantirla, non la scriviamo." },
  { n: "II", t: "Il freddo non si interrompe", d: "Il fresco parte solo dal lunedì al mercoledì, in box isotermico con siberini, e arriva il giorno dopo. Mai fermo in un deposito durante il fine settimana." },
  { n: "III", t: "Prezzi chiari, sempre", d: "Prezzo al pezzo e al chilo su ogni scheda, costi di spedizione visibili prima del pagamento. Niente sconti finti, niente conti alla rovescia, niente recensioni scritte da noi." },
];

export default function Pagina() {
  return (
    <>
      <Testata voci={[{ nome: "La Maison", href: "/la-maison" }]} etichetta="La Maison" titolo={<>Pochi prodotti. <em>Scelti</em> uno per uno.</>} testo="Aurum Noir nasce da un'idea semplice: il caviale, il jamón e le grandi eccellenze meritano lo stesso rispetto dall'origine alla tavola. Per questo vendiamo meno, e lo raccontiamo tutto." />
      <section className="wrap pb-10" aria-label="Le nostre promesse">
        <ol className="grid gap-5 md:grid-cols-3">
          {PROMESSE.map((p) => (
            <li key={p.n} data-rivela className="rounded-2xl border border-filetto bg-velluto p-7 md:p-9">
              <span className="font-display text-5xl text-aurum">{p.n}</span>
              <h2 className="titolo mt-6 text-3xl">{p.t}</h2>
              <p className="mt-4 text-[15px] text-avorio/80">{p.d}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="wrap grid gap-10 py-20 lg:grid-cols-2" aria-labelledby="nome">
        <h2 id="nome" data-split className="titolo text-[clamp(2.4rem,4.6vw,4.2rem)]">
          Perché <em>Aurum Noir</em>
        </h2>
        <div className="prosa">
          <p>L&apos;oro nero è il caviale: il prodotto che più di ogni altro chiede tempo, pazienza e mani esperte. Uno storione Beluga impiega vent&apos;anni a dare le sue uova.</p>
          <p>Accanto al caviale mettiamo solo ciò che nasce dalla stessa idea di tempo: jamón stagionato oltre tre anni, Parmigiano di 72 mesi, aceto invecchiato in botti di famiglia. Prodotti che non si possono fare in fretta.</p>
        </div>
      </section>
      <Chiusura titolo={<>Comincia dall&apos;<em>oro nero</em>.</>} cta="Scopri il caviale" href="/boutique/caviale" secondaria={{ testo: "Provenienza e tracciabilità", href: "/provenienza" }} />
    </>
  );
}
