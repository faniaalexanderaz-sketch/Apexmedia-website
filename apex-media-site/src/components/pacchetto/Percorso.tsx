import { Container } from "@/components/ui/Container";
import { TAPPE, pacchetto } from "@content/pacchetto-2027";
import { Linea } from "./Scorrimento";

/** 4.7 Come funzionano i 3 mesi: una linea con quattro fermate, disegnata mentre scorri (verticale sul telefono). */
export function Percorso() {
  return (
    <section id="come-funziona" aria-labelledby="p27-percorso" className="overflow-hidden bg-paper py-16 text-ink lg:py-24">
      <Container>
        <h2 id="p27-percorso" className="p27-h2" data-entra>
          Come funzionano i {pacchetto.mesi} mesi
        </h2>
        <Linea className="p27-percorso mt-10 lg:mt-16">
          <li className="p27-linea" aria-hidden="true" />
          {TAPPE.map((t) => (
            <li key={t.nome} className="p27-tappa">
              <strong>{t.nome}</strong>
              <p className="mt-2 max-w-[30ch] text-[17px] font-medium leading-snug">{t.testo}</p>
            </li>
          ))}
        </Linea>
      </Container>
    </section>
  );
}
