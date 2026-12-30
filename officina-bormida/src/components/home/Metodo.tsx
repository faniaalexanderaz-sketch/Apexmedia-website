import { STAZIONI } from "@/data/officina";

/** Quattro stazioni, nell'ordine in cui l'auto le attraversa davvero. Niente sezione fissata: si legge scorrendo. */
export default function Metodo() {
  return (
    <section id="metodo" className="fascia relative pb-20 pt-24 lg:pb-28 lg:pt-32" aria-labelledby="titolo-metodo">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/ritagli/chiave.webp"
        alt="Chiave dinamometrica cromata con impugnatura nera"
        width={1400}
        height={830}
        loading="lazy"
        decoding="async"
        className="chiave ritaglio-ombra"
      />
      <div className="dentro">
        <h2 id="titolo-metodo" className="t-espanso max-w-[12ch] text-[clamp(46px,7vw,96px)]">
          La tua auto passa da quattro stazioni
        </h2>
        <ol className="mt-12 grid lg:mt-16 lg:grid-cols-4">
          {STAZIONI.map((s, i) => {
            const tu = s.chi === "Tu";
            return (
              <li key={s.nome} className="stazione relative grid grid-cols-[72px_1fr] gap-x-4 pb-10 lg:block lg:pb-0 lg:pr-8">
                <span className={`stazione-num t-prezzo ${tu ? "bg-minio" : "bg-gomma text-white"}`} aria-hidden="true">
                  {i + 1}
                </span>
                <div className="lg:mt-6">
                  <h3 className="t-largo text-[28px] lg:text-[30px]">
                    <span className="sr-only">Stazione {i + 1}: </span>
                    {s.nome}
                  </h3>
                  <p className="mt-1 text-[16px] font-semibold">
                    {s.chi === "Tu" ? "Decidi tu" : `Con ${s.chi}`}, {s.tempo}
                  </p>
                  <p className="mt-3 max-w-[38ch] text-[16px] text-grafite">{s.testo}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
