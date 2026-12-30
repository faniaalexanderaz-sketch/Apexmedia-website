import Link from "next/link";
import Header from "@/components/Header";

export default function NonTrovata() {
  return (
    <>
      <Header />
      <main id="contenuto" className="fascia relative pb-24">
        <div className="dentro relative grid items-center gap-8 py-14 md:grid-cols-2 md:py-24">
          <div className="relative z-[1]">
            <h1 className="t-espanso text-[clamp(52px,8vw,96px)]">Questa pagina è rimasta a piedi</h1>
            <p className="mt-4 max-w-[44ch] text-[18px]">
              L&apos;indirizzo che hai aperto non porta da nessuna parte. Forse è cambiato, forse c&apos;è un errore di battitura.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/" className="btn w-full sm:w-auto">
                Torna all&apos;officina
              </Link>
              <Link href="/preventivo" className="btn btn-linea w-full sm:w-auto">
                Calcola un preventivo
              </Link>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/ritagli/pila.webp"
            alt="Quattro gomme impilate"
            width={971}
            height={1400}
            className="ritaglio-ombra mx-auto w-[min(56vw,300px)] md:w-[min(30vw,360px)]"
          />
        </div>
      </main>
    </>
  );
}
