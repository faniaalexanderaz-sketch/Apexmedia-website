import Link from "next/link";
import { OFFICINA } from "@/data/officina";

export default function Piede() {
  return (
    <footer className="su-scuro border-t-[1.5px] border-nero bg-nero px-[var(--margine)] pb-24 pt-10 text-carta lg:pb-10">
      <div className="grid gap-8 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="t-espanso text-[28px]">OFFICINA BORMIDA</p>
          <p className="mt-2 font-mono text-[13px]">
            {OFFICINA.indirizzo} · {OFFICINA.cap} {OFFICINA.citta} · {OFFICINA.telefono}
          </p>
        </div>
        <nav aria-label="Servizi online" className="md:col-span-4">
          <ul className="grid gap-1">
            {[
              ["/preventivo", "Preventivo in 1 minuto"],
              ["/prenota", "Prenota il lavoro"],
              ["/stato", "Segui la tua auto"],
            ].map(([h, t]) => (
              <li key={h}>
                <Link href={h} className="inline-flex min-h-11 items-center underline underline-offset-4">
                  {t}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-3">
          <p className="border-[1.5px] border-giallo p-3 font-mono text-[13px]">
            <span className="t-etichetta block text-giallo">Attenzione</span>
            Demo realizzata da{" "}
            <a href="https://infoapex.eu" className="underline underline-offset-4">
              Apex Media
            </a>
            . Attività non reale: nomi, indirizzo, numeri e prenotazioni sono inventati.
          </p>
        </div>
      </div>
      <p className="mt-8 border-t border-[rgba(241,238,230,0.3)] pt-4 font-mono text-[12px]">
        Foto in bianco e nero da Unsplash · Disegni tecnici originali · Font: Archivo, IBM Plex
      </p>
    </footer>
  );
}
