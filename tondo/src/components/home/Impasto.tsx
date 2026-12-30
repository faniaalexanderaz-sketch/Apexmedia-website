import { fotoPizza } from "@/data/foto";
import { Scorre } from "./Scorre";

/** Le tre fasi dell'impasto: una tabella di marcia, non un'animazione. */
const FASI = [
  { ora: "Ora 0", testo: "Farina tipo 1 macinata a pietra, acqua fredda, lievito allo 0,1%. Si impasta piano, senza scaldare la massa." },
  { ora: "Ore 1–66", testo: "Riposo in cella a 4 °C. Il lievito lavora lento e scioglie gli zuccheri." },
  { ora: "Ore 66–72", testo: "Panetti da 260 grammi, sei ore a temperatura ambiente. Si stende a mano e va in forno a 430 °C per 90 secondi." },
];

export function Impasto() {
  const foto = fotoPizza("margherita")!;
  return (
    <section id="impasto" className="su-scuro taglia-x relative bg-[var(--color-nero)] text-[var(--color-carta)]" aria-labelledby="impasto-titolo">
      <div className="contenitore grid gap-x-16 lg:grid-cols-[0.8fr_1fr]">
        {/* La margherita a cavallo tra la tessera e l'impasto: si vede il cornicione da vicino */}
        <div className="relative h-[60vw] max-h-[380px] lg:h-auto lg:max-h-none">
          <Scorre gira={14} className="absolute -top-[30vw] -left-[30vw] w-[92vw] max-w-[640px] sm:-top-40 sm:-left-48 lg:-top-40 lg:-left-[22rem] lg:w-[820px] lg:max-w-none">
            <img src={foto.src} width={foto.w} height={foto.h} alt="Margherita vista dall'alto, con il cornicione dorato" loading="lazy" decoding="async" className="ritaglio h-auto w-full" />
          </Scorre>
        </div>
        <div className="pb-16 lg:py-24">
          <h2 id="impasto-titolo" className="titolo titolo-l text-[var(--color-giallo)]">
            L&apos;impasto parte 72 ore prima
          </h2>
          <p className="mt-4 max-w-[46ch] text-[1.05rem] leading-snug">La pizza che ordini stasera l&apos;abbiamo impastata tre giorni fa. Per questo resta leggera.</p>
          <ol className="mt-7 max-w-[620px] border-t-[3px] border-[var(--color-carta)]">
            {FASI.map((f) => (
              <li key={f.ora} className="grid grid-cols-[6.2rem_1fr] gap-x-4 border-b border-white/25 py-3.5 md:grid-cols-[8.5rem_1fr]">
                <span className="font-[family-name:var(--font-titolo)] text-[1.5rem] leading-none font-extrabold text-[var(--color-giallo)] uppercase italic md:text-[1.8rem]">{f.ora}</span>
                <span className="leading-snug">{f.testo}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
