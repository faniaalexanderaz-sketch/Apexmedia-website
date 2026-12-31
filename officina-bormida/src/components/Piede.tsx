import Link from "next/link";
import { OFFICINA } from "@/data/officina";

export default function Piede() {
  return (
    <footer className="su-scuro bg-gomma px-[var(--margine)] pb-10 pt-12 text-white md:pt-16">
      <div className="dentro">
        <p className="t-espanso text-[clamp(44px,11.6vw,168px)] leading-[0.82]">Officina Morandini</p>
        <div className="mt-10 grid gap-10 md:grid-cols-12">
          <address className="not-italic md:col-span-4">
            <p className="text-[17px] font-semibold">{OFFICINA.sottotitolo}, dal {OFFICINA.dal}</p>
            <p className="mt-1 text-[16px] text-perla">
              {OFFICINA.indirizzo}, {OFFICINA.cap} {OFFICINA.citta}
              <br />
              <a href={OFFICINA.telefonoHref} className="cifre inline-flex min-h-11 items-center underline underline-offset-4">
                {OFFICINA.telefono}
              </a>
            </p>
          </address>
          <nav aria-label="Servizi online" className="md:col-span-3">
            <ul>
              {[
                ["/preventivo", "Preventivo in 1 minuto"],
                ["/prenota", "Prenota il lavoro"],
                ["/stato", "Segui la tua auto"],
              ].map(([h, t]) => (
                <li key={h}>
                  <Link href={h} className="inline-flex min-h-11 items-center text-[17px] font-semibold underline underline-offset-4">
                    {t}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="text-[16px] md:col-span-5">
            <strong className="font-semibold">
              Demo realizzata da{" "}
              <a href="https://infoapex.eu" className="underline underline-offset-4">
                Apex Media
              </a>
              . Attività non reale:
            </strong>{" "}
            <span className="text-perla">nomi, indirizzo, numeri e prenotazioni sono inventati.</span>
          </p>
        </div>
        <p className="mt-10 border-t border-[rgba(255,255,255,0.18)] pt-5 text-[14px] text-perla">
          Pezzi ritagliati: immagini generate per questa demo, senza marchi. Foto in bianco e nero da Unsplash. Caratteri: Barlow
          Condensed e Barlow.
        </p>
      </div>
    </footer>
  );
}
