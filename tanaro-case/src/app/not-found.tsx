import Link from "next/link";
import { Planimetria } from "@/components/ui/Planimetria";

export default function NonTrovata() {
  return (
    <main className="grid min-h-dvh place-items-center bg-pietra px-6 py-12">
      <div className="grid w-full max-w-4xl items-center gap-10 md:grid-cols-[1fr_1.1fr]">
        <div className="relative">
          <Planimetria seme="non-disponibile" locali={3} mq={84} animata etichette colore="var(--color-linea-forte)" className="w-full" />
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-6 border-2 border-no px-4 py-1.5 text-sm font-bold uppercase tracking-[0.14em] text-no-testo bg-carta/90">Ritirato</span>
        </div>
        <div>
          <p className="etichetta">Errore 404</p>
          <h1 className="serif mt-2 text-[2.4rem] leading-[1.05] tracking-[-0.02em] text-carbone sm:text-[3rem]">Questo immobile non è più disponibile.</h1>
          <p className="mt-4 max-w-md text-carbone-2">Il link è vecchio o la pagina è stata spostata. Le schede venduti e ritirati restano negli immobili, con il filtro sullo stato.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/immobili" className="btn btn-pieno">Vai agli immobili</Link>
            <Link href="/oggi" className="btn btn-linea">Torna alla tua giornata</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
