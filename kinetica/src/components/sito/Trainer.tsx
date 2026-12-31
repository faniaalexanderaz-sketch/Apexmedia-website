import Image from "next/image";
import { TRAINER } from "@/data/catalogo";

const RITAGLI = {
  giulia: { src: "/atleti/giulia.webp", w: 739, h: 1100 },
  marco: { src: "/atleti/marco.webp", w: 707, h: 1100 },
  sara: { src: "/atleti/sara.webp", w: 987, h: 1100 },
} as const;

export function Trainer() {
  return (
    <section id="trainer" className="trainer" aria-labelledby="trainer-titolo">
      <h2 id="trainer-titolo" className="grido">
        Tre trainer,
        <br />
        sempre loro
      </h2>
      <div className="schieramento">
        {TRAINER.map((t) => {
          const r = RITAGLI[t.id as keyof typeof RITAGLI];
          return <Image key={t.id} className={`in-${t.id}`} src={r.src} alt={t.nome} width={r.w} height={r.h} sizes="(min-width: 1024px) 38vw, 48vw" quality={75} />;
        })}
      </div>
      <ul className="trainer-schede">
        {TRAINER.map((t) => (
          <li key={t.id}>
            <h3>{t.nome}</h3>
            <p className="trainer-cosa">{t.specializzazione}</p>
            <p>{t.bio}</p>
            <p className="trainer-titoli">{t.certificazioni.join(". ")}.</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
