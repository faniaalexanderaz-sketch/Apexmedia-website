import { FAQ } from "@/data/officina";

export default function Domande() {
  return (
    <section id="domande" className="fascia bg-white py-16 lg:py-28" aria-labelledby="titolo-domande">
      <div className="dentro grid gap-8 lg:grid-cols-12">
        <h2 id="titolo-domande" className="t-espanso text-[clamp(46px,7vw,96px)] lg:col-span-5">
          Le domande che ci fate al banco
        </h2>
        <div className="border-t-[3px] border-gomma lg:col-span-7">
          {FAQ.map((f) => (
            <details key={f.d} className="border-b border-[var(--filo-forte)]">
              <summary className="flex min-h-14 items-start gap-4 py-4">
                <span className="flex-1 text-[19px] font-semibold">{f.d}</span>
                <span className="segno-piu" aria-hidden="true" />
              </summary>
              <p className="max-w-[64ch] pb-6 pr-8 text-[17px] text-grafite">{f.r}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
