import Link from "next/link";

/** Su telefono e tablet le due azioni restano sempre a portata di pollice. */
export default function BarraAzioni() {
  return (
    <nav
      aria-label="Azioni rapide"
      className="barra-azioni fixed inset-x-0 bottom-0 z-40 grid grid-cols-[1.4fr_1fr] gap-2 border-t-[1.5px] border-nero bg-carta px-3 pb-[calc(8px+env(safe-area-inset-bottom))] pt-2 lg:hidden"
    >
      <Link href="/preventivo" className="btn btn-giallo btn-piccolo !shadow-none">
        Preventivo in 1 minuto
      </Link>
      <Link href="/stato" className="btn btn-carta btn-piccolo !shadow-none">
        Segui l&apos;auto
      </Link>
    </nav>
  );
}
