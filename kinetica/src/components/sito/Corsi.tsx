import Image from "next/image";
import { CORSI, ELENCO_CORSI, SETTIMANA, TRAINER } from "@/data/catalogo";

const chi = (id: string) => TRAINER.filter((t) => SETTIMANA.some((x) => x.corso === id && x.trainer === t.id)).map((t) => t.breve);
const oppure = (nomi: string[]) => (nomi.length < 2 ? nomi.join("") : `${nomi.slice(0, -1).join(", ")} o ${nomi.at(-1)}`);

export function Corsi() {
  return (
    <section id="corsi" className="corsi" aria-labelledby="corsi-titolo">
      <div className="corsi-dentro">
        <h2 id="corsi-titolo" className="grido">
          Otto <br className="solo-telefono" />
          corsi
        </h2>
        <div className="corsi-foto">
          <Image src="/atleti/boxe.webp" alt="Un'allieva tira un diretto con i guantoni neri" width={1100} height={1211} sizes="(min-width: 1024px) 52vw, 100vw" quality={75} />
        </div>
        <ul className="corsi-elenco">
          {ELENCO_CORSI.map((id) => {
            const c = CORSI[id];
            return (
              <li key={id}>
                <h3>{c.nome}</h3>
                <p className="corsi-durata">{c.durata} min</p>
                <p className="corsi-testo">
                  {c.descrizione} <span>{c.livello === "Per tutti" ? "Va bene per tutti" : `Livello ${c.livello.toLowerCase()}`}, con {oppure(chi(id))}.</span>
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
