"use client";
// Testata fissa: marchio, la bottega (contatti) e il carrello. Anche da tastiera: N e C.
import { usePathname, useRouter } from "next/navigation";
import { useNegozio } from "@/lib/negozio";
import { useBanco } from "@/lib/banco";
import { useMontato } from "@/lib/movimento";
import { Vai } from "./Vai";

export function Testata() {
  const pezzi = useNegozio((s) => s.righe.reduce((n, r) => n + r.qta, 0));
  const apri = useNegozio((s) => s.apri);
  const apriCassetto = useBanco((s) => s.apriCassetto);
  const montato = useMontato();
  const percorso = usePathname();
  const router = useRouter();
  const n = montato ? pezzi : 0;
  const bottega = () => {
    apriCassetto("bottega");
    if (percorso !== "/" && !percorso.startsWith("/profumi")) router.push("/");
  };
  return (
    <header className="testata">
      <Vai href="/" className="testata__marchio" aria-label="Nebbia, torna all'organo">
        <span className="testata__nome">Nebbia</span>
        <span className="testata__sotto">Profumi d&apos;Alessandria</span>
      </Vai>
      <nav className="testata__azioni" aria-label="Bottega e carrello">
        <button type="button" className="testata__link" onClick={bottega} data-cursore="apri">
          La bottega <kbd>N</kbd>
        </button>
        <button
          type="button"
          className="tag tag--ruggine testata__carrello"
          onClick={() => apri(true)}
          data-carrello
          data-cursore="apri"
          aria-label={`Carrello, ${n} ${n === 1 ? "articolo" : "articoli"}`}
        >
          Carrello <span className="testata__numero">{n}</span>
        </button>
      </nav>
    </header>
  );
}
