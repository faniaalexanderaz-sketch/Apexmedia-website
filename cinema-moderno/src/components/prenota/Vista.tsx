"use client";
import type { Film } from "@data/film";
import { vista, type Posto } from "@/lib/posti";
import Foto from "../Foto";

export default function Vista({ posto, film }: { posto: Posto | null; film: Film }) {
  const v = posto ? vista(posto) : null;
  const foto = film.locandina.tipo === "foto" ? film.locandina.foto : "pubblico";
  const lato = v ? (Math.abs(v.laterale) < 1 ? "al centro" : v.laterale < 0 ? "verso sinistra" : "verso destra") : "";
  const teste = v ? Math.min(v.davanti, 6) : 0;
  return (
    <figure className="vista" aria-live="polite">
      <div className="vista-scena">
        <div className="vista-schermo" style={v ? { transform: `translateX(${v.sposta}%) rotateY(${v.ruota}deg) scale(${v.scala})` } : { transform: "scale(.55)" }}>
          <Foto nome={foto} alt="" sizes="320px" fuoco={film.locandina.tipo === "foto" ? film.locandina.fuoco : undefined} />
        </div>
        <div className="vista-teste" aria-hidden>
          {Array.from({ length: teste }, (_, i) => (
            <span key={i} style={{ left: `${((i * 37 + (posto?.n ?? 0) * 11) % 90) + 2}%`, transform: `scale(${0.5 + (i / Math.max(1, teste)) * 0.5})`, opacity: 0.55 + i * 0.07 }} />
          ))}
        </div>
      </div>
      <figcaption>
        {posto && v ? (
          <>
            <strong>
              Fila {posto.fila}, posto {posto.n}
            </strong>{" "}
            · {v.distanza.toFixed(1).replace(".", ",")} m dallo schermo, {lato}
            {posto.r === 0 ? " · prima fila: testa un po' alta" : posto.r >= 5 && posto.r <= 8 && Math.abs(v.laterale) < 2 ? " · il punto che sceglie il proiezionista" : ""}
          </>
        ) : (
          "Passa su un posto per vedere lo schermo da lì"
        )}
      </figcaption>
    </figure>
  );
}
