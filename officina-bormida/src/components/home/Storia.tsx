import Image from "next/image";
import { GALLERIA, SQUADRA, STORIA } from "@/data/officina";

const foto = (file: string) => GALLERIA.find((g) => g.file === file)!;

/** L'officina dal 1962, in breve: tre date e due foto in bianco e nero. */
export default function Storia() {
  const mani = foto("mani");
  const ponte = foto("ponte");
  return (
    <section id="officina" className="fascia bg-white py-16 lg:py-28" aria-labelledby="titolo-storia">
      <div className="dentro grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-6">
          <h2 id="titolo-storia" className="t-espanso text-[clamp(46px,7vw,96px)]">
            In Via dei Carradori dal 1962
          </h2>
          <ol className="mt-10">
            {STORIA.map((s) => (
              <li key={s.anno} className="grid grid-cols-[104px_1fr] gap-x-4 border-t border-[var(--filo-forte)] py-5 lg:grid-cols-[150px_1fr]">
                <span className="t-prezzo text-[52px] lg:text-[72px]">{s.anno}</span>
                <span>
                  <span className="t-largo block text-[24px] lg:text-[28px]">{s.titolo}</span>
                  <span className="mt-1 block max-w-[44ch] text-[16px] text-grafite">{s.testo}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-6 max-w-[52ch] text-[16px]">
            <strong className="font-semibold">Oggi in officina:</strong>{" "}
            {SQUADRA.map((p, i) => (
              <span key={p.nome}>
                {p.nome} ({p.ruolo.toLowerCase()}){i < SQUADRA.length - 1 ? ", " : "."}
              </span>
            ))}
          </p>
        </div>
        <div className="storia-foto lg:col-span-5 lg:col-start-8">
          <figure className="storia-foto-a">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--r-m)] bg-gomma">
              <Image src={`/img/${mani.file}.webp`} alt={mani.alt} fill sizes="(min-width: 1024px) 36vw, 76vw" quality={62} className="object-cover" />
            </div>
            <figcaption className="mt-3 max-w-[40ch] text-[15px] text-grafite">{mani.nota}</figcaption>
          </figure>
          <figure className="storia-foto-b">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--r-m)] bg-gomma">
              <Image src={`/img/${ponte.file}.webp`} alt={ponte.alt} fill sizes="(min-width: 1024px) 24vw, 60vw" quality={62} className="object-cover" />
            </div>
            <figcaption className="mt-3 max-w-[32ch] text-[15px] text-grafite">{ponte.dati}</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
