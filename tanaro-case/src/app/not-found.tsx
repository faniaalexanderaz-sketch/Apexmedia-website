import Image from "next/image";
import Link from "next/link";

export default function NonTrovata() {
  return (
    <main className="grid min-h-dvh place-items-center bg-bianco px-6 py-12">
      <div className="grid w-full max-w-4xl items-center gap-10 md:grid-cols-[0.9fr_1.1fr]">
        <div className="relative mx-auto w-full max-w-[340px]">
          <Image src="/ritagli/villetta.webp" alt="" width={1200} height={840} unoptimized priority className="ombra-casa h-auto w-full" />
          <span className="absolute left-1/2 top-[58%] -translate-x-1/2 -translate-y-1/2 -rotate-6 border-2 border-no bg-bianco px-4 py-1.5 text-base font-extrabold uppercase tracking-[0.12em] text-no-testo">404</span>
        </div>
        <div>
          <h1 className="display text-[2.25rem] leading-[1.05] tracking-[-0.02em] text-carbone sm:text-[3rem]">Pagina non trovata</h1>
          <p className="mt-4 max-w-md text-carbone-2">Il link è vecchio o la pagina è stata spostata. Le schede degli immobili venduti e ritirati restano nell&apos;archivio, con il filtro sullo stato.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/immobili" className="btn btn-azione">Vai agli immobili</Link>
            <Link href="/oggi" className="btn btn-linea">Torna alla tua giornata</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
