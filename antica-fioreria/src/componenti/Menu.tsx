"use client";

/* Menu del telefono: un pannello a tutto schermo con le stesse voci della testata. */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Menu({ voci }: { voci: { nome: string; href: string }[] }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [aperto, setAperto] = useState(false);
  const percorso = usePathname();

  useEffect(() => { setAperto(false); }, [percorso]);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aperto && !d.open) d.showModal();
    if (!aperto && d.open) d.close();
  }, [aperto]);

  const altre = [
    { nome: "Cerca", href: "/cerca" },
    { nome: "Area clienti", href: "/account" },
    { nome: "Segui il tuo ordine", href: "/traccia-ordine" },
    { nome: "La bottega e i contatti", href: "/#bottega" },
  ];
  return (
    <>
      <button className="solo-telefono" type="button" aria-haspopup="dialog" onClick={() => setAperto(true)}>Menu</button>
      <dialog ref={ref} className="menu" aria-label="Menu" onClose={() => setAperto(false)}>
        <div className="menu__testa">
          <span className="nome">Menu</span>
          <button type="button" className="collegamento" onClick={() => setAperto(false)}>Chiudi</button>
        </div>
        <nav aria-label="Categorie">
          <ul className="menu__voci">
            {voci.map((v) => <li key={v.href}><Link href={v.href} onClick={() => setAperto(false)}>{v.nome}</Link></li>)}
          </ul>
        </nav>
        <ul className="menu__altre">
          {altre.map((v) => <li key={v.href}><Link href={v.href} onClick={() => setAperto(false)}>{v.nome}</Link></li>)}
        </ul>
      </dialog>
    </>
  );
}
