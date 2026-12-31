import Link from "next/link";

/**
 * Il nome come sul cartello sopra il portone: "Officina" piccolo, MORANDINI nel blocco nero inclinato.
 * `sigla`: solo le iniziali nel blocco, per la home, dove il nome intero è già il titolo grande.
 */
export default function Logo({ href = "/", sigla = false }: { href?: string; sigla?: boolean }) {
  return (
    <Link href={href} className="inline-flex min-h-11 items-center gap-2 no-underline">
      {sigla ? (
        <>
          <span className="logo-blocco" aria-hidden="true">
            <span className="t-espanso text-[24px] leading-none">OM</span>
          </span>
          <span className="sr-only">Officina Morandini, torna in cima</span>
        </>
      ) : (
        <>
          <span className="text-[15px] font-semibold leading-none">Officina</span>
          <span className="logo-blocco">
            <span className="t-espanso text-[24px] leading-none">Morandini</span>
          </span>
          <span className="sr-only">, pagina iniziale</span>
        </>
      )}
    </Link>
  );
}
