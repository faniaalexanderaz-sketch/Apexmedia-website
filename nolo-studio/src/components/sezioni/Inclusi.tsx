import Titolo from "../Titolo";
import { INCLUSI } from "@/lib/offerta";

// Icone disegnate a mano (stroke), si animano al passaggio (globals.css, .incluso)
const ICONE: Record<string, React.ReactNode> = {
  dominio: <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z" />,
  hosting: <path d="M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01M12 7h5M12 17h5" />,
  lucchetto: <path d="M6 11V8a6 6 0 0 1 12 0v3M5 11h14v10H5zM12 15v2" />,
  telefono: <path d="M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM11 18h2" />,
  lente: <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM21 21l-5-5" />,
  matita: <path d="M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3" />,
  chat: <path d="M4 5h16v11H9l-5 4zM8 10h8M8 13h5" />,
  fulmine: <path d="M13 2 4 14h7l-1 8 9-12h-7z" />,
  pennello: <path d="M18 3l3 3-9 9-3-3zM9 12c-3 0-5 2-5 5 0 1-1 2-2 2 2 2 7 2 9-1 1-1.5 1-3 1-3" />,
  penna: <path d="M4 20h4L20 8l-4-4L4 16zM4 20l5-1M13 7l4 4" />,
  scudo: <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6zM8.5 12l2.5 2.5 4.5-5" />,
  chiave: <path d="M15 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12ZM10.8 13.2 3 21M6 18l3 3M8 16l2 2" />,
};

export default function Inclusi() {
  return (
    <section id="inclusi" className="sezione sezione-calda pigra" aria-labelledby="inclusi-t">
      <div className="wrap">
        <div className="flex flex-col items-center text-center">
          <p className="etichetta">{INCLUSI.occhiello}</p>
          <Titolo id="inclusi-t" righe={INCLUSI.titolo} className="mt-5 text-[clamp(44px,11vw,104px)]" />
        </div>
        <ul className="mt-14 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {INCLUSI.voci.map((v) => (
            <li key={v.t} className="incluso riquadro group p-5 md:p-6" data-sale tabIndex={-1}>
              <svg
                viewBox="0 0 24 24"
                width="34"
                height="34"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="incluso-icona text-rosso"
                aria-hidden="true"
              >
                {ICONE[v.icona]}
              </svg>
              <p className="mt-4 text-[17px] font-bold leading-tight md:text-[19px]">{v.t}</p>
              <p className="mt-1 text-[14px] leading-snug text-cenere">{v.d}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
